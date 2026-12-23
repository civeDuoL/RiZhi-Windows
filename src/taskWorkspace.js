'use strict';

function createTaskWorkspaceUi({ getTasks, selectDate, onMove, onQuickPlan, onOrderChange }) {
  const { isSelectableDate, normalizeDate, parseLocalDate, shiftDate, weekdayFromDate } = globalThis.RizhiDateUtils;
  const { duration, addMinutes, planMove } = globalThis.RizhiTaskPlanning;
  const byId = (id) => document.getElementById(id);
  const dialog = byId('moveDialog');
  const date = byId('moveDate');
  const time = byId('moveTime');
  const follow = byId('moveFollow');
  const summary = byId('moveSummary');
  const preview = byId('movePreview');
  const confirm = byId('moveConfirm');
  const order = byId('taskOrderToggle');
  const manual = byId('manualOrder');
  const quick = byId('quickPlanText');
  const week = byId('taskWeek');
  const conflict = byId('planConflicts');
  let chronological = false;
  let anchor = '';
  let busy = false;
  let displayedPlan = '';

  function span(text) {
    const item = document.createElement('span');
    item.textContent = text;
    return item;
  }

  function lengthText(minutes) {
    if (!minutes) return '待安排';
    const hours = Math.floor(minutes / 60);
    return [hours ? `${hours} 小时` : '', minutes % 60 ? `${minutes % 60} 分` : ''].filter(Boolean).join(' ');
  }

  function renderWeek(selected, today) {
    const day = parseLocalDate(selected);
    if (!day) return;
    const first = shiftDate(selected, -((day.getDay() + 6) % 7));
    week.replaceChildren();
    for (let index = -1; index <= 7; index += 1) {
      const arrow = index === -1 || index === 7;
      const value = arrow ? shiftDate(selected, index === -1 ? -7 : 7) : shiftDate(first, index);
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = !isSelectableDate(value);
      if (arrow) {
        button.textContent = index === -1 ? '‹' : '›';
        button.className = 'week-arrow';
        button.title = index === -1 ? '上周' : '下周';
      } else {
        const current = value === today;
        const number = document.createElement('strong');
        number.textContent = String(Number(value.slice(-2)));
        button.append(span(current ? '今天' : weekdayFromDate(value)), number);
        button.classList.toggle('is-today', current);
        button.setAttribute('aria-pressed', String(selected === value));
        button.title = value + ' ' + weekdayFromDate(value);
        if (current) button.setAttribute('aria-current', 'date');
      }
      button.setAttribute('aria-label', button.title);
      button.addEventListener('click', () => {
        selectDate(value);
        week.querySelector('button[aria-pressed="true"]')?.focus({ preventScroll: true });
      });
      week.appendChild(button);
    }
  }

  function renderTotals(items, conflicts) {
    const minutes = items.reduce((sum, task) => sum + duration(task), 0);
    byId('planTotals').textContent = items.length + ' 项任务' + (minutes ? ' · 计划 ' + lengthText(minutes) : '');
    conflict.classList.toggle('hidden', !conflicts);
    conflict.textContent = `查看 ${conflicts} 项冲突`;
  }

  conflict.addEventListener('click', () => {
    const card = document.querySelector('.task-card.task-time-conflict');
    card?.scrollIntoView({ block: 'center' });
    card?.focus({ preventScroll: true });
  });
  function setOrder(byTime) {
    if (chronological === byTime) return;
    chronological = byTime;
    order.setAttribute('aria-pressed', String(chronological));
    manual.setAttribute('aria-pressed', String(!chronological));
    onOrderChange();
  }
  order.addEventListener('click', () => setOrder(true));
  manual.addEventListener('click', () => setOrder(false));
  byId('quickPlanForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = quick.value.trim();
    if (!text) return quick.focus();
    const button = event.currentTarget.querySelector('button[type=submit]');
    button.disabled = true;
    try {
      await onQuickPlan(text);
    } finally {
      button.disabled = false;
    }
  });

  function timeText(item) {
    return `${item.date.slice(5).replace('-', '/')}  ${item.startTime}–${item.endTime <= item.startTime ? '次日 ' : ''}${item.endTime}`;
  }

  function showError(message) {
    preview.replaceChildren();
    byId('moveEnd').textContent = '—';
    summary.textContent = message;
    summary.classList.add('is-warning');
    confirm.disabled = true;
  }

  function renderPreview() {
    try {
      const plan = planMove(getTasks(), anchor, date.value, time.value, follow.checked);
      const first = plan.shifts[0].after;
      byId('moveEnd').textContent = (first.endTime <= first.startTime ? '次日 ' : '') + first.endTime;
      summary.classList.toggle('is-warning', Boolean(plan.conflicts));
      summary.textContent = plan.delta
        ? `${plan.shifts.length} 项将${plan.delta > 0 ? '推迟' : '提前'} ${lengthText(Math.abs(plan.delta))}，${plan.conflicts ? plan.conflicts + ' 项有冲突' : '没有时间冲突'}`
        : '请选择新的开始时间，任务时长保持不变。';
      if (plan.skipped) summary.textContent += ' · 已保留 ' + plan.skipped + ' 项固定或计时中的任务';
      preview.replaceChildren();
      for (const change of plan.shifts) {
        const row = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = change.title || '未命名任务';
        const before = span(timeText(change.before));
        const after = span(timeText(change.after));
        if (change.before.date.slice(0, 4) !== change.after.date.slice(0, 4)) {
          before.prepend(change.before.date.slice(0, 4) + '/');
          after.prepend(change.after.date.slice(0, 4) + '/');
        }
        row.append(title, before, span('→'), after);
        if (change.conflicts.length) {
          const warning = span('与「' + change.conflicts.join('」「') + '」重叠');
          warning.className = 'is-warning';
          row.append(warning);
        }
        preview.append(row);
      }
      displayedPlan = JSON.stringify(plan);
      confirm.disabled = !plan.delta || busy;
      confirm.textContent = plan.conflicts ? '仍要改期' : '确认改期';
      return plan;
    } catch (error) {
      showError(error.message);
      return null;
    }
  }

  function openMove(id) {
    const task = getTasks().find((entry) => entry.id === id);
    if (!task || !duration(task) || busy) return;
    anchor = id;
    follow.checked = false;
    date.value = normalizeDate(task.date);
    time.value = task.startTime.padStart(5, '0');
    time.disabled = duration(task) === 1440;
    for (const button of byId('moveQuick').children) {
      button.disabled = time.disabled && button.dataset.minutes !== '1440';
    }
    byId('moveTaskName').textContent = `${task.title || '未命名任务'} · ${lengthText(duration(task))}`;
    renderPreview();
    dialog.showModal();
    date.focus();
  }

  for (const input of [date, time, follow]) input.addEventListener('input', renderPreview);
  byId('moveQuick').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || busy) return;
    try {
      const shifted = addMinutes(date.value, time.value, Number(button.dataset.minutes));
      date.value = shifted.date;
      time.value = shifted.time;
      renderPreview();
    } catch (error) { showError(error.message); }
  });
  for (const id of ['moveClose', 'moveCancel']) byId(id).addEventListener('click', () => { if (!busy) dialog.close(); });
  dialog.addEventListener('cancel', (event) => { if (busy) event.preventDefault(); });
  byId('moveForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const previous = displayedPlan;
    const plan = renderPreview();
    if (!plan?.delta) return;
    if (previous !== displayedPlan) {
      summary.textContent = '日程已有变化，请核对新预览后再确认。';
      return;
    }
    busy = true;
    confirm.disabled = true;
    try {
      await onMove(plan.shifts);
      dialog.close();
    } catch (error) {
      summary.textContent = error.message;
    } finally {
      busy = false;
      confirm.disabled = false;
    }
  });

  return {
    openMove, renderWeek, renderTotals,
    get chronological() { return chronological; },
    clearQuickPlan() { quick.value = ''; }
  };
}
