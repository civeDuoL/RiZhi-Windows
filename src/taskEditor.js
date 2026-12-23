'use strict';

const TaskEditor = (() => {
  const { by, now, commit } = DayUi;
  let base = null;
  let isNew = false;
  let busy = false;
  let categoryChosen = false;
  let picker = null;
  function setImportMode(importing, voice = false) {
    if (busy || !isNew || !base || TaskVoice.busy()) return;
    if (importing && !picker) {
      picker = createTemplatePicker(by('newTaskPicker'), by('confirmTaskImport'),
        by('editDate').value || base.date);
    }
    by('newTaskImport').hidden = !importing;
    by('newTaskVoice').hidden = !voice;
    taskEditForm.hidden = importing || voice;
    by('voiceTaskMode').setAttribute('aria-pressed', String(voice));
    by('manualTaskMode').setAttribute('aria-pressed', String(!importing && !voice));
    by('templateTaskMode').setAttribute('aria-pressed', String(importing));
    by('newTaskImportError').textContent = '';
    if (voice) TaskVoice.show();
    else if (!importing) by('taskName').focus();
  }

  async function importTasks() {
    if (busy || !isNew || !base || by('newTaskImport').hidden) return;
    const template = picker?.selection();
    if (!template) return;
    const error = by('newTaskImportError');
    const date = picker.date.value;
    if (!picker.date.checkValidity() || !RizhiDayTools.validDay(date)) {
      error.textContent = '请选一个有效日期。';
      return;
    }
    const hasDraft = categoryChosen || ['taskName', 'editPlan', 'editStart', 'editEnd'].some(id => by(id).value.trim());
    busy = true;
    error.textContent = '';
    by('newTaskImport').inert = by('taskCreateModes').inert = true;
    try {
      if (!await addTemplateTasks(template, date)) return;
    } catch (e) {
      error.textContent = e.message || '导入失败，请重试。';
      return;
    } finally {
      busy = false;
      by('newTaskImport').inert = by('taskCreateModes').inert = false;
    }
    if (hasDraft) {
      setImportMode(false);
      by('draftNotice').textContent = '模板已导入。这里保留了你刚才填写的草稿。';
      update();
    } else close();
  }
  const time = (value) => timeToMinutes(value) === null ? '' : normalizeTime(value);

  function showSection(id) {
    for (const part of taskEditForm.querySelectorAll('.edit-section')) part.hidden = part.id !== id;
    for (const button of by('editSections').children) {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-controls') === id));
    }
    taskEditForm.querySelector('.day-body').scrollTop = 0;
    update();
  }

  function updateNoteLabel() {
    by('taskPlanNote').querySelector('.note-add').textContent = by('editPlan').value.trim() ? '查看说明' : '＋ 添加说明';
  }

  function open(id = '') {
    if (busy || taskEditModal.open) return;
    isNew = !id;
    categoryChosen = false;
    base = isNew ? createBlankTask(ensureSelectedDate()) : tasks.find((task) => task.id === id);
    if (!base) return;
    taskEditTitle.textContent = isNew ? '新建任务' : '编辑任务';
    by('taskCreateModes').hidden = !isNew;
    by('draftNotice').textContent = '';
    by('newTaskImport').hidden = true;
    by('newTaskVoice').hidden = true;
    by('voiceTaskMode').setAttribute('aria-pressed', 'false');
    taskEditForm.hidden = false;
    by('manualTaskMode').setAttribute('aria-pressed', 'true');
    by('templateTaskMode').setAttribute('aria-pressed', 'false');
    by('taskName').value = base.title || '';
    by('editDate').value = base.date;
    by('editStart').value = time(base.startTime);
    by('editEnd').value = time(base.endTime);
    by('editPlan').value = base.planDetails || '';
    by('taskPlanNote').open = Boolean(base.planDetails);
    updateNoteLabel();
    by('editFixed').checked = Boolean(base.fixed);
    taskDetails.value = base.details || '';
    const category = createTypeSelect(base.typeId || base.type);
    const selected = category.value;
    by('editCategory').replaceChildren(...Array.from(category.options));
    by('editCategory').value = selected;
    by('editCategory').onchange = () => { categoryChosen = true; };
    by('editStatus').replaceChildren(new Option('未确认', '未评价'),
      ...['已完成', '部分完成', '未完成'].map((status) => new Option(status, status)));
    by('editStatus').value = normalizeTaskStatus(base.status);
    by('editStatusField').classList.toggle('hidden', isNew);
    by('removeTask').classList.toggle('hidden', isNew);
    by('editSections').hidden = isNew;
    by('editError').textContent = '';
    if (!isNew) Planner.edit(base);
    showSection('taskBasics');
    taskEditModal.classList.remove('hidden');
    taskEditModal.showModal();
    by('taskName').focus();
  }

  function close() {
    if (busy || TaskVoice.busy()) return;
    taskEditModal.close();
    taskEditModal.classList.add('hidden');
    picker = null;
    TaskVoice.reset();
    by('newTaskPicker').replaceChildren();
    Planner.closeEdit();
    base = null;
  }

  function update() {
    if (!base) return;
    const date = by('editDate').value;
    if (isNew && !categoryChosen && RizhiDayTools.validDay(date)) {
      const suggested = newTaskCategory(date);
      if (suggested) by('editCategory').value = suggested.id;
    }
    const startTime = by('editStart').value;
    const endTime = by('editEnd').value;
    const fixed = !isNew && base.fixed && by('editFixed').checked;
    const fields = [by('editDate'), by('editStart'), by('editEnd')];
    for (const field of fields) field.disabled = Boolean(fixed || base.trackingSince);
    const moved = date !== base.date || startTime !== time(base.startTime) || endTime !== time(base.endTime);
    const interval = taskInterval({ date, startTime, endTime });
    by('fixedField').hidden = isNew || (!interval && !base.fixed);
    let invalid = '';
    let conflict;
    let hint = '';
    if (!by('editDate').checkValidity() || !RizhiDayTools.validDay(date)) invalid = '请选一个有效日期。';
    else if (fields.some((field) => !field.checkValidity()) || !!startTime !== !!endTime) invalid = '请填完起止时间，也可以都留空。';
    else if (startTime && !interval) invalid = '请选不同的起止时间。全天可填 00:00 至 00:00。';
    else if (base.trackingSince) hint = '正在计时。请先到「用时与备注」暂停计时，再调整时间。';
    else if (fixed) hint = '取消勾选「固定时间」后可以调整日期和时段。';
    else if (interval) {
      hint = isAllDayRange(startTime, endTime) ? '已选全天。' : endTime < startTime ? '将在次日 ' + endTime + ' 结束。' : '';
      if (moved || isNew) {
        conflict = tasks.find((task) => {
          if (task.id === base.id) return false;
          const other = taskInterval(task);
          return other && other.start < interval.end && interval.start < other.end;
        });
      }
    }
    const warning = conflict ? '与「' + (conflict.title || '未命名任务') + '」的时间重叠。' : '';
    by('whenHint').textContent = invalid || hint + warning;
    by('whenHint').classList.toggle('attention', Boolean(invalid || warning));
    by('timeIssue').textContent = invalid && by('taskBasics').hidden ? '请回到「基本信息」。' + invalid : '';
    by('saveTask').disabled = busy || Boolean(invalid) || !by('taskName').value.trim();
    return { date, startTime, endTime, moved, warning };
  }

  async function persist(work) {
    if (busy || !base) return;
    busy = true;
    by('editError').textContent = '';
    taskEditForm.inert = true;
    try {
      const saved = await work();
      if (saved) {
        busy = false;
        close();
      }
    } catch (error) {
      by('editError').textContent = error.message || '未能保存，请再试一次。';
    } finally {
      taskEditForm.inert = false;
      busy = false;
      update();
    }
  }

  function assertCurrent() {
    if (!isNew && !tasks.includes(base)) throw new Error('任务已有变化，请关闭后重新打开。');
  }

  async function save(action = '') {
    if (!base || busy || taskEditForm.hidden) return;
    const { date, startTime, endTime, moved, warning } = update();
    if (by('saveTask').disabled) return;
    return persist(async () => {
      const category = taskCategoryById(by('editCategory').value);
      let next = {
        ...base, title: by('taskName').value.trim(), date, startTime, endTime,
        planDetails: by('editPlan').value.trim(), isDraft: false, timeUnspecified: !startTime,
        typeId: category?.id || base.typeId, type: category?.name || base.type
      };
      if (!isNew) next = Planner.withDetails(next, taskDetails.value.trim());
      if (moved || isNew) {
        next.timeModel = START_DATE_TIME_MODEL;
        next.weekday = weekdayFromDate(date);
        if (isNew || date !== base.date) next.order = nextOrderForDate(date);
      }
      const status = by('editStatus').value;
      if (!isNew && status !== normalizeTaskStatus(base.status)) {
        if (status === '已完成') next = RizhiDayTools.track(next, 'done', now());
        else {
          next.status = status;
          delete next.finishedAt;
        }
      }
      if (action) next = RizhiDayTools.track(next, action, now());
      if (warning && !await DailyHome.ask('保留重叠的安排？', warning + '其他任务的时间会保持原样。', '仍然保存')) return false;
      assertCurrent();
      if (isNew) await commit({ tasks: tasks.concat(next) });
      else await Planner.updateOne(next);
      activePlanningDates.add(date);
      const sameDay = date === taskDateFilter.value;
      setDateInputValue(taskDateFilter, date);
      if (sameDay) renderTasksPreservingScroll();
      else renderTasks();
      if (isNew || !sameDay) {
        Array.from(taskList.children).find((card) => card.dataset.taskId === next.id)?.scrollIntoView({ block: 'nearest' });
      }
      publishFloatingTask(now());
      setStatus('任务已保存', '', 3200);
      return true;
    });
  }

  async function remove() {
    if (isNew || !base) return;
    return persist(async () => {
      const children = tasks.filter((t) => t.splitParentId === base.id).length;
      const hint = base.date + (children ? '，包括关联的 ' + children + ' 个分段' : '') + '。删除后可以按 Ctrl+Z 撤销。';
      if (!await DailyHome.ask('删除「' + base.title + '」？', hint, '确认删除', true)) return false;
      assertCurrent();
      if (!await deleteTask(base.id)) throw new Error('删除未保存，任务仍保留。');
      return true;
    });
  }
  function finishVoice() {
    if (categoryChosen || ['taskName','editPlan','editStart','editEnd'].some(id => by(id).value.trim())) {
      TaskVoice.reset();
      setImportMode(false);
      by('draftNotice').textContent = '语音任务已保存。这里保留了手动填写的草稿。';
    } else close();
  }
  return { open, update, close, save, remove, showSection, updateNoteLabel, setImportMode, importTasks, finishVoice };
})();
