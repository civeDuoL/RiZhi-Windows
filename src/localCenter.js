'use strict';

const LocalCenter = (() => {
  const { el, by, row, input, button, choose, panel, field, commit, uid, now } = DayUi;
  const call = (action, args) => window.whbr.center(action, args);
  let state = {};
  let lastInput = Date.now();
  let locking = false;
  async function gate(lock = false) {
    if (locking) return;
    if (lock) JournalVoice.pauseAll();
    locking = true;
    try {
      state = await call(lock ? 'lock' : 'status');
      if (!state.locked) return;
      document.body.classList.add('day-locked');
      const { d, main, footer } = panel('unlockDialog', '日织', '输入应用密码，继续上次的生活。');
      d.addEventListener('cancel', (event) => event.preventDefault());
      const password = input('password');
      password.autocomplete = 'current-password';
      main.append(field('应用密码', password));
      await new Promise((resolve) => {
        const submit = button('解锁', async () => {
          state = await call('unlock', { password: password.value });
          if (state.locked) throw new Error('未能解锁。');
          password.value = '';
          lastInput = Date.now();
          document.body.classList.remove('day-locked');
          d.close();
          resolve();
        }, 'day-primary');
        footer.append(submit);
        password.onkeydown = (event) => { if (event.key === 'Enter') submit.click(); };
        password.focus();
      });
    } finally { locking = false; }
  }

  async function preferences() {
    const { d, main, footer, message } = panel('optionsDialog', '提醒与隐私', '用时只在你选择计时或手动填写时记录。');
    const settings = profile.dayOptions || {};
    const quiet = input('checkbox', settings.quiet);
    const hidden = input('checkbox', settings.private);
    const seconds = input('checkbox', settings.seconds);
    const early = input('number', settings.early || 0);
    early.min = 0; early.max = 120;
    const login = input('checkbox', state.login);
    login.disabled = !state.packaged;
    const reminders = el('section', 'day-section');
    reminders.append(row(field('提前提醒（分钟，0 为关闭）', early), field('勿扰，关闭提醒与闪动', quiet)),
      row(field('悬浮球倒计时显示秒数', seconds), field('隐藏悬浮球及提醒中的内容', hidden)),
      field(state.packaged ? 'Windows 登录后自动启动' : '开机启动（仅安装版）', login));
    main.append(reminders);
    const lock = el('section', 'day-section');
    lock.append(el('h3', '', '应用密码锁'), el('p', 'day-hint', '用于遮挡日织界面。本地数据文件保持原格式，单独加密副本请到备份与恢复。请妥善保管密码。'));
    const previous = input('password');
    const next = input('password');
    const repeat = input('password');
    const idle = choose([['0', '仅手动锁定'], ['5', '5 分钟'], ['15', '15 分钟'], ['30', '30 分钟']], String(state.idle ?? 15));
    if (state.enabled) lock.append(field('当前密码', previous));
    lock.append(row(field('新密码（至少 8 位）', next), field('再次输入', repeat)), field('日织无操作后锁定', idle));
    const actions = row(button(state.enabled ? '更改密码及锁定时间' : '启用密码', () => change(false)));
    if (state.enabled) actions.append(button('停用密码', () => change(true)), button('立即锁定', () => { d.close(); return gate(true); }));
    lock.append(actions);
    main.append(lock);
    async function change(off) {
      if (!off && (next.value.length < 8 || next.value !== repeat.value)) throw new Error('请两次输入相同的密码，至少 8 位。');
      state = await call('password', { password: previous.value, next: off ? '' : next.value, idle: Number(idle.value) });
      previous.value = next.value = repeat.value = '';
      lastInput = Date.now();
      d.close();
      await preferences();
    }
    footer.append(button('保存提醒设置', async () => {
      if (!early.checkValidity()) { message.textContent = '提前时间可填写 0 至 120 之间的整数。'; return; }
      if (state.packaged && login.checked !== state.login) state.login = await call('login', { enabled: login.checked });
      await commit({ profile: { ...profile, dayOptions: { ...settings, early: Number(early.value), quiet: quiet.checked,
        private: hidden.checked, seconds: seconds.checked } } });
      publishFloatingTask(now());
      d.close();
    }, 'day-primary'));
  }

  function restoreChanges(data, date, media) {
    const tasksById = new Map(tasks.map((item) => [item.id, item]));
    const byDate = new Map(journals.map((item) => [item.date, item]));
    const changes = [];
    for (const t of data.tasks) {
      if (t.date !== date || tasksById.has(t.id)) continue;
      const item = { ...t };
      if (item.trackingSince) item.trackingSince = null;
      changes.push({ task: item, label: '任务 · ' + t.title });
    }
    for (const j of data.journals.filter((item) => item.date === date)) {
      const old = byDate.get(date);
      const extra = { ...(old || { id: j.id, date, dateRangeStart: j.dateRangeStart, dateRangeEnd: j.dateRangeEnd }),
        content: old?.content || j.content, tagIds: old?.tagIds?.length ? old.tagIds : j.tagIds,
        media: [...(old?.media || [])], moments: [...RizhiDayTools.moments(old)] };
      const texts = new Set(extra.moments.map((m) => [m.stamp, m.text].join('|')));
      for (const m of RizhiDayTools.moments(j)) {
        if (!texts.has([m.stamp, m.text].join('|'))) {
          extra.moments.push(extra.moments.some((item) => item.id === m.id) ? { ...m, id: uid() } : m);
        }
      }
      if (old?.content && j.content && old.content !== j.content && !texts.has('|' + j.content)) {
        extra.moments.push({ id: uid(), stamp: '', text: j.content });
      }
      if (media) for (const item of normalizeJournalMedia(j.media)) {
        if (!extra.media.some((m) => m.id === item.id || m.sourcePath === item.sourcePath)) extra.media.push(item);
      }
      if (journalHasCustomContent(extra) && (!old || extra.content !== old.content || extra.moments.length !== RizhiDayTools.moments(old).length
        || extra.media.length !== (old.media?.length || 0) || JSON.stringify(extra.tagIds) !== JSON.stringify(old.tagIds))) {
        changes.push({ journal: extra, label: '生活记录 · ' + (j.content || Life.momentText(j) || '附件与印记') });
      }
    }
    return changes;
  }
  async function preview(name, password) {
    const result = await call('preview', { name, password });
    const { data, files } = result;
    const { main, d, footer } = panel('restoreDialog', '查看版本', '校验通过 · ' + data.tasks.length + ' 项任务 · ' + data.journals.length + ' 天记录 · ' + files.length + ' 个附件文件');
    const dates = [...new Set([...data.journals, ...data.tasks].map((t) => t.date))].sort().reverse();
    if (!dates.length) { main.append(el('p', 'day-hint', '此版本没有任务或生活记录。')); return; }
    const missing = new Set(tasks.map((task) => task.id));
    const day = data.tasks.find((t) => !missing.has(t.id))?.date || data.journals.find((j) => !journals.some((old) => old.date === j.date))?.date;
    const select = choose(dates.map((date) => [date, date]), day);
    const media = input('checkbox');
    const list = el('div', 'day-stack');
    const read = el('details', 'day-fold');
    main.append(row(field('选择日期', select), field('同时补回附件', media)), read, el('p', 'day-hint',
      '只勾选想找回的内容。同一任务已存在会跳过。日记正文有变化时旧文字作为随手记追加，不覆盖现在的文字。'), list);
    let options = [];
    function draw() {
      read.replaceChildren(el('summary', '', '查看当天的原内容'));
      for (const t of data.tasks.filter((v) => v.date === select.value)) read.append(el('p', '', [t.startTime, t.title, t.details].join(' ')));
      for (const j of data.journals.filter((v) => v.date === select.value)) read.append(el('p', 'memory-text', [Life.momentText(j), j.content].join('\n')));
      list.replaceChildren();
      options = restoreChanges(data, select.value, media.checked).map((item) => {
        const check = input('checkbox');
        list.append(field(item.label.slice(0, 140), check));
        return { item, check };
      });
      if (!options.length) list.append(el('p', 'day-hint', '没有可补回的内容。可查看原内容或选择其他日期。'));
    }
    select.onchange = media.onchange = draw;
    draw();
    footer.append(button('补回所选内容', async () => {
      const selected = options.filter((choice) => choice.check.checked).map((choice) => choice.item);
      if (!selected.length) throw new Error('请先勾选想找回的内容。');
      if (hasUnsavedJournalChanges()) throw new Error('请先保存正在编辑的日记。');
      const entry = selected.find((s) => s.journal)?.journal;
      const restored = selected.filter((s) => s.task && !tasks.some((t) => t.id === s.task.id)).map((s) => s.task);
      if (media.checked && entry) await call('restoreMedia', { name, password, days: [entry.date] });
      await commit({ tasks: tasks.concat(restored), journals: entry ? journals.filter((j) => j.date !== entry.date).concat(entry).sort(compareJournals) : journals });
      taskUndoStack.length = taskRedoStack.length = 0;
      renderAll();
      d.close();
    }, 'day-primary'));
  }

  async function backups() {
    const { main, d, message, footer } = panel('backupDialog', '备份与恢复', '版本留在本机。移除任务、记录或附件前会保留一份数据快照。副本不会自动清理。');
    const root = el('section', 'day-section');
    const path = el('code', 'day-hint');
    const stateText = el('p', 'day-hint');
    const daily = input('checkbox');
    const pass = input('password', '', '加密或打开加密版本时填写');
    pass.autocomplete = 'off';
    const versions = el('div', 'day-stack');
    const kind = choose([['manual', '数据快照'], ['full', '完整备份（含附件）'], ['sealed', '加密数据快照']]);
    const filter = choose([['', '全部版本'], ['removed', '移除前的版本'], ['daily', '每日快照'], ['full', '完整备份'], ['sealed', '加密快照']]);
    let names = [];
    async function refresh() {
      const options = await call('options');
      daily.checked = options.daily;
      path.textContent = options.folder;
      if (options.error) message.textContent = options.error;
      names = await call('list');
      renderList();
    }
    function renderList() {
      versions.replaceChildren();
      const filtered = names.filter((name) => !filter.value || name.includes('-' + filter.value + '-'));
      const labels = { removed: '移除前', full: '含附件', daily: '每日', manual: '手动', sealed: '已加密' };
      if (!filtered.length) versions.append(el('p', 'day-hint', '这里还没有版本。'));
      for (const name of filtered) {
        const stamp = name.slice(0, 13) + ':' + name.slice(14, 16) + ':' + name.slice(17, 19) + 'Z';
        const label = Object.keys(labels).find((key) => name.includes('-' + key + '-'));
        versions.append(row(el('span', 'stretch', new Date(stamp).toLocaleString('zh-CN')), el('span', '', labels[label]),
          button('校验与查看', () => preview(name, pass.value))));
      }
    }
    filter.onchange = renderList;
    const configure = async (args) => {
      await call('configure', args);
      await refresh();
    };
    root.append(path, row(button('更换位置', () => configure({ choose: true })), button('默认位置', () => configure({ reset: true })),
      button('打开文件夹', async () => { const error = await call('open'); if (error) throw new Error(error); })),
      field('每天首次打开或跨日首次保存时保留数据快照', daily),
      el('p', 'day-hint', '快照含任务、设置、记录和附件索引。加密仅用于所选副本。完整备份另存原始附件，保留明文，首次复制可能较久。'),
      row(kind, button('创建副本', async () => {
        if (kind.value === 'sealed' && pass.value.length < 8) throw new Error('备份密码至少需要 8 位，遗忘将无法恢复。');
        stateText.textContent = '正在创建…';
        try {
          const name = await call('backup', { kind: kind.value, password: pass.value });
          await call('preview', { name, password: pass.value });
          stateText.textContent = '副本已校验。';
          filter.value = '';
          await refresh();
        } catch (e) { stateText.textContent = ''; throw e; }
      }, 'day-primary')), field('备份密码（仅加密数据快照）', pass), stateText);
    daily.onchange = async () => {
      try { await configure({ daily: daily.checked }); }
      catch (e) { daily.checked = !daily.checked; message.textContent = e.message; }
    };
    const history = row(el('h3', '', '历史与回收'), filter);
    main.append(root, history, versions);
    footer.append(button('数据检查', async () => {
      const report = await call('health');
      stateText.textContent = '已核对 ' + report.months + ' 个月 · ' + report.tasks + ' 项任务 · ' + report.journals + ' 天记录 · ' + report.files + ' 个附件文件';
    }), button('导入日历', async () => {
      const result = await call('ics');
      if (!result) return;
      const category = defaultTaskCategory();
      const counters = new Map();
      const items = result.events.map((t) => ({ ...t, id: 'manual-' + uid(), status: '未评价',
        timeModel: START_DATE_TIME_MODEL, statusPolicy: AUTO_AFTER_END_STATUS_POLICY, typeId: category.id,
        type: category.name, order: nextOrderForDate(t.date, counters), fixed: true }));
      const batch = analyzeTaskBatch(items);
      const check = panel('calendarPreview', '核对日历', '新增 ' + batch.addedTasks.length + ' 项 · 冲突 ' + batch.conflictingAddedTasks.length
        + ' 项 · 重复 ' + batch.duplicateTasks.length + ' 项 · 跳过 ' + result.skipped + ' 项不支持的事件。导入的时段默认固定。');
      for (const t of batch.addedTasks) check.main.append(el('p', '', [t.date, t.startTime, t.endTime, t.title,
        batch.conflictingAddedTasks.includes(t) ? '（冲突）' : ''].join('　')));
      if (batch.addedTasks.length) check.footer.append(button('确认导入', async () => {
        await commit({ tasks: tasks.concat(batch.addedTasks) });
        renderTasks();
        check.d.close();
      }, 'day-primary'));
    }), button('导出明文文件', async () => {
      const output = await call('export');
      stateText.textContent = '已导出 JSON、Markdown、Excel 和 ICS 至 ' + output;
      main.scrollTop = 0;
    }));
    d.addEventListener('close', () => { pass.value = ''; });
    try { await refresh(); } catch (e) { message.textContent = e.message; }
  }
  function start() {
    by('openBackups').onclick = backups;
    by('openPreferences').onclick = preferences;
    for (const event of ['pointerdown', 'keydown', 'wheel', 'pointermove']) {
      document.addEventListener(event, () => { lastInput = Date.now(); }, { passive: true });
    }
    setInterval(() => {
      if (state.enabled && !state.locked && state.idle && Date.now() - lastInput > state.idle * 60000) void gate(true);
    }, 10000);
  }
  return { start, gate, get locked() { return Boolean(state.locked); } };
})();
