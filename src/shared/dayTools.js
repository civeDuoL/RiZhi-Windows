'use strict';

(function expose(root, factory) {
  const api = factory(root.RizhiDateUtils || require('./dateUtils'),
    root.RizhiTaskTimeUtils || require('./taskTimeUtils'),
    root.RizhiTaskPlanning || require('./taskPlanning'),
    root.RizhiDailyCycle || require('./dailyCycle'));
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RizhiDayTools = api;
}(globalThis, (dates, clock, plan, cycle) => {
  const minutes = clock.timeToMinutes;
  const fmt = (n) => [Math.floor(n / 60), n % 60].map((part) => String(part).padStart(2, '0')).join(':');
  const validDay = (date) => dates.isSelectableDate(date) && dates.normalizeDate(date) === date;
  const moments = (journal) => Array.isArray(journal?.moments) ? journal.moments : [];
  const momentText = (journal) => moments(journal).map((m) => [m.stamp, m.text].filter(Boolean).join(' ')).join('\n');
  function freeTime(tasks, date, from, to, buffer = 0, now = null) {
    let cursor = minutes(from);
    const last = minutes(to);
    if (!validDay(date) || cursor === null || last === null || last <= cursor
      || !Number.isInteger(buffer) || buffer < 0 || buffer > 180) return [];
    if (now && date === dates.formatLocalDate(now)) {
      cursor = Math.max(cursor, Math.ceil((now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60) / 5) * 5);
    }
    const offsets = new Map([[dates.shiftDate(date, -1), -1440], [date, 0], [dates.shiftDate(date, 1), 1440]]);
    const busy = [];
    for (const t of tasks) {
      if (!offsets.has(t.date) || !plan.duration(t)) continue;
      const start = offsets.get(t.date) + minutes(t.startTime);
      busy.push([start - buffer, start + plan.duration(t) + buffer]);
    }
    const slots = [];
    const add = (end) => {
      if (end > cursor) slots.push({ start: fmt(cursor), end: fmt(end), minutes: end - cursor });
    };
    for (const [start, end] of busy.sort((a, b) => a[0] - b[0])) {
      if (start >= last) break;
      add(start);
      cursor = Math.max(cursor, end);
    }
    add(last);
    return slots;
  }

  // Expand explicitly bounded calendar occurrences. Skip absent days such as February 31.
  function series(date, pattern, until, except = '') {
    if (!validDay(date)) throw new Error('请选择开始日期。');
    if (!pattern) return [date];
    const steps = { daily: 1, alternate: 2, weekly: 7, fortnight: 14, monthly: 0, weekdays: 1 };
    if (!Object.hasOwn(steps, pattern) || !validDay(until) || until < date || until > dates.shiftDate(date, 366)) {
      throw new Error('请选择结束日期，一次可安排一年内的任务。');
    }
    const skip = new Set(except.split(/[\s、,，;；]+/).filter(Boolean));
    if ([...skip].some((value) => !validDay(value))) throw new Error('跳过日期请按 2026-12-25 的格式填写。');
    const result = [];
    for (let day = date; validDay(day) && day <= until; day = dates.shiftDate(day, steps[pattern] || 1)) {
      if (pattern === 'monthly' && day.slice(8) !== date.slice(8)) continue;
      if (pattern === 'weekdays' && [0, 6].includes(dates.parseLocalDate(day).getDay())) continue;
      if (!skip.has(day)) result.push(day);
      if (day === '9999-12-31') break;
    }
    if (!result.length) throw new Error('所选范围内没有可安排的日期。');
    return result;
  }

  function makeTasks(item, options, id) {
    const { date, start, pattern, until, except } = options;
    if (!item.title?.trim() || minutes(start) === null || !Number.isInteger(item.minutes)
      || item.minutes <= 0 || item.minutes >= 1440) throw new Error('请填写任务、开始时间和预计时长。');
    const days = series(date, pattern, until, except);
    const groupId = days.length > 1 ? id() : '';
    return days.map((day) => {
      const endTime = plan.addMinutes(day, start, item.minutes).time;
      return {
        id: 'manual-' + id(), date: day, startTime: start, endTime, title: item.title.trim(),
        typeId: item.typeId, type: item.type, groupId, planDetails: item.planDetails || '',
        goalId: item.goalId || '', priority: item.priority || '', fixed: Boolean(item.fixed),
        dueDate: item.dueDate || '', checklist: structuredClone(item.checklist || []),
        originId: item.originId || '', status: '未评价', timeModel: cycle.START_DATE_TIME_MODEL,
        source: 'manual', statusPolicy: cycle.AUTO_AFTER_END_STATUS_POLICY
      };
    });
  }

  function actual(task, now) {
    const stored = task.trackedMs;
    if (!task.trackingSince) return Number.isFinite(stored) ? Math.max(0, stored) : null;
    const interval = cycle.taskInterval(task);
    const end = Math.min(+now, interval ? +interval.end : +now);
    return (stored || 0) + Math.max(0, end - task.trackingSince);
  }

  function track(task, action, now) {
    const next = { ...task };
    if (action === 'start') {
      if (cycle.classifyTaskAt(task, now) !== 'current' || task.trackingSince) throw new Error('任务时段已变化。');
      next.trackingSince = +now;
      next.startedAt = task.startedAt || +now;
      if (task.pausedAt) next.pausedMs = (task.pausedMs || 0) + Math.max(0, +now - task.pausedAt);
      next.pausedAt = null;
    } else {
      const value = actual(task, now);
      if (value !== null) next.trackedMs = value;
      next.trackingSince = null;
      next.pausedAt = action === 'pause' ? +now : null;
      if (action === 'pause') next.interruptions = (next.interruptions || 0) + 1;
      if (action === 'done') {
        next.status = '已完成';
        next.finishedAt = +now;
      }
    }
    return next;
  }

  function report(items, now) {
    const rows = new Map();
    const dates = new Map();
    const periods = [0, 0, 0, 0];
    let total = 0, count = 0, scheduled = 0, transfers = 0;
    for (const item of items) {
      if (item.moves) transfers++;
      const length = plan.duration(item);
      const name = item.type || '其他';
      const row = rows.get(name) || { name, plan: 0, measured: 0, actual: 0, count: 0 };
      row.plan += length;
      dates.set(item.date, (dates.get(item.date) || 0) + length);
      const value = actual(item, now);
      if (value !== null) {
        count++;
        scheduled += length;
        total += value / 60000;
        row.actual += value / 60000;
        row.count++;
        row.measured += length;
        if (item.startTime) periods[Math.floor(minutes(item.startTime) / 360)] += value / 60000;
      }
      rows.set(name, row);
    }
    return { rows: [...rows.values()], dates, periods, total, scheduled, count, transfers };
  }

  function poolItem(task) {
    return {
      title: task.title, originId: task.id, minutes: plan.duration(task) || 30, priority: task.priority || '',
      typeId: task.typeId || '', goalId: task.goalId || '', planDetails: task.planDetails || '',
      dueDate: task.dueDate || '', checklist: (task.checklist || []).filter((entry) => !entry.done)
    };
  }

  return { freeTime, series, makeTasks, actual, track, report, poolItem, moments, momentText, validDay };
}));
