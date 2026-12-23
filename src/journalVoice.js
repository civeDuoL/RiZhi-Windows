'use strict';

// Keep microphone capture independent of model availability and of unsaved text.
const JournalVoice = (() => {
  const { by, el, button, panel, commit } = DayUi;
  const sampleRate = 16000;
  const maxSamples = 90 * sampleRate;
  let active = false;
  const date = () => committedDateInputValue(journalDate) || journalDate.value;
  const busy = () => active;
  const pauseAll = () => document.querySelectorAll('.voice-note audio').forEach(audio => audio.pause());
  function status(text) { by('journalVoiceStatus').textContent = text; }

  function bind() {
    by('journalVoiceStartButton').onclick = start;
    const model = by('voiceModel');
    model.onchange = async () => {
      model.disabled = true;
      try {
        updateAsrModelStatus(ensureAsrSuccess(await getAsrTestApi().choose(model.value)));
      } catch (error) {
        updateAsrModelStatus(latestAsrModelStatus);
        setStatus(error.message, 'error', 5000);
      }
    };
  }

  function player(item, editable = false) {
    const box = el('div', 'voice-note');
    const time = new Date(item.uploadedAt);
    const label = el('span', '', '录音 ' + (isNaN(time) ? '' : time.toLocaleTimeString('zh-CN', { hour12: false })));
    const audio = el('audio');
    audio.controls = true;
    audio.preload = 'metadata';
    audio.setAttribute('aria-label', label.textContent);
    audio.onplay = () => document.querySelectorAll('.voice-note audio').forEach(other => {
      if (other !== audio) other.pause();
    });
    const missing = () => { label.textContent = '录音无法读取，请检查媒体目录'; audio.hidden = true; };
    audio.onerror = missing;
    mediaFileUrl(item.sourcePath, item.mediaRoot).then(url => {
      if (url) audio.src = url;
      else missing();
    }).catch(missing);
    box.append(label, audio);
    if (editable) {
      const retry = button('转文字', () => convert(item, date(), true));
      retry.title = '用当前离线模型转写，插入正文光标处';
      const remove = button('删除', () => removeNote(item), 'voice-delete');
      remove.setAttribute('aria-label', '删除' + label.textContent);
      box.append(retry, remove);
    }
    return box;
  }

  async function removeNote(item) {
    const day = date();
    if (active || journalSaving || journalDateChangePending) return;
    if (!await DailyHome.ask('删除这段录音？', '只把这段原声移入本地附件回收目录，正文和转写文字都会保留。', '删除录音', true)) return;
    const entry = journals.find(j => journalIdentity(j) === day);
    if (!entry?.media?.some(m => m.id === item.id && m.kind === 'audio')) return;
    const updated = { ...entry, media: entry.media.filter(m => m.id !== item.id) };
    pauseAll();
    try {
      await commitReset(tasks, removeEmptyJournalEntries(journals.map(j => j === entry ? updated : j)), true);
      mediaUrlCache.clear();
      Life.renderDay();
      renderJournalList();
      updateJournalDirtyState();
      status('已移除这段录音，正文未变。');
    } catch (error) { status('未能删除录音。' + error.message); }
  }

  function begin() {
    if (active || journalSaving || journalDateChangePending || pendingJournalUnsavedResolver) return false;
    if (asrTestRecording || microphoneTestRecording || dailyPlanVoiceRecording || dailyPlanVoiceProcessing) {
      status('请先结束其他语音操作。');
      return false;
    }
    pauseAll();
    active = true;
    by('journalVoiceStartButton').disabled = true;
    window.whbr.setJournalDirty(true);
    status('');
    return true;
  }

  function finish() {
    active = false;
    by('journalVoiceStartButton').disabled = false;
    updateJournalDirtyState();
  }

  async function convert(item, day, retry = false) {
    if (retry && !begin()) return;
    const { d, description } = panel('voiceConversion', '录音已保存', '正在本机转文字…');
    let dismissed = false;
    const dismiss = () => { dismissed = true; d.close(); status('录音已保存，稍后可以点「转文字」。'); };
    d.oncancel = e => { e.preventDefault(); dismiss(); };
    d.querySelector('.day-footer').append(button('稍后再转', dismiss));
    try {
      const api = getAsrTestApi();
      const model = ensureAsrSuccess(await api.getModelStatus());
      if (dismissed) return;
      if (!model.isReady && !retry) {
        status(model.state === 'downloading' ? '录音已保存。模型下载完成后，点「转文字」。'
          : '录音已保存。点「转文字」可下载离线模型，也可以稍后再转。');
        return;
      }
      description.textContent = model.isReady ? '正在用 ' + formatAsrModelName(model) + ' 在本机转写…' : '准备离线模型…';
      await initializeAsrForUse(api);
      if (dismissed) return;
      const text = clean(ensureAsrSuccess(await api.transcribe(item.id)).text);
      if (dismissed || day !== date() || currentPageKey() !== 'records' || recordsView !== 'editor') return;
      if (!text) {
        status('录音已保存，没有识别到清晰的文字。');
        return;
      }
      const cursor = Math.min(journalLastCursorPosition ?? journalContent.value.length, journalContent.value.length);
      journalContent.setRangeText(text, cursor, cursor, 'end');
      journalLastCursorPosition = cursor + text.length;
      status('录音已保存。转写已插入正文，检查后点「保存记录」。');
    } catch (error) {
      if (!dismissed) status('录音已保存。' + (error.code === 'ASR_MODEL_DOWNLOAD_CANCELED'
        ? '可以稍后转文字。' : '暂时无法转文字，可稍后重试。' + error.message));
    } finally {
      if (d.open) d.close();
      finish();
    }
  }

  async function attach(day, note) {
    const previous = journals.find(j => journalIdentity(j) === day);
    if (previous?.media?.some(m => m.id === note.id)) return;
    const entry = { id: 'journal-' + day, date: day, content: '', tagIds: [], ...previous,
      updatedAt: new Date().toISOString(), media: [...(previous?.media || []), note] };
    await commit({ journals: journals.filter(j => j !== previous).concat(entry).sort(compareJournals) });
  }

  async function start() {
    const day = date();
    if (!RizhiDayTools.validDay(day) || !begin()) return;
    const { d, main, footer, message, description } = panel('voiceRecording', '语音输入', '正在打开麦克风…');
    d.querySelector('.day-close').hidden = true;
    const timer = el('strong', 'voice-clock', '00:00');
    const meter = el('meter');
    meter.max = 0.18;
    meter.setAttribute('aria-label', '麦克风音量');
    main.append(timer, meter);
    const stop = button('停止并保存', end, 'day-primary');
    footer.append(stop);
    stop.disabled = true;
    let recording = false;
    let timeout, capture, note;
    let length = 0;
    const samples = new Float32Array(maxSamples);
    let starting = true;
    d.oncancel = e => {
      e.preventDefault();
      if (recording) void end();
      else if (starting) starting = false;
    };

    async function save() {
      message.textContent = '';
      description.textContent = '正在保存到 ' + day + '…';
      try {
        if (!note) note = await window.whbr.media.saveVoice(day, samples.slice(0, length));
        await attach(day, note);
      } catch (error) {
        description.textContent = note ? '原声已写入媒体目录，还没有关联到日记。' : '录音还在内存中，请重试保存。';
        message.textContent = error.message;
        footer.replaceChildren(button('放弃重试', async () => {
          if (!note && !await DailyHome.ask('放弃这段录音？', '录音未能保存，放弃后将无法回放。', '确认放弃', true)) return;
          d.close();
          finish();
        }), button('重试保存', save, 'day-primary'));
        return;
      }
      d.close();
      Life.renderDay();
      by('dayScraps').scrollTop = by('dayScraps').scrollHeight;
      renderJournalList();
      await convert(note, day);
    }

    async function end() {
      if (!recording) return;
      recording = false;
      clearTimeout(timeout);
      stop.disabled = true;
      description.textContent = '正在收好录音…';
      await capture.dispose().catch(() => {});
      if (length) return save();
      d.close();
      finish();
      status('没有收到音频，请检查麦克风后重试。');
    }

    try {
      capture = new window.RizhiAsrAudioCapture.AudioCapture({ sampleRate, deviceId: getSelectedAudioInputDeviceId() });
      capture.onAudioFrame(frame => {
        if (frame.error) { void end(); return; }
        const part = frame.samples.subarray(0, maxSamples - length);
        samples.set(part, length);
        length += part.length;
        meter.value = calculateRms(part);
        timer.textContent = formatVoiceDuration(Math.floor(length / sampleRate));
        if (length >= maxSamples) void end();
      });
      await capture.start();
      recording = true;
      if (!starting) return end();
      starting = false;
      stop.disabled = false;
      stop.focus();
      description.textContent = '正在录音 · 最长 90 秒。停止后原声会保存在 ' + day + '。';
      timeout = setTimeout(end, 90000);
      capture.stream?.getAudioTracks()[0]?.addEventListener('ended', end, { once: true });
    } catch (error) {
      if (capture) await capture.dispose().catch(() => {});
      d.close();
      finish();
      status('无法开始录音。' + error.message);
    }
  }
  return { bind, busy, player, pauseAll };
})();
