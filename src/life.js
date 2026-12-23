'use strict';

// Shared, transient dialogs. Stored text always enters the page as text nodes.
const DayUi = (() => {
  const by = (id) => document.getElementById(id);
  const now = () => currentEffectiveNow || new Date();
  const today = () => formatLocalDate(now());
  const uid = () => crypto.randomUUID();
  const minutes = (n) => {
    const m = Math.round(n);
    return m >= 60 ? Math.floor(m / 60) + ' 小时' + (m % 60 ? ' ' + (m % 60) + ' 分' : '') : m + ' 分钟';
  };
  function el(tag, cls = '', text = '') {
    const item = document.createElement(tag);
    item.className = cls;
    item.textContent = text;
    return item;
  }
  const row = (...children) => {
    const group = el('div', 'day-row');
    group.append(...children);
    return group;
  };
  function button(text, handler, cls = '') {
    const b = el('button', 'day-button ' + cls, text);
    b.type = 'button';
    b.addEventListener('click', async () => {
      const scope = b.closest('.day-dialog');
      b.disabled = true;
      try {
        if (scope) scope.querySelector('.day-error').textContent = '';
        await handler(b);
      } catch (error) {
        if (scope?.open) scope.querySelector('.day-error').textContent = error.message;
        else setStatus(error.message, 'error', 6000);
      } finally { b.disabled = false; }
    });
    return b;
  }
  function input(type, value = '', placeholder = '') {
    const node = el(type === 'textarea' ? type : 'input', 'day-input');
    if (type !== 'textarea') node.type = type;
    if (type === 'date') { node.min = '1949-01-01'; node.max = '9999-12-31'; }
    if (type === 'checkbox') node.checked = Boolean(value);
    else node.value = value;
    node.placeholder = placeholder;
    return node;
  }
  function choose(options, value = '') {
    const select = el('select', 'day-input');
    for (const [key, title] of options) select.add(new Option(title, key));
    if (options.some(([key]) => key === value)) select.value = value;
    return select;
  }
  function field(label, control) {
    const wrapper = el('label', control.type === 'checkbox' ? 'day-check' : 'day-field');
    const text = el('span', '', label);
    if (control.type === 'checkbox') wrapper.append(control, text);
    else wrapper.append(text, control);
    return wrapper;
  }
  function panel(id, heading, hint = '') {
    const d = el('dialog', 'day-dialog');
    d.id = id;
    d.setAttribute('aria-labelledby', id + 'Heading');
    const title = el('h2', '', heading);
    title.id = id + 'Heading';
    const header = row(title, button('×', () => d.requestClose(), 'day-close'));
    header.lastChild.setAttribute('aria-label', '关闭');
    const description = el('p', 'day-hint', hint);
    const main = el('div', 'day-body');
    const message = el('p', 'day-error');
    message.setAttribute('role', 'alert');
    const footer = el('div', 'day-footer');
    d.append(header, description, main, message, footer);
    d.addEventListener('close', () => d.remove(), { once: true });
    document.body.append(d);
    d.showModal();
    return { d, main, footer, message, description };
  }
  async function commit(changes) {
    const old = { tasks, journals, profile };
    const next = { ...old, ...changes };
    tasks = next.tasks;
    journals = next.journals;
    profile = next.profile;
    try { await saveState(next); }
    catch (error) {
      if (tasks === next.tasks) tasks = old.tasks;
      if (journals === next.journals) journals = old.journals;
      if (profile === next.profile) profile = old.profile;
      throw error;
    }
  }
  async function visitTask(task) {
    if (!await confirmLeaveRecordsPageIfNeeded('tasks')) return;
    showPage('tasks');
    setDateInputValue(taskDateFilter, task.date);
    renderTasks();
    Array.from(taskList.children).find((card) => card.dataset.taskId === task.id)?.scrollIntoView({ block: 'center' });
  }
  function visitJournal(date) {
    showPage('records');
    showRecordsView('editor');
    setDateInputValue(journalDate, date, { trigger: true });
  }
  return { by, now, today, uid, minutes, el, row, button, input, choose, field, panel, commit, visitTask, visitJournal };
})();

