'use strict';

const DailyHome = (() => {
  const { by, now, today, el, button, panel, commit } = DayUi;
  const visible = (id, value) => by(id).classList.toggle('hidden', !value);

  function dismissPopovers() {
    document.querySelectorAll('.home-popover:popover-open').forEach((menu) => menu.hidePopover());
  }

  function connectMenu(id, trigger) {
    const menu = by(id);
    const anchor = by(trigger);
    const position = () => {
      const rect = anchor.getBoundingClientRect();
      menu.style.left = Math.max(12, Math.min(innerWidth - menu.offsetWidth - 12, rect.left)) + 'px';
      menu.style.top = (rect.bottom + menu.offsetHeight + 14 > innerHeight
        ? Math.max(10, rect.top - menu.offsetHeight - 8) : rect.bottom + 8) + 'px';
    };
    menu.addEventListener('beforetoggle', (e) => {
      if (e.newState === 'open') {
        closeAllTagPalettes();
        requestAnimationFrame(position);
      }
    });
    menu.addEventListener('toggle', () => { if (menu.matches(':popover-open')) position(); });
    menu.addEventListener('click', (e) => {
      if (e.target.closest('button:not(.week-arrow)') && menu.matches(':popover-open')) menu.hidePopover();
    }, true);
    window.addEventListener('resize', () => { if (menu.matches(':popover-open')) position(); });
  }

  function labelDate(buttonId, date, label) {
    if (!RizhiDayTools.validDay(date)) return;
    const prefix = date.slice(0, 4) === today().slice(0, 4) ? '' : date.slice(0, 4) + '年';
    const formatted = prefix + Number(date.slice(5, 7)) + '月' + Number(date.slice(-2)) + '日 ' + weekdayFromDate(date);
    const trigger = by(buttonId);
    trigger.textContent = formatted;
    trigger.setAttribute('aria-label', label + '，当前 ' + date);
  }

  function syncHeader() {
    const page = currentPageKey();
    const taskPage = page === 'tasks';
    const writing = page === 'records' && recordsView === 'editor';
    const listing = page === 'records' && !writing;
    const taskDay = taskDateFilter.value;
    const journalDay = committedDateInputValue(journalDate) || journalDate.value;
    visible('taskPager', taskPage);
    for (const button of document.querySelectorAll('.task-pager [data-date-step]')) {
      const date = button.dataset.dateStepFor === 'journalDate' ? journalDay : taskDay;
      button.disabled = !isSelectableDate(shiftDate(date, Number(button.dataset.dateStep)));
    }
    visible('taskSideTools', taskPage);
    visible('changeMood', taskPage);
    visible('journalPager', writing);
    visible('journalStamp', writing);
    visible('showJournalListButton', writing);
    visible('backToJournalEditorButton', listing);
    visible('headerTaskActions', taskPage);
    labelDate('browseTasks', taskDay, '查看其他日期的安排');
    labelDate('browseJournal', journalDay, '查看其他日期的记录');
    const empty = !emptyState.classList.contains('hidden');
    if (taskPage) pageTitle.textContent = taskDay === today() ? (empty ? '今天' : '今天的安排') : '当天安排';
    if (writing) pageTitle.textContent = '记录生活';
    if (listing) pageTitle.textContent = '过往记录';
    const offToday = (taskPage && taskDay !== today()) || (writing && journalDay !== today());
    visible('backToCurrentTaskButton', offToday || page === 'profile');
    if (offToday) {
      contextualNowButtonLabel.textContent = '回到今天';
      backToCurrentTaskButton.title = '回到今天';
      backToCurrentTaskButton.setAttribute('aria-label', '回到今天');
    }
    navItems.forEach((item) => {
      if (item.dataset.page === page) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
  }

  function renderDay(date, owned, visibleTasks) {
    const any = visibleTasks.length > 0;
    if (taskList.dataset.day !== date) {
      if (!statusBox.classList.contains('error')) hideStatus();
      taskList.dataset.day = date;
      taskList.scrollTop = 0;
    }
    visible('emptyState', !any);
    visible('planOverview', any);
    visible('taskList', any);
    visible('newTask', any);
    visible('taskListFooter', owned.length > 0);
    visible('clearDay', owned.length > 0);
    visible('taskOrder', owned.length > 1);
    const mood = taskCategoryById(dailyMoodSelect.value);
    const label = date === today() ? '今日基调' : '当天基调';
    by('moodText').textContent = mood ? label + ' · ' + mood.name : '设置' + label;
    by('changeMood').style.setProperty('--mood-color', mood?.color || '#739485');
    by('changeMood').title = '设置' + label + (mood ? '，当前为「' + mood.name + '」' : '');
    if (!owned.length && any) by('planTotals').textContent = '承接昨日的安排';
    if (!any) {
      const existing = journals.some((item) => journalIdentity(item) === date);
      by('firstJournal').textContent = existing ? '打开这天的记录' : '写生活记录';
      by('entryDescription').textContent = existing ? '回看这一天，或接着写两句。' : '写一句话，或留下一张喜欢的照片。';
    }
    syncHeader();
  }

  function card(task, conflict) {
    const node = el('article', 'task-card');
    node.dataset.taskId = task.id;
    node.tabIndex = -1;
    node.dataset.viewCarryover = String(Boolean(task._viewCarryover));
    node.classList.toggle('task-carryover', Boolean(task._viewCarryover));
    node.classList.toggle('task-time-conflict', conflict);
    if (conflict) node.title = '与其他任务重叠，可以点“预览改期”查看新的时间。';
    node.addEventListener('dragover', handleTaskDragOver);
    node.addEventListener('dragleave', (event) => {
      if (!node.contains(event.relatedTarget)) node.classList.remove('drag-target');
    });
    node.addEventListener('drop', handleTaskDrop);
    const time = el('div', 'time-readout');
    const timed = Boolean(RizhiTaskPlanning.duration(task));
    const timeText = !timed ? '未定时间' : isAllDayRange(task.startTime, task.endTime) ? '全天'
      : displayTaskTime(task, 'startTime') + ' – ' + displayTaskTime(task, 'endTime');
    time.append(el('strong', '', timeText), el('span', 'task-stage'));
    const body = el('div', 'task-copy');
    const name = el('strong', 'task-name', task.title || '未命名任务');
    name.title = task.title || '';
    const category = taskCategoryForTask(task);
    const meta = el('div', 'task-subline');
    if (category) {
      const type = el('span', 'read-category', category.name);
      type.style.setProperty('--marker', category.color);
      meta.append(type);
    }
    const description = [task.fixed && '固定时间', task.planDetails, formatMeta(task)].filter(Boolean).join(' · ');
    if (description) {
      const detail = el('span', 'task-description', description);
      detail.title = description;
      meta.append(detail);
    }
    body.append(Planner.taskHeading(task, name), meta);
    const actions = el('div', 'row-actions');
    const done = button('标为完成', () => markDone(task.id), 'mark-done');
    const move = button('预览改期', () => planningUi.openMove(task.id), 'task-move');
    move.hidden = Boolean(task.fixed || task.trackingSince || !timed);
    move.setAttribute('aria-label', '预览改期 · ' + task.title);
    move.title = '先查看改期预览，确认后才会保存';
    const edit = button('编辑', () => TaskEditor.open(task.id), 'edit-task');
    edit.setAttribute('aria-label', '编辑任务 · ' + task.title);
    actions.append(el('span', 'task-result'), done, move, edit);
    node.append(time, body, actions);
    if (!task._viewCarryover && !planningUi.chronological) {
      const drag = el('div', 'reorder-grip', '⠿');
      drag.draggable = true;
      drag.title = '拖动调整顺序，松开后保存';
      drag.addEventListener('dragstart', (event) => handleTaskDragStart(event, task.id));
      drag.addEventListener('dragend', handleTaskDragEnd);
      node.append(drag);
    }
    return node;
  }

  function updateStatus(node, task, status) {
    const manuallyDone = status === '已完成';
    const result = node.querySelector('.task-result');
    const done = node.querySelector('.mark-done');
    const badge = node.querySelector('.task-stage');
    const auto = status === '推定完成';
    result.textContent = manuallyDone ? '✓ 已完成' : '';
    node.classList.toggle('done-by-user', manuallyDone);
    if (!node.classList.contains('task-time-conflict')) {
      if (!RizhiTaskPlanning.duration(task)) badge.textContent = '';
      if (auto) badge.textContent = '自动标记完成';
      if (status === '部分完成' || status === '未完成') badge.textContent = status;
      if (manuallyDone) badge.textContent = '';
    }
    done.hidden = manuallyDone;
    done.textContent = auto ? '确认完成' : '标为完成';
    done.setAttribute('aria-label', done.textContent + ' · ' + task.title);
  }

  async function markDone(id) {
    const item = tasks.find((t) => t.id === id);
    if (!item || item.status === '已完成') return;
    const done = RizhiDayTools.track(item, 'done', now());
    await commit({ tasks: tasks.map((t) => t.id === id ? done : t) });
    renderTasksPreservingScroll();
    publishFloatingTask(now());
    setStatus('已标为完成', '', 6500);
    const undo = button('撤销', async () => {
      if (!tasks.includes(done)) throw new Error('任务有变化，请在编辑中修改完成情况。');
      const previous = item.trackingSince ? RizhiDayTools.track(item, 'stop', done.finishedAt) : item;
      await commit({ tasks: tasks.map((t) => t.id === id ? previous : t) });
      renderTasksPreservingScroll();
      publishFloatingTask(now());
      hideStatus();
    }, 'status-history');
    statusBox.querySelector('.status-box-message')?.append(' ', undo);
  }

  function ask(title, hint, label, danger = false) {
    return new Promise((resolve) => {
      const { d, footer } = panel('choiceDialog', title, hint);
      let answer = false;
      const cancel = button('取消', () => d.close());
      footer.append(cancel, button(label, () => { answer = true; d.close(); }, danger ? 'warn-action' : 'day-primary'));
      d.addEventListener('close', () => resolve(answer), { once: true });
      cancel.focus();
    });
  }

  function help() {
    const { main } = panel('helpDialog', '从这里开始');
    const topics = [
      ['安排任务', '点「新建任务」，写下名称就能保存。还没想好哪天做，可以先放在左侧「待安排」。'],
      ['记录生活', '直接写在纸上，点「保存记录」。过往的日记、照片和日历在「查看过往记录」里。'],
      ['怎样一次安排多件事？', '在「新建任务」里选「语音输入」，用“然后”或“还有”分开几件事，核对后再保存。也可以选「导入模板」，勾选想安排的任务。'],
      ['怎样调整已有任务？', '在任务旁点「预览改期」先看时间变化。「编辑」里可以固定时段、拆分子任务、设定期限或补写用时和备注。'],
      ['怎样添加语音、贴纸和照片？', '点「语音输入」，录音自动保存在这一天，删除录音会保留文字。贴纸和手机上传在「更多记录方式」里。点「查看过往记录」打开某天，可整理相册。'],
      ['怎样找回移除的内容？', '刚删除的任务可以按 Ctrl+Z 撤销。需要以前的版本时，打开「设置 → 备份与恢复」，按日期查看并选择要补回的内容。']
    ];
    for (const [index, [heading, text]] of topics.entries()) {
      const block = el(index < 2 ? 'section' : 'details', index < 2 ? 'help-core' : 'day-fold');
      block.append(el(index < 2 ? 'h3' : 'summary', '', heading), el('p', 'day-hint', text));
      main.append(block);
    }
  }

  function start() {
    connectMenu('taskDates', 'browseTasks');
    connectMenu('journalDates', 'browseJournal');
    connectMenu('recordTools', 'recordToolsButton');
    by('quickHelp').onclick = help;
    by('firstTask').onclick = by('newTask').onclick = () => TaskEditor.open();
    by('firstJournal').onclick = () => {
      DayUi.visitJournal(taskDateFilter.value);
      journalContent.focus();
    };
    by('closeGoals').onclick = closeGoalDrawer;
    by('selectToday').onclick = goToCurrentTask;
    by('journalToday').onclick = goToTodayJournal;
    by('clearDay').onclick = clearTasksForSelectedDate;
    by('openQuick').onclick = () => {
      by('quickError').textContent = '';
      by('quickEntry').showModal();
      by('quickPlanText').focus();
    };
    by('changeMood').onclick = () => {
      const d = by('moodDialog');
      by('moodTitle').textContent = taskDateFilter.value === today() ? '设置今日基调' : '设置当天基调';
      d.querySelector('.day-error').textContent = '';
      d.showModal();
    };
    by('saveMood').onclick = async () => {
      const d = by('moodDialog');
      by('saveMood').disabled = true;
      try { await saveDailyMood(); d.close(); }
      catch (e) { d.querySelector('.day-error').textContent = e.message; }
      finally { by('saveMood').disabled = false; }
    };
    by('moodDialog').addEventListener('close', renderTasksPreservingScroll);
    document.querySelectorAll('.small-entry [data-close]').forEach((b) => b.onclick = () => b.closest('dialog').close());
    taskEditForm.addEventListener('submit', (event) => { event.preventDefault(); void TaskEditor.save(); });
    closeTaskEditModalButton.onclick = cancelTaskEditButton.onclick = TaskEditor.close;
    by('manualTaskMode').onclick = () => TaskEditor.setImportMode(false);
    by('voiceTaskMode').onclick = () => TaskEditor.setImportMode(false, true);
    TaskVoice.bind();
    by('templateTaskMode').onclick = () => TaskEditor.setImportMode(true);
    by('confirmTaskImport').onclick = TaskEditor.importTasks;
    by('newTaskPicker').onchange = () => { by('newTaskImportError').textContent = ''; };
    taskEditModal.addEventListener('cancel', (event) => { event.preventDefault(); TaskEditor.close(); });
    by('removeTask').onclick = TaskEditor.remove;
    by('editSections').addEventListener('click', (event) => {
      const part = event.target.closest('button')?.getAttribute('aria-controls');
      if (part) TaskEditor.showSection(part);
    });
    by('editFixed').addEventListener('change', TaskEditor.update);
    by('taskPlanNote').addEventListener('toggle', () => {
      if (by('taskPlanNote').open && document.activeElement === by('taskPlanNote').querySelector('summary')) by('editPlan').focus();
    });
    by('editPlan').addEventListener('input', TaskEditor.updateNoteLabel);
    for (const id of ['taskName', 'editStart', 'editEnd', 'editDate']) by(id).addEventListener('input', TaskEditor.update);
    taskEditForm.onkeydown = (e) => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !e.isComposing) e.preventDefault();
      if (isSaveShortcut(e)) { e.preventDefault(); void TaskEditor.save(); }
    };
  }
  return { start, syncHeader, renderDay, card, updateStatus, ask, dismissPopovers };
})();
