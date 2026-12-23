'use strict';

const Planner = (() => {
  const { by, now, today, uid, el, row, button, input, choose, field, panel, commit, minutes, visitJournal } = DayUi;
  const tools = RizhiDayTools;
  const pool = () => Array.isArray(profile.inbox) ? profile.inbox : [];
  const selected = () => taskDateFilter.value || today();
  const categories = () => taskCategories().filter((c) => c.active !== false).map((c) => [c.id, c.name]);
  const priorities = [['', '普通'], ['must', '必须完成'], ['prefer', '尽量完成'], ['maybe', '可选']];
  const goals = () => [['', '不关联'], ...goalsForProfile().map((g) => [g.id, g.title])];
  const pref = () => profile.dayOptions || {};
  let editing = null;
  const rank = (t) => (['must', 'prefer', '', 'maybe'].indexOf(t.priority || '') + 1) || 3;
  const ordered = (a, b) => rank(a) - rank(b) || (a.dueDate || 'z').localeCompare(b.dueDate || 'z');
  function renderCount() {
    const count = pool().length;
    by('inboxCount').hidden = !count;
    by('inboxCount').textContent = count > 99 ? '99+' : String(count);
    by('openInbox').setAttribute('aria-label', count ? '查看待安排，共 ' + count + ' 项' : '查看待安排');
  }
  function taskHeading(task, title) {
    const heading = el('div', 'task-heading');
    const list = task.checklist || [];
    const text = [task.priority && priorities.find(([key]) => key === task.priority)?.[1],
      list.length ? list.filter((c) => c.done).length + '/' + list.length : '',
      task.dueDate && task.dueDate.slice(5) + ' 截止', task.trackingSince ? '计时中' : ''].filter(Boolean).join(' · ');
    heading.append(title);
    if (text) {
      const b = el('span', 'task-info', text);
      b.title = text;
      heading.append(b);
    }
    return heading;
  }

  function edit(task) {
    const priority = choose(priorities, task.priority);
    const goal = choose(goals(), task.goalId);
    if (task.goalId && !goal.value) goal.add(new Option('原关联事项已移除', task.goalId, true, true));
    const due = input('date', task.dueDate || '');
    const actual = tools.actual(task, now());
    const logged = input('number', actual === null ? '' : Math.round(actual / 60000), '选填');
    logged.min = 0;
    logged.max = 1440;
    logged.disabled = Boolean(task.trackingSince);
    const entries = el('div', 'day-stack');
    const add = (value = {}) => {
      const done = input('checkbox', value.done);
      const text = input('text', value.text || '', '写一个小步骤');
      done.setAttribute('aria-label', '已完成这一步');
      text.setAttribute('aria-label', '子任务名称');
      const line = row(done, text, button('移除', () => line.remove()));
      entries.append(line);
      if (!value.text) text.focus();
    };
    for (const step of (task.checklist || [])) add(step);
    const options = row(field('优先级', priority), field('截止日期', due));
    const details = row(field('实际用时（分钟）', logged));
    const memo = el('p', 'day-hint', [task.startedAt && '开始 ' + new Date(task.startedAt).toTimeString().slice(0, 5),
      task.finishedAt && '结束 ' + new Date(task.finishedAt).toTimeString().slice(0, 5),
      task.interruptions && '暂停 ' + task.interruptions + ' 次', task.pausedMs && '休息 ' + minutes(task.pausedMs / 60000)]
      .filter(Boolean).join(' · '));
    if (classifyTaskStage(task, now()) === 'current' || task.trackingSince) {
      details.append(button(task.trackingSince ? '保存并暂停计时' : '保存并开始计时',
        () => TaskEditor.save(task.trackingSince ? 'pause' : 'start')));
    }
    by('taskTiming').replaceChildren(details, memo);
    by('taskPlanning').replaceChildren(options, field('关联长期事项', goal));
    by('taskSteps').replaceChildren(entries, row(button('＋ 添加子任务', () => add())));
    if (task.groupId) {
      const series = tasks.filter((item) => item.groupId === task.groupId).sort((a, b) => a.date.localeCompare(b.date));
      by('taskBasics').prepend(el('p', 'day-hint series-note', series[0].date + ' 至 ' + series.at(-1).date + ' · 共 ' + series.length + ' 次安排，本次仅修改这一天。'));
    }
    editing = { priority, goal, due, logged, initial: logged.value, entries };
  }
  function closeEdit() {
    editing = null;
    by('taskBasics').querySelector('.series-note')?.remove();
    for (const id of ['taskTiming', 'taskPlanning', 'taskSteps']) by(id).replaceChildren();
  }
  function withDetails(task, details) {
    const { priority, goal, due, logged, initial, entries } = editing;
    if (!due.checkValidity()) {
      TaskEditor.showSection('taskPlanning');
      throw new Error('请检查截止日期。');
    }
    if (logged.value !== initial && !logged.checkValidity()) {
      TaskEditor.showSection('taskLog');
      throw new Error('实际用时请填写 0 至 1440 之间的整数。');
    }
    const checklist = Array.from(entries.children, (line) => ({
      done: line.children[0].checked, text: line.children[1].value.trim()
    })).filter((item) => item.text);
    const fixed = by('editFixed').checked && (!task.timeUnspecified || Boolean(task.fixed));
    const next = { ...task, details, priority: priority.value, goalId: goal.value, fixed, dueDate: due.value, checklist };
    if (logged.value !== initial && !task.trackingSince) {
      if (logged.value === '') delete next.trackedMs;
      else next.trackedMs = Number(logged.value) * 60000;
    }
    return next;
  }
  async function updateOne(next) {
    const list = tasks.map((old) => {
      if (old.id === next.id) return next;
      return next.trackingSince && old.trackingSince ? tools.track(old, 'pause', now()) : old;
    });
    await commit({ tasks: list });
    publishFloatingTask(now());
  }
  function inbox(day = selected(), id = '') {
    const { main, footer, d, message, description } = panel('inboxDialog', '待安排');
    const list = el('div', 'day-stack');
    const title = input('text', '', '想做点什么？');
    title.id = 'inboxTitle';
    title.maxLength = 240;
    const duration = input('number', '30');
    duration.min = 1; duration.max = 1439; duration.id = 'inboxMinutes';
    const mood = dailyMoods()[day] || (selected() === day ? dailyMoodSelect.value : defaultTaskCategory()?.id);
    const category = choose(categories(), mood);
    const priority = choose(priorities);
    const due = input('date');
    const goal = choose(goals());
    const fixed = input('checkbox');
    const advanced = el('details', 'day-fold');
    advanced.append(el('summary', '', '分类、优先级与截止日期'), row(field('分类', category), field('优先级', priority),
      field('截止日期', due), field('关联事项', goal)), row(field('固定时间', fixed)));
    const date = input('date', day);
    date.id = 'poolDate';
    const time = input('time');
    time.id = 'poolTime';
    const pattern = choose([['', '仅这天'], ['daily', '每天'], ['weekdays', '周一至周五'], ['alternate', '隔天'],
      ['weekly', '每周'], ['fortnight', '每两周'], ['monthly', '每月同日']]);
    const until = input('date', shiftDate(day, 7));
    const except = input('text', '', '多个日期用空格分开');
    const range = row(field('重复到', until), field('跳过这些日期', except));
    range.hidden = true;
    const options = el('details', 'day-fold');
    const preferenceFor = (value) => pref().moods?.[dailyMoods()[value] || (value === day ? mood : '')] || pref();
    const from = input('time', preferenceFor(day).from || '08:00');
    const to = input('time', preferenceFor(day).to || '22:00');
    const buffer = input('number', preferenceFor(day).buffer ?? 0);
    const useMood = input('checkbox');
    buffer.min = 0;
    buffer.max = 180;
    options.append(el('summary', '', '找空档的范围与缓冲'), row(field('从', from), field('到', to), field('前后留白（分钟）', buffer),
      button('记住范围', async () => {
        if (!buffer.checkValidity() || !from.value || from.value >= to.value) throw new Error('请检查时间范围与缓冲。');
        const scope = dailyMoods()[date.value] || (date.value === day ? mood : '');
        if (useMood.checked && !scope) throw new Error('请先在当天任务页选定基调。');
        const value = { from: from.value, to: to.value, buffer: Number(buffer.value) };
        const options = useMood.checked ? { ...pref(), moods: { ...pref().moods, [scope]: value } } : { ...pref(), ...value };
        await commit({ profile: { ...profile, dayOptions: options } });
        description.textContent = useMood.checked ? '已记住「' + taskCategoryById(scope).name + '」基调的偏好。' : '已记住默认范围。';
      })));
    options.append(row(field('只为这一天的基调记住这个范围和留白', useMood)));
    const free = el('div', 'slots');
    const hint = el('p', 'day-hint');
    const preview = el('p', 'day-hint');
    const schedule = el('div', 'day-section');
    const submit = button('安排到这天', place, 'day-primary');
    submit.id = 'inboxPlace';
    let current;
    let signature = '';
    const store = button('收下', save, 'day-primary');
    store.id = 'inboxKeep';
    title.setAttribute('aria-label', '待安排的事情');
    title.placeholder = '随手写一件事，回车收下';
    const form = row(title, store);
    title.style.flex = '1';
    main.append(form, list, schedule);
    schedule.append(row(field('安排日期', date), field('开始时间', time), field('预计分钟', duration)),
      hint, free, row(field('重复', pattern)), range, advanced, options, preview);
    footer.append(button('返回清单', () => select(null)), submit);
    let draft = '';
    const value = () => ({ ...current, title: title.value.trim(), typeId: category.value,
      type: taskCategoryById(category.value)?.name || '', priority: priority.value, minutes: Number(duration.value),
      fixed: fixed.checked, goalId: goal.value, dueDate: due.value });
    function validate() {
      if (!title.value.trim()) throw new Error('先写一件想做的事吧。');
      if (!duration.value || !duration.checkValidity() || !due.checkValidity()) throw new Error('请检查时长或截止日期。');
    }
    function select(item) {
      if (item && !current) draft = title.value;
      current = item;
      title.value = item?.title || draft;
      schedule.hidden = footer.hidden = !item;
      list.hidden = Boolean(item);
      d.classList.toggle('choosing-time', Boolean(item));
      d.querySelector('h2').textContent = item ? '安排时间' : '待安排';
      description.textContent = '';
      advanced.open = options.open = false;
      duration.value = item?.minutes || 30;
      priority.value = item?.priority || '';
      goal.value = item?.goalId || '';
      category.value = categories().some(([key]) => key === item?.typeId) ? item.typeId : mood || categories()[0]?.[0];
      fixed.checked = Boolean(item?.fixed);
      due.value = item?.dueDate || '';
      store.textContent = item ? '仅更新清单' : '收下';
      store.classList.toggle('day-primary', !item);
      if (!item) { pattern.value = ''; except.value = ''; }
      time.value = '';
      renderPool();
      if (item) refresh();
      title.focus();
    }
    async function save() {
      if (!current && !title.value.trim()) return title.focus();
      validate();
      const item = { ...value(), id: current?.id || uid() };
      const next = pool().filter((i) => i.id !== item.id).concat(item);
      await commit({ profile: { ...profile, inbox: next } });
      if (!current) draft = '';
      renderCount();
      select(null);
    }
    function renderPool() {
      list.replaceChildren();
      for (const item of [...pool()].sort(ordered)) {
        const b = button(item.title, () => select(item), 'stretch');
        b.title = '安排时间或编辑这件事';
        b.setAttribute('aria-pressed', String(current?.id === item.id));
        const info = [item.priority && priorities.find(([v]) => v === item.priority)?.[1],
          item.dueDate && item.dueDate.slice(5) + ' 截止'].filter(Boolean).join(' · ');
        list.append(row(b, el('span', 'day-hint', info), button('安排时间', () => select(item)), button('移除', async (target) => {
          if (target.textContent !== '确认移除') { target.textContent = '确认移除'; return; }
          await commit({ profile: { ...profile, inbox: pool().filter((i) => i.id !== item.id) } });
          renderCount();
          if (current?.id === item.id) select(null);
          else renderPool();
        })));
      }
    }
    function refresh() {
      message.textContent = '';
      range.hidden = !pattern.value;
      const slots = tools.freeTime(tasks, date.value, from.value, to.value, Number(buffer.value), now());
      free.replaceChildren();
      for (const slot of slots) {
        const b = button(slot.start + '–' + slot.end, () => { time.value = slot.start; review(); });
        b.disabled = slot.minutes < Number(duration.value);
        b.title = minutes(slot.minutes) + (b.disabled ? '，容不下当前任务' : '，从这里开始');
        free.append(b);
      }
      hint.textContent = slots.length ? '可用空档 · ' + minutes(slots.reduce((n, s) => n + s.minutes, 0)) + '　点击选择起点'
        : '范围内没有空档，仍可手动安排。';
      review();
    }
    function review() {
      if (!current) { message.textContent = ''; return; }
      signature = '';
      preview.textContent = '';
      submit.disabled = true;
      if (!time.value || !title.value.trim()) return;
      try {
        validate();
        const batch = tools.makeTasks(value(), { date: date.value, start: time.value, pattern: pattern.value,
          until: until.value, except: except.value }, uid);
        const result = analyzeTaskBatch(batch);
        const { addedTasks, duplicateTasks, conflictingAddedTasks } = result;
        const overdue = due.value && batch.some((t) => t.date > due.value);
        const first = batch[0];
        signature = JSON.stringify([value(), batch.map((t) => [t.date, t.startTime, t.endTime]),
          duplicateTasks.length, conflictingAddedTasks.map((t) => t.date)]);
        preview.textContent = [first.startTime + '–' + (first.endTime < first.startTime ? '次日 ' : '') + first.endTime,
          '新增 ' + addedTasks.length + ' 项', duplicateTasks.length && '跳过重复 ' + duplicateTasks.length + ' 项',
          conflictingAddedTasks.length && ('时间冲突 ' + conflictingAddedTasks.length + ' 项（' + conflictingAddedTasks.slice(0, 4).map((t) => t.date.slice(5)).join('、') + '）'),
          overdue && '超过截止日期'].filter(Boolean).join(' · ');
        submit.disabled = !addedTasks.length;
        submit.textContent = conflictingAddedTasks.length || overdue ? '仍要安排' : '确认安排';
        return addedTasks;
      } catch (error) { preview.textContent = error.message; }
    }
    async function place() {
      const previous = signature;
      const add = review();
      if (!add?.length || !previous || signature !== previous) throw new Error('安排有变化，请重新核对。');
      submit.disabled = true;
      const counters = new Map();
      add.forEach((t) => { t.order = nextOrderForDate(t.date, counters); });
      await commit({ tasks: tasks.concat(add), profile: { ...profile, inbox: pool().filter((i) => i.id !== current?.id) } });
      d.close();
      if (await confirmLeaveRecordsPageIfNeeded('tasks')) {
        showPage('tasks');
        setDateInputValue(taskDateFilter, add[0].date);
        renderTasks();
        setStatus('已安排 ' + add.length + ' 项。', '', 3500);
      }
    }
    for (const control of [duration, date, pattern, from, to, buffer]) control.oninput = refresh;
    date.onchange = () => {
      if (!tools.validDay(date.value)) return;
      const values = preferenceFor(date.value);
      from.value = values.from || '08:00';
      to.value = values.to || '22:00';
      buffer.value = values.buffer ?? 0;
      if (until.value < date.value) until.value = shiftDate(date.value, 7);
      refresh();
    };
    for (const control of [title, time, priority, due, goal, category, fixed, until, except]) control.oninput = review;
    title.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); store.click(); } };
    select(pool().find((item) => item.id === id));
  }

  function insights() {
    const period = profileStatsPeriod.value || 'week';
    const range = dateRangeForProfileStats(period, committedProfileStatsStartDate);
    const { main, footer, d } = panel('insightsDialog', '时间与目标', range.start + ' 至 ' + range.end + '　仅比较有用时记录的任务。');
    const inRange = (t) => t.date >= range.start && t.date <= range.end;
    const items = tasks.filter(inRange);
    const report = tools.report(items, now());
    const table = el('table', 'day-metrics');
    const append = (values, tag = 'td') => {
      const line = el('tr');
      for (const value of values) line.append(el(tag, '', value));
      table.append(line);
    };
    append(['分类', '全部计划', '已计时计划', '实际用时', '差值'], 'th');
    const hours = (m) => minutes(Math.round(m));
    for (const r of report.rows) {
      const delta = Math.round(r.actual - r.measured);
      append([r.name, hours(r.plan), r.count ? hours(r.measured) : '—', r.count ? hours(r.actual) : '—',
        r.count ? (delta > 0 ? '+' : delta < 0 ? '−' : '') + hours(Math.abs(delta)) : '—']);
    }
    const olderDate = parseLocalDate(range.start);
    olderDate.setDate(olderDate.getDate() - 1);
    const previous = dateRangeForProfileStats(period, formatLocalDate(olderDate));
    const prior = tools.report(tasks.filter((t) => t.date >= previous.start && t.date <= previous.end), now());
    const sum = (r) => hours(r.rows.reduce((n, item) => n + item.plan, 0));
    const info = el('section', 'day-section');
    info.append(el('h3', '', '本期计划 ' + sum(report) + '　上期 ' + sum(prior)), table,
      el('p', 'day-hint', report.count ? '本期记录 ' + report.count + ' 项 · 共 ' + hours(report.total) + (prior.count ? '　上期 ' + hours(prior.total) : '')
        : '没有开启计时的任务，用时留空。'));
    if (report.count) info.append(el('p', 'day-hint', '按计划开始时段汇总用时　' +
      ['凌晨', '上午', '下午', '夜间'].map((name, i) => name + ' ' + hours(report.periods[i])).join('　')));
    const heat = el('div', 'day-heat');
    const peak = Math.max(1, ...report.dates.values());
    for (const date of enumerateDates(range.start, range.end)) {
      const dot = el('span');
      const n = report.dates.get(date) || 0;
      dot.style.opacity = String(.07 + .93 * n / peak);
      dot.title = date + ' · ' + hours(n);
      heat.append(dot);
    }
    info.append(el('h3', '', '计划分布'), heat);
    if (report.transfers) info.append(el('p', 'day-hint', '改过时间的任务　' + items.filter((t) => t.moves)
      .sort((a, b) => b.moves - a.moves).slice(0, 5).map((t) => t.title + ' ×' + t.moves).join('、')));
    main.append(info);
    const projects = el('section', 'day-section');
    projects.append(el('h3', '', '长期事项'));
    const list = goalsForProfile();
    const week = dateRangeForProfileStats('week', today());
    for (const g of list) {
      const all = tasks.filter((t) => t.goalId === g.id);
      const stats = tools.report(all.filter(inRange), now());
      const total = tools.report(all, now());
      projects.append(row(el('strong', 'stretch', g.title), el('small', '', g.date || '')),
        el('span', 'day-hint', all.length + ' 项关联任务 · 已确认完成 ' + all.filter((t) => t.status === '已完成').length
        + (stats.count ? ' · 本期用时 ' + hours(stats.total) : '') + (total.count ? ' · 累计 ' + hours(total.total) : '')));
      const target = input('number', profile.weeklyHours?.[g.id] || '', '选填');
      target.min = 0;
      target.max = 168;
      target.step = '0.5';
      const weekly = tools.report(all.filter((t) => t.date >= week.start && t.date <= week.end), now());
      projects.append(row(field('每周想留的时间（小时）', target), el('small', 'stretch', '本周计划 ' + sum(weekly)
        + (weekly.count ? ' · 用时 ' + hours(weekly.total) : '')), button('记住', async (b) => {
        if (!target.checkValidity()) throw new Error('每周时间可按半小时设置。');
        const weeklyHours = { ...profile.weeklyHours, [g.id]: Number(target.value) };
        await commit({ profile: { ...profile, weeklyHours } });
        b.textContent = '已保存';
      })));
    }
    if (!list.length) projects.append(el('p', 'day-hint', '在任务详情里关联事项，就可以在这里看到进展。'));
    projects.append(row(button('管理事项', () => {
      d.close();
      showPage('tasks');
      if (goalDrawer.classList.contains('hidden')) toggleGoalDrawer();
    })));
    main.append(projects);
    const tagged = new Map();
    for (const j of journals.filter(inRange)) {
      for (const id of journalTagIds(j)) {
        const days = tagged.get(id) || new Set();
        days.add(j.date);
        tagged.set(id, days);
      }
    }
    if (tagged.size) {
      const memory = el('section', 'day-section');
      memory.append(el('h3', '', '日子印记与计划'));
      for (const [id, days] of tagged) {
        const name = journalTagById(id)?.fullName || journalTagById(id)?.shortName || '印记';
        const scheduled = [...days].filter((day) => report.dates.has(day));
        memory.append(el('span', 'day-hint', name + ' · ' + days.size + ' 天'
          + (scheduled.length ? '　有安排的日子平均计划 ' + hours(scheduled.reduce((n, d) => n + report.dates.get(d), 0) / scheduled.length) : '')));
      }
      main.append(memory);
    }
    footer.append(button('翻翻日子', () => { d.close(); visitJournal(range.end > today() ? today() : range.end); by('openMemories').click(); }));
  }

  let snoozeUntil = 0;
  let reminded = '';
  let busy = false;
  const muted = () => pref().quiet || Date.now() < snoozeUntil || LocalCenter.locked;
  function notify(next, time) {
    if (muted() || !pref().early || !next) return;
    const start = +taskInterval(next).start;
    const key = next.id + '-' + start;
    const remaining = Math.ceil((start - time) / 60000);
    if (key === reminded || remaining <= 0 || remaining > pref().early) return;
    reminded = key;
    window.whbr.remind({ title: '还有约 ' + remaining + ' 分钟', body: pref().private ? '下一项安排即将开始' : next.title });
  }

  async function bubbleAction({ action, taskId, text }) {
    if (action === 'save-note') {
      if (busy || LocalCenter.locked || !text?.trim() || journalDateChangePending || !resetModal.classList.contains('hidden')) {
        window.whbr.noteSaved(false);
        return;
      }
      busy = true;
      try {
        await Life.addQuickNote(text);
        window.whbr.noteSaved(true);
      } catch { window.whbr.noteSaved(false); }
      finally { busy = false; }
      return;
    }
    if (busy || LocalCenter.locked) return;
    if (action === 'later') { snoozeUntil = Date.now() + 15 * 60000; return; }
    if (document.querySelector('dialog[open], .modal:not(.hidden)')) return;
    if (action === 'note') { Life.openMoment(today()); return; }
    if (action === 'inbox') { inbox(today()); return; }
    const task = findFloatingTasks(now()).activeTask;
    if (!task || task.id !== taskId) return;
    busy = true;
    try {
      if (action.startsWith('extend')) {
        const delta = Number(action.slice(6));
        const duration = RizhiTaskPlanning.duration(task);
        if (task.fixed || duration + delta >= 1440) throw new Error('该时段已固定或超过一天，请在任务详情中调整。');
        const end = RizhiTaskPlanning.addMinutes(task.date, task.startTime, duration + delta);
        const next = { ...task, endTime: end.time, timeModel: START_DATE_TIME_MODEL };
        const other = tasks.filter((t) => t.id !== task.id);
        const oldEnd = taskInterval(task).end;
        const newEnd = taskInterval(next).end;
        const conflict = other.find((t) => {
          const interval = taskInterval(t);
          return interval && interval.start < newEnd && interval.end > oldEnd;
        });
        if (conflict) throw new Error('延长后会和其他安排重叠，请在任务页改期。');
        await updateOne(next);
      } else if (['done', 'pause', 'start'].includes(action)) {
        await updateOne(tools.track(task, action, now()));
      }
      renderTasksPreservingScroll();
      if (pages.profile.classList.contains('active')) renderProfileStats();
    } catch (error) {
      await window.whbr.showMessageBox({ type: 'warning', message: error.message, buttons: ['知道了'] });
    } finally { busy = false; }
  }

  async function tick(time) {
    if (busy) return;
    // End an opted-in timer at its scheduled boundary, including after sleep or restart.
    const expired = tasks.filter((t) => t.trackingSince && classifyTaskStage(t, time) === 'past');
    if (!expired.length) return;
    busy = true;
    try {
      await commit({ tasks: tasks.map((t) => expired.includes(t) ? tools.track(t, 'stop', time) : t) });
      renderTasksPreservingScroll();
    } finally { busy = false; }
  }

  function start() {
    by('openInbox').onclick = () => inbox();
    by('openInsights').onclick = insights;
    window.whbr.onBubbleAction(bubbleAction);
  }
  return { edit, closeEdit, withDetails, updateOne, taskHeading, inbox, renderCount, start, notify, tick, muted, pref };
})();