const Life = (() => {
  const { by, today, uid, el, row, button, input, panel, commit, visitTask, visitJournal } = DayUi;
  const { moments, momentText } = RizhiDayTools;
  const stamps = ['🌿', '🌤️', '☕', '🌙', '🌧️', '🎧', '🍜', '🐾', '🌷', '✨'];
  const prompts = ['一件意料之外的小事…', '刚才听见的声音…', '今天想再吃一遍的东西…', '想留住的一抹颜色…', '留一句给以后的自己…', '刚才为什么笑了？'];
  const drafts = new Map();
  const currentDate = () => committedDateInputValue(journalDate) || today();
  const exact = (date) => journals.find((j) => journalIdentity(j) === date);
  const firstLine = (j) => momentText(j) || j?.content || j?.media?.[0]?.annotation
    || (j?.media?.some(item => item.kind === 'audio') ? '日记录音' : j?.media?.length ? '照片与视频' : '日子印记');
  function renderDay() {
    const date = currentDate();
    const journal = exact(date);
    const holder = by('dayScraps');
    holder.replaceChildren();
    for (const m of moments(journal)) {
      const chip = button([m.stamp, m.text].filter(Boolean).join(' '), () => openMoment(date, m), 'scrap');
      chip.title = '查看或编辑这条随手记';
      holder.append(chip);
    }
    const media = normalizeJournalMedia(journal?.media);
    const pictures = media.filter(item => item.kind !== 'audio');
    if (pictures.length) holder.append(button('相册 · ' + pictures.length, () => openJournalEntry(journal)));
    for (const item of media) {
      if (item.kind === 'audio') holder.append(JournalVoice.player(item, true));
    }
    by('memoryHint').textContent = drafts.has(date) || moments(journal).some((m) => drafts.has(m.id)) ? '有暂存的随手记' : '';
  }

  async function addQuickNote(text) {
    const date = today();
    const old = exact(date);
    const item = { id: 'journal-' + date, date, content: '', media: [], tagIds: [], ...old,
      updatedAt: new Date().toISOString(), moments: [...moments(old), { id: uid(), stamp: '', text }] };
    await commit({ journals: journals.filter((j) => j !== old).concat(item).sort(compareJournals) });
    renderDay();
    renderJournalList();
    updateJournalDirtyState();
  }
  function openMoment(date = currentDate(), original = null) {
    const { d, main, footer } = panel('momentDialog', '随手记', date + '　选个贴纸，或留下一句话。');
    const key = original?.id || date;
    const initial = drafts.get(key) || original;
    const text = input('textarea', initial?.text || '');
    text.id = 'momentText';
    text.maxLength = 5000;
    text.setAttribute('aria-label', '随手记内容');
    let stamp = initial?.stamp || '';
    let prompt = Math.floor(Math.random() * prompts.length);
    const pick = () => { text.placeholder = prompts[prompt++ % prompts.length]; };
    pick();
    const deck = el('div', 'stamp-strip');
    const changed = () => (stamp !== (original?.stamp || '') || text.value !== (original?.text || '')) &&
      Boolean(stamp || text.value.trim());
    const mark = () => window.whbr.setMomentDirty(Boolean(drafts.size || changed()));
    text.oninput = mark;
    function update() {
      for (const b of deck.children) b.setAttribute('aria-pressed', String(stamp === b.textContent));
    }
    for (const icon of stamps) deck.append(button(icon, () => {
      stamp = stamp === icon ? '' : icon;
      mark();
      update();
    }));
    update();
    main.append(deck, text);
    footer.append(button('换个灵感', () => { pick(); text.focus(); }));
    let saved = false;
    d.addEventListener('close', () => {
      if (!saved && changed()) drafts.set(key, { stamp, text: text.value });
      else drafts.delete(key);
      window.whbr.setMomentDirty(Boolean(drafts.size));
      renderDay();
    });
    async function persist(remove) {
      const existing = exact(date);
      const list = moments(existing).slice();
      const index = original ? list.findIndex((m) => m.id === original.id) : -1;
      if (original && index === -1) throw new Error('随手记已变化，请重新打开。');
      const entry = { id: original?.id || uid(), stamp, text: text.value.trim() };
      if (remove) list.splice(index, 1);
      else if (!stamp && !entry.text) throw new Error('留一个贴纸也可以。');
      else if (original) list[index] = entry;
      else list.push(entry);
      const j = { id: 'journal-' + date, date, content: '', media: [], tagIds: [], ...existing,
        moments: list, updatedAt: new Date().toISOString() };
      const next = journals.filter((item) => item !== existing);
      if (journalHasCustomContent(j)) next.push(j);
      d.inert = true;
      try { await commit({ journals: next.sort(compareJournals) }); }
      finally { d.inert = false; }
      saved = true;
      d.close();
      renderDay();
      renderJournalList();
      updateJournalDirtyState();
      if (date === currentDate() && !hasUnsavedJournalChanges()) journalSaveState.textContent = remove ? '已移除这条随手记' : '随手记已保存';
    }
    d.addEventListener('cancel', (e) => { if (d.inert) e.preventDefault(); });
    if (original) footer.append(button('删除随手记…', async () => {
      if (await DailyHome.ask('删除这条随手记？', '只会移除 ' + date + ' 的这条随手记，正文和其他内容会保留。', '确认删除', true)) await persist(true);
    }, 'warn-link'));
    footer.append(button(original ? '保存修改' : '保存随手记', () => persist(false), 'day-primary'));
    text.focus();
  }

  function memories(random = false) {
    const { d, main, footer, description } = panel('memoryDialog', '翻翻日子');
    const days = journals.filter((j) => journalHasCustomContent(j) && journalPrimaryDate(j)).slice().sort(compareJournals);
    const base = currentDate();
    let month = base.slice(0, 7);
    let active = null;
    let yearly = false;
    const byDay = new Map(days.map((j) => [journalPrimaryDate(j), j]));
    const surprise = () => {
      const others = days.filter((j) => j !== active);
      const bag = others.length ? others : days;
      if (bag.length) view(bag[Math.floor(Math.random() * bag.length)]);
    };
    function view(j) {
      active = j;
      const day = journalPrimaryDate(j);
      month = day.slice(0, 7);
      const card = el('article', 'memory-card');
      const vista = el('div', 'postcard-scene');
      const stamp = moments(j)[0]?.stamp || '🌿';
      vista.dataset.palette = ['🌙', '🌧️', '🎧'].includes(stamp) ? 'mist' : ['🌤️', '🍜', '☕', '✨'].includes(stamp) ? 'sun' : 'leaf';
      vista.append(el('span', 'postcard-stamp', stamp));
      vista.setAttribute('aria-hidden', 'true');
      card.append(vista);
      const band = row(el('h3', '', day.replaceAll('-', ' / ') + '　' + weekdayFromDate(day)));
      const tags = createJournalTagBadges(journalTagIds(j));
      if (tags) band.append(tags);
      card.append(band);
      for (const m of moments(j)) card.append(el('p', 'memory-note', [m.stamp, m.text].filter(Boolean).join(' ')));
      if (j.content) card.append(el('p', 'memory-text', j.content));
      const gallery = el('div', 'memory-gallery');
      for (const item of normalizeJournalMedia(j.media)) {
        if (item.kind === 'audio') {
          card.append(JournalVoice.player(item));
          continue;
        }
        const b = button('', () => { d.close(); openJournalEntry(j); });
        addPicture(b, item);
        b.title = item.annotation || '打开当天相册';
        gallery.append(b);
      }
      if (gallery.children.length) card.append(gallery);
      const events = tasks.filter((t) => t.date === day && t.status === '已完成').sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
      if (events.length) {
        const fold = el('details', 'day-fold');
        fold.append(el('summary', '', '那天做过的事'));
        for (const t of events) fold.append(el('p', '', t.title + (t.details ? '　' + t.details : '')));
        card.append(fold);
      }
      main.replaceChildren(card);
      description.textContent = '';
      footer.replaceChildren(button('回到日历', calendar));
      footer.append(button(j.keepsake ? '取消收藏' : '☆ 收藏这天', async (b) => {
        const current = exact(day);
        if (!current) throw new Error('请重新打开这一天。');
        const updated = { ...current, keepsake: !current.keepsake };
        await commit({ journals: journals.map((item) => item === current ? updated : item) });
        j.keepsake = updated.keepsake;
        b.textContent = updated.keepsake ? '取消收藏' : '☆ 收藏这天';
      }));
      if (days.length > 1) footer.append(button('再翻一页', () => view(days[(days.indexOf(j) + 1) % days.length])));
      footer.append(button('打开这一天', () => { d.close(); visitJournal(day); }, 'day-primary'));
      main.scrollTop = 0;
    }
    function addPicture(node, item) {
      if (item.kind === 'video' && !item.thumbnailPath) { node.append(el('span', '', '▶ 视频')); return; }
      const img = el('img');
      img.loading = 'lazy';
      img.alt = item.annotation || '照片';
      node.append(img);
      void setMediaImageSource(img, item.thumbnailPath || item.previewPath, item.mediaRoot).catch(() => img.remove());
    }
    function calendar() {
      const period = input('month', month);
      period.setAttribute('aria-label', '选择月份');
      period.addEventListener('change', () => {
        if (RizhiDayTools.validDay(period.value + '-01')) { month = period.value; calendar(); }
      });
      const move = (delta) => {
        const day = parseLocalDate(month + '-01');
        day.setMonth(day.getMonth() + delta * (yearly ? 12 : 1));
        if (day.getFullYear() < 1949 || day.getFullYear() > 9999) return;
        month = formatLocalDate(day).slice(0, 7);
        calendar();
      };
      const header = row(button('‹', () => move(-1)), period, button('›', () => move(1)),
        button(yearly ? '按月看' : '看全年', () => { yearly = !yearly; calendar(); }));
      const grid = el('div', yearly ? 'memory-year' : 'memory-month');
      const stream = button('按日翻阅', () => timeline(false));
      const favorites = button('收藏', () => timeline(true));
      function timeline(stars) {
        const monthDays = days.filter((item) => stars ? item.keepsake : journalPrimaryDate(item).startsWith(yearly ? month.slice(0, 4) : month));
        const feed = el('div', 'memory-stream');
        for (const entry of monthDays) {
          const line = button('', () => view(entry));
          const pictures = normalizeJournalMedia(entry.media).filter(item => item.kind !== 'audio');
          const body = el('div');
          const when = journalPrimaryDate(entry);
          body.append(el('strong', '', (stars ? when.slice(0, 4) + ' 年 ' : '') + when.slice(5).replace('-', ' 月 ') + ' 日 · ' + weekdayFromDate(when)),
            el('p', '', firstLine(entry)));
          line.append(body);
          if (pictures.length) addPicture(line, pictures[0]);
          else line.append(el('span', '', moments(entry)[0]?.stamp || '🌿'));
          feed.append(line);
        }
        if (!monthDays.length) feed.append(el('p', 'day-hint', '这一页暂时留白。'));
        main.replaceChildren(feed);
        footer.replaceChildren(button('回到日历', calendar));
      }
      header.append(favorites, stream);
      main.replaceChildren(header, grid);
      if (yearly) {
        for (let i = 1; i <= 12; i++) {
          const key = month.slice(0, 4) + '-' + String(i).padStart(2, '0');
          const j = days.find((entry) => journalPrimaryDate(entry).startsWith(key));
          const b = button(i + ' 月', () => { yearly = false; month = key; calendar(); });
          if (j) b.append(el('small', '', firstLine(j)));
          grid.append(b);
        }
      } else {
        for (const name of '一二三四五六日') grid.append(el('small', '', name));
        const first = parseLocalDate(month + '-01');
        for (let n = 0; n < (first.getDay() + 6) % 7; n++) grid.append(el('span'));
        const end = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
        for (let i = 1; i <= end; i++) {
          const date = month + '-' + String(i).padStart(2, '0');
          const j = byDay.get(date);
          if (!j) { grid.append(el('span', '', String(i))); continue; }
          const b = button((j.keepsake ? '★ ' : '') + i, () => view(j));
          b.title = firstLine(j).slice(0, 100);
          const media = normalizeJournalMedia(j.media).find(item => item.kind !== 'audio');
          const tag = journalTagIds(j).map(journalTagById).find(Boolean);
          if (media) addPicture(b, media);
          else b.append(el('small', '', moments(j)[0]?.stamp || tag?.shortName || '✿'));
          grid.append(b);
        }
      }
      description.textContent = days.length ? '' : '以后想回看的片段会留在这里。';
      footer.replaceChildren();
      const past = byDay.get((Number(base.slice(0, 4)) - 1) + base.slice(4));
      if (past) footer.append(button('去年的这天', () => view(past)));
      if (days.length) footer.append(button('随机回忆', surprise, 'day-primary'));
    }
    if (random && days.length) surprise();
    else calendar();
  }

  function search() {
    const { d, main } = panel('searchDialog', '搜索');
    const query = input('search', '', '任务、随手记、日记、标签、事项、照片说明…');
    const list = el('div', 'day-stack');
    main.append(query, list);
    const index = [
      ...journals.map((j) => [journalDisplayDate(j), firstLine(j), [journalSearchText(j), ...(j.media || []).map((i) => i.annotation)], () => openJournalEntry(j)]),
      ...tasks.map((t) => [t.date, t.title, [t.details, t.planDetails, t.type, ...(t.checklist || []).map((a) => a.text)], () => visitTask(t)]),
      ...goalsForProfile().map((g) => [g.date || '事项', g.title, [g.efforts], async () => {
        if (await confirmLeaveRecordsPageIfNeeded('tasks')) { showPage('tasks'); if (goalDrawer.classList.contains('hidden')) toggleGoalDrawer(); }
      }]),
      ...(profile.inbox || []).map((i) => ['待安排', i.title, [i.planDetails], () => Planner.inbox(undefined, i.id)])
    ];
    query.addEventListener('input', () => {
      list.replaceChildren();
      const key = query.value.trim().toLowerCase();
      if (!key) return;
      const matches = index.filter(([day, title, details]) => [day, title, ...details].join(' ').toLowerCase().includes(key));
      let cursor = 0;
      function more() {
        for (const [day, title, , go] of matches.slice(cursor, cursor + 40)) {
          list.append(button(day + '　' + title, () => { d.close(); return go(); }, 'search-result'));
        }
        cursor += 40;
        if (cursor < matches.length) list.append(button('更多结果', (b) => { b.remove(); more(); }));
        if (!matches.length) list.append(el('p', 'day-hint', '没有匹配的内容'));
      }
      more();
    });
    query.focus();
  }
  function start() {
    by('openMoment').onclick = () => openMoment();
    by('openMemories').onclick = () => memories();
    by('openSurprise').onclick = () => memories(true);
    by('openSearch').onclick = search;
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open], .modal:not(.hidden)')) {
        e.preventDefault();
        search();
      }
    });
  }
  return { start, renderDay, openMoment, momentText, addQuickNote };
})();
