'use strict';

(function expose(root, factory) {
  const api = factory(
    root.RizhiDateUtils || require('./dateUtils'),
    root.RizhiTaskTimeUtils || require('./taskTimeUtils'),
    root.RizhiDailyCycle || require('./dailyCycle')
  );
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RizhiTaskPlanning = api;
}(globalThis, (dates, clock, cycle) => {
  const DAY = 1440;
  const { timeToMinutes, isAllDayRange } = clock;

  // Shift wall-clock minutes rather than adding elapsed milliseconds across a DST boundary.
  function wallMinute(date, time) {
    const minutes = timeToMinutes(time);
    if (!dates.isSelectableDate(date) || minutes === null) throw new Error('请选择有效的日期和时间。');
    const [y, m, d] = dates.normalizeDate(date).split('-').map(Number);
    return Date.UTC(y, m - 1, d) / 60000 + minutes;
  }

  function clockAt(value) {
    const instant = new Date(value * 60000);
    if (instant.getUTCFullYear() < 1949 || instant.getUTCFullYear() > 9999) {
      throw new Error('调整后的日期超出可用范围。');
    }
    const text = instant.toISOString();
    return { date: text.slice(0, 10), time: text.slice(11, 16) };
  }

  function addMinutes(date, time, delta) {
    return clockAt(wallMinute(date, time) + delta);
  }

  function duration(task) {
    const [range] = clock.rangeToStartDayInterval(task.startTime, task.endTime);
    return range ? range[1] - range[0] : 0;
  }

  function schedule(task) {
    return {
      date: task.date, startTime: task.startTime, endTime: task.endTime,
      weekday: task.weekday, timeModel: task.timeModel, moves: task.moves
    };
  }

  function planMove(tasks, id, date, time, follow = false) {
    const anchor = tasks.find((task) => task.id === id);
    if (!anchor || !duration(anchor)) throw new Error('请先补全原任务的起止时间。');
    if (anchor.fixed || anchor.trackingSince) throw new Error('请先解除固定或暂停计时。');
    const start = wallMinute(anchor.date, anchor.startTime);
    const target = wallMinute(date, time);
    if (duration(anchor) === DAY && target % DAY !== 0) throw new Error('全天任务只能调整日期。');
    const selected = [anchor];
    let skipped = 0;
    if (follow) {
      for (const task of tasks) {
        if (task.id === id || dates.normalizeDate(task.date) !== dates.normalizeDate(anchor.date)) continue;
        if (!duration(task) || isAllDayRange(task.startTime, task.endTime)) continue;
        if (timeToMinutes(task.startTime) <= timeToMinutes(anchor.startTime)) continue;
        if (task.fixed || task.trackingSince) skipped++;
        else selected.push(task);
      }
    }
    selected.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
    const ids = new Set(selected.map((task) => task.id));
    const shifts = selected.map((task) => {
      const next = wallMinute(task.date, task.startTime) + target - start;
      const from = clockAt(next);
      const to = clockAt(next + duration(task));
      const before = schedule(task);
      const after = { ...before, date: from.date, startTime: from.time, endTime: to.time };
      if (target !== start) after.moves = (before.moves || 0) + 1;
      if (after.date !== task.date && task.weekday) after.weekday = dates.weekdayFromDate(after.date);
      if (to.date !== from.date && !cycle.isContinuousTaskModel(task)) after.timeModel = cycle.START_DATE_TIME_MODEL;
      return { id: task.id, title: task.title, before, after, conflicts: [] };
    });
    const earliest = dates.shiftDate(shifts[0].after.date, -1);
    const latest = dates.shiftDate(shifts.at(-1).after.date, 1);
    const fixed = tasks.filter((task) => !ids.has(task.id) && task.date >= earliest && task.date <= latest)
      .map((task) => ({ task, interval: cycle.taskInterval(task) })).filter((entry) => entry.interval);
    // The moved items retain their relative distances. Flag overlaps with stationary
    // items, as well as overlaps already present inside the moving group.
    const moved = shifts.map(({ id, title, after }) => ({ task: { id, title }, interval: cycle.taskInterval(after) }));
    for (const [index, change] of shifts.entries()) {
      const range = moved[index].interval;
      if (!range) throw new Error('调整后时间无效，请重新选择。');
      for (const { task, interval } of [...fixed, ...moved]) {
        if (task.id !== change.id && range.start < interval.end && interval.start < range.end) {
          change.conflicts.push(task.title || '未命名任务');
        }
      }
    }
    return { shifts, skipped, delta: target - start, conflicts: shifts.filter((s) => s.conflicts.length).length };
  }

  function applyMove(tasks, shifts, backwards = false) {
    const pending = new Map(shifts.map((change) => [change.id, change]));
    const next = tasks.map((task) => {
      const change = pending.get(task.id);
      if (!change) return task;
      if (task.fixed || task.trackingSince) throw new Error('部分任务已固定或正在计时，请先解锁或暂停。');
      const expected = backwards ? change.after : change.before;
      if (['date', 'startTime', 'endTime'].some((key) => task[key] !== expected[key])) {
        throw new Error('任务时间已变化，请重新核对。');
      }
      pending.delete(task.id);
      const replacement = backwards ? change.before : change.after;
      const result = { ...task };
      for (const key of Object.keys(replacement)) {
        if (change.before[key] === change.after[key]) continue;
        if (replacement[key] === undefined) delete result[key];
        else result[key] = replacement[key];
      }
      return result;
    });
    if (pending.size) throw new Error('部分任务已移除，无法更改。');
    return next;
  }

  function phaseFor(task, category, now) {
    const interval = cycle.taskInterval(task);
    if (!interval) return null;
    const elapsed = Math.max(0, Math.floor((now - interval.start) / 1000));
    const total = (interval.end - interval.start) / 1000;
    const left = Math.max(0, total - elapsed);
    if (!category?.cycleEnabled) {
      return { state: 'focus', remaining: left, progress: 1 - left / total, label: '任务剩余' };
    }
    const focus = (Number(category.focusMinutes) || 50) * 60;
    const rest = (Number(category.breakMinutes) || 10) * 60;
    const offset = elapsed % (focus + rest);
    const isRest = offset >= focus;
    const spent = isRest ? offset - focus : offset;
    const remaining = Math.min(left, (isRest ? rest : focus) - spent);
    return {
      state: isRest ? 'break' : 'focus', remaining,
      progress: spent / Math.max(1, spent + remaining), label: isRest ? '休息剩余' : '专注剩余'
    };
  }

  return { addMinutes, duration, planMove, applyMove, phaseFor };
}));
