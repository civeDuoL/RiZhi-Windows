'use strict';

const TaskVoice = (() => {
  const { by, el, input, button, commit } = DayUi;
  let state = '';
  let finishRecording;
  let edited = false;
  function lock(value) {
    state = value;
    by('taskCreateModes').inert = Boolean(state);
    by('taskMic').disabled = Boolean(state && state !== 'recording');
    by('taskMic').textContent = state === 'recording' ? '停止录音' : by('spokenTasks').childElementCount ? '再录一段' : '开始录音';
    by('voiceTaskText').readOnly = Boolean(state || by('spokenTasks').childElementCount);
    by('spokenTasks').inert = by('saveSpoken').disabled = Boolean(state);
    closeTaskEditModalButton.disabled = Boolean(state);
    by('splitSpoken').disabled = Boolean(state || !by('voiceTaskText').value.trim());
  }

  function show() {
    by('taskMicState').textContent = '每段最长 90 秒，任务录音不留存。';
    lock('');
    by('taskMic').focus();
  }
  function clearRows() {
    edited = false;
    by('spokenTasks').replaceChildren();
    by('taskMic').textContent = '开始录音';
    by('voiceTaskText').readOnly = false;
    by('spokenError').textContent = '';
    by('saveSpoken').hidden = true;
    by('splitSpoken').hidden = false;
    by('splitSpoken').disabled = !by('voiceTaskText').value.trim();
  }
  function reset() {
    by('voiceTaskText').value = '';
    clearRows();
  }
  async function micro() {
    if (state === 'recording') return finishRecording();
    if (state) return;
    const label = by('taskMicState');
    by('spokenError').textContent = '';
    if (JournalVoice.busy() || dailyPlanVoiceRecording || asrTestRecording || microphoneTestRecording) {
      label.textContent = '请先结束其他语音操作。';
      return;
    }
    lock('loading');
    label.textContent = '准备离线模型…';
    let capture, timeout;
    let text = '';
    try {
      const api = getAsrTestApi();
      await initializeAsrForUse(api);
      const samples = new Float32Array(90 * 16000);
      let n = 0;
      capture = new window.RizhiAsrAudioCapture.AudioCapture({ sampleRate: 16000, deviceId: getSelectedAudioInputDeviceId() });
      capture.onAudioFrame(frame => {
        if (frame.error) { finishRecording?.(); return; }
        const part = frame.samples.subarray(0, samples.length - n);
        samples.set(part, n);
        n += part.length;
        label.textContent = '录音中 · ' + formatVoiceDuration(Math.floor(n / 16000)) + ' / 01:30';
        if (n === samples.length) finishRecording?.();
      });
      const stopped = new Promise(resolve => { finishRecording = resolve; });
      label.textContent = '正在打开麦克风…';
      await capture.start();
      lock('recording');
      capture.stream?.getAudioTracks()[0]?.addEventListener('ended', finishRecording, { once: true });
      timeout = setTimeout(finishRecording, 90000);
      await stopped;
      lock('processing');
      label.textContent = '正在本机转写…';
      await capture.stop();
      if (n) text = clean(ensureAsrSuccess(await api.transcribeTask(samples.slice(0, n))).text);
      if (!text) throw new Error('没听清，请再试一次或直接输入文字。');
      const area = by('voiceTaskText');
      area.value = [area.value.trim(), text].filter(Boolean).join('\n');
    } catch (error) {
      by('spokenError').textContent = error.message;
    } finally {
      clearTimeout(timeout);
      finishRecording = null;
      if (capture) await capture.dispose().catch(() => {});
      label.textContent = '每段最长 90 秒，任务录音不留存。';
      lock('');
    }
    if (text) await split(by('spokenTasks').childElementCount ? text : '');
  }

  async function split(extra = '') {
    if (state) return;
    if (!extra) clearRows();
    by('spokenError').textContent = '';
    lock('parsing');
    try {
      const date = by('editDate').value || ensureSelectedDate();
      const result = await getAsrTestApi().splitTasks(extra || by('voiceTaskText').value, date);
      if (!result.tasks.length) throw new Error('请补充任务名称。');
      const list = by('spokenTasks');
      if (result.tasks.length + list.querySelectorAll('.spoken-row').length > 60) throw new Error('一次最多添加 60 项，请分几次输入。');
      if (!extra) {
        const hint = el('div', 'day-row');
        hint.append(el('span', 'day-hint', '时间可留空，单个时间点会保留在名称里。'), button('修改原文', async () => {
          if (edited && !await DailyHome.ask('返回原文重新拆分？', '原文会保留，逐项调整的内容会重置。', '返回原文')) return;
          clearRows();
          lock('');
          by('voiceTaskText').focus();
        }));
        list.append(hint);
      }
      for (const task of result.tasks) {
        const row = el('div', 'spoken-row');
        const title = input('text', task.title, '任务名称');
        const day = input('date', task.date);
        const from = input('time', task.startTime);
        const to = input('time', task.endTime);
        const category = createTypeSelect(newTaskCategory(task.date)?.id);
        category.classList.add('day-input');
        for (const [node, label] of [[title,'任务名称'], [day,'日期'], [from,'开始'], [to,'结束'], [category,'分类']]) node.setAttribute('aria-label', label);
        const remove = button('移除', () => { edited = true; row.remove(); recount(); });
        row.append(title, category, remove, day, from, to);
        list.append(row);
      }
      recount();
      if (extra) list.lastElementChild.scrollIntoView({block:'nearest'});
    } catch (error) { by('spokenError').textContent = error.message; }
    finally { lock(''); }
  }
  function recount() {
    const count = by('spokenTasks').querySelectorAll('.spoken-row').length;
    if (!count) return clearRows();
    by('splitSpoken').hidden = true;
    by('saveSpoken').hidden = false;
    by('saveSpoken').textContent = '保存 ' + count + ' 项任务';
  }
  async function save() {
    if (state) return;
    lock('saving');
    const error = by('spokenError');
    error.textContent = '';
    let saved = false;
    try {
      const counters = new Map();
      const items = Array.from(by('spokenTasks').querySelectorAll('.spoken-row'), (row, i) => {
        const [name, category, , day, from, to] = row.children;
        const date = day.value, startTime = from.value, endTime = to.value;
        if (!name.value.trim() || !RizhiDayTools.validDay(date) || !day.checkValidity()
          || !from.checkValidity() || !to.checkValidity() || !!startTime !== !!endTime
          || (startTime && !taskInterval({ date, startTime, endTime }))) {
          throw new Error('请检查第 ' + (i+1) + ' 项名称、日期和时间。');
        }
        return { ...createBlankTask(date), title: name.value.trim(), startTime, endTime,
          typeId: category.value, type: taskCategoryById(category.value)?.name || '', weekday: weekdayFromDate(date),
          order: nextOrderForDate(date, counters), timeUnspecified: !startTime, isDraft: false };
      });
      const { addedTasks, duplicateTasks, conflictingAddedTasks } = analyzeTaskBatch(items);
      if (!addedTasks.length) throw new Error('这些任务都已安排。');
      if ((duplicateTasks.length || conflictingAddedTasks.length) && !await DailyHome.ask('确认这些安排？',
        '新增 ' + addedTasks.length + ' 项，其中 ' + conflictingAddedTasks.length + ' 项时间重叠。跳过 ' + duplicateTasks.length + ' 项重复任务。', '确认保存')) return;
      await commit({ tasks: tasks.concat(addedTasks) });
      for (const item of addedTasks) activePlanningDates.add(item.date);
      setDateInputValue(taskDateFilter, addedTasks[0].date);
      renderTasks();
      publishFloatingTask();
      setStatus('已保存 ' + addedTasks.length + ' 项任务。', '', 3500);
      saved = true;
    } catch (e) { error.textContent = e.message; }
    finally { lock(''); }
    if (saved) TaskEditor.finishVoice();
  }
  function bind() {
    by('taskMic').onclick = micro;
    by('voiceTaskText').oninput = clearRows;
    by('spokenTasks').oninput = () => { edited = true; };
    by('splitSpoken').onclick = () => split();
    by('saveSpoken').onclick = save;
  }
  return { show, reset, bind, busy: () => Boolean(state) };
})();
