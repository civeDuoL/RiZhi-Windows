const pageTitle = document.querySelector('#pageTitle');
const appIconLink = document.querySelector('link[rel="icon"]');
const brandMark = document.querySelector('.brand-mark');
const systemTime = document.querySelector('#systemTime');
const navItems = document.querySelectorAll('.nav-item');
const pages = {
  tasks: document.querySelector('#tasksPage'),
  profile: document.querySelector('#profilePage'),
  records: document.querySelector('#recordsPage'),
  settings: document.querySelector('#settingsPage')
};
let pageTransitionAnimations = [];
let pageTransitionOutgoing = null;
let pageTransitionToken = 0;
const UNASSIGNED_CATEGORY_ID = 'category-unassigned';
const MICROPHONE_TEST_SAMPLE_RATE = 48000;
const {
  MIN_DATE_VALUE,
  enumerateDates,
  formatClockDate,
  formatClockTime,
  formatLocalDate,
  isCompleteDate,
  isSelectableDate,
  normalizeDate,
  parseLocalDate,
  sanitizeDateSegmentLengths,
  shiftDate,
  weekdayFromDate
} = globalThis.RizhiDateUtils;
const {
  clockDigitsToTime,
  extractTimeRangeFromInput,
  formatClockDisplay,
  formatClockDigits,
  formatTimeRangeInput,
  inputRangeToStartDayInterval,
  isAllDayRange,
  isValidClockPart,
  normalizeTime,
  rangesOverlap,
  rangeToStartDayInterval,
  timeToMinutes
} = globalThis.RizhiTaskTimeUtils;
const {
  AUTO_AFTER_END_STATUS_POLICY,
  START_DATE_TIME_MODEL,
  classifyTaskAt: classifyTaskAtInstant,
  inferredTaskStatus,
  isContinuousTaskModel,
  taskInterval
} = globalThis.RizhiDailyCycle;
const {
  DEFAULT_GENERATION_TIME,
  WEEKDAY_KEYS,
  datesDueForGeneration,
  nextGenerationAt,
  normalizeAutoPlanning,
  normalizeGenerationTime,
  partitionTemplateItemsForDate,
  pruneGeneratedDates,
  templateIdForDate
} = globalThis.RizhiAutoPlanning;
const {
  DEFAULT_JOURNAL_TAGS,
  legacyRatingToTagId,
  normalizeJournalTagIds: normalizeRawJournalTagIds
} = globalThis.RizhiJournalTags;
const {
  cloneDefaultTaskCategories,
  legacyTaskTypeToCategoryId,
  normalizeTaskCategories: normalizeRawTaskCategories,
  resolveTaskCategoryId
} = globalThis.RizhiTaskCategories;
const emptyState = document.querySelector('#emptyState');
const taskWorkspace = document.querySelector('#taskWorkspace');
const taskList = document.querySelector('#taskList');
const taskListFooter = document.querySelector('#taskListFooter');
const taskDurationSummary = document.querySelector('#taskDurationSummary');
const statusBox = document.querySelector('#statusBox');
const taskReviewNavigator = document.querySelector('#taskReviewNavigator');
const taskReviewLabel = document.querySelector('#taskReviewLabel');
const taskReviewPreviousButton = document.querySelector('#taskReviewPreviousButton');
const taskReviewNextButton = document.querySelector('#taskReviewNextButton');
const exitTaskReviewButton = document.querySelector('#exitTaskReviewButton');
const backToCurrentTaskButton = document.querySelector('#backToCurrentTaskButton');
const contextualNowButtonLabel = document.querySelector('#contextualNowButtonLabel');
const createTaskToolbarButton = document.querySelector('#createTaskToolbarButton');
const templateMenuModal = document.querySelector('#templateMenuModal');
const createTaskWorkbenchCard = templateMenuModal && templateMenuModal.querySelector('.modal-card');
const closeTemplateMenuModalButton = document.querySelector('#closeTemplateMenuModalButton');
const reuseTemplateFromMenuButton = document.querySelector('#reuseTemplateFromMenuButton');
const createTaskDetailPanel = document.querySelector('#createTaskDetailPanel');
const autoPlanningEnabled = document.querySelector('#autoPlanningEnabled');
const autoPlanningGenerationTime = document.querySelector('#autoPlanningGenerationTime');
const autoPlanningWeekdayGrid = document.querySelector('#autoPlanningWeekdayGrid');
const autoPlanningRunSummary = document.querySelector('#autoPlanningRunSummary');
const autoPlanningStatus = document.querySelector('#autoPlanningStatus');
const saveAutoPlanningButton = document.querySelector('#saveAutoPlanningButton');
const saveTaskTemplateModal = document.querySelector('#saveTaskTemplateModal');
const closeSaveTaskTemplateModalButton = document.querySelector('#closeSaveTaskTemplateModalButton');
const cancelSaveTaskTemplateButton = document.querySelector('#cancelSaveTaskTemplateButton');
const saveTaskTemplateForm = document.querySelector('#saveTaskTemplateForm');
const taskTemplateName = document.querySelector('#taskTemplateName');
const newTemplateName = document.querySelector('#newTemplateName');
const templateSaveChoices = document.querySelector('#templateSaveChoices');
const saveDaySelection = document.querySelector('#saveDaySelection');
const taskTemplateSaveError = document.querySelector('#taskTemplateSaveError');
const templateLibrary = document.querySelector('#templateLibrary');
const taskTemplateList = document.querySelector('#taskTemplateList');
const taskTemplateEmpty = document.querySelector('#taskTemplateEmpty');
const createTaskTemplateButton = document.querySelector('#createTaskTemplateButton');
const taskDateFilter = document.querySelector('#taskDateFilter');
const dailyMoodSelect = document.querySelector('#dailyMoodSelect');
const dailyDeadlineNotice = document.querySelector('#dailyDeadlineNotice');
const goalManagerButton = document.querySelector('#goalManagerButton');
const goalDrawer = document.querySelector('#goalDrawer');
const goalForm = document.querySelector('#goalForm');
const goalDate = document.querySelector('#goalDate');
const goalDateField = document.querySelector('#goalDateField');
const goalTitle = document.querySelector('#goalTitle');
const goalEffortToggleButton = document.querySelector('#goalEffortToggleButton');
const goalEffortsPanel = document.querySelector('#goalEffortsPanel');
const goalEffortRows = document.querySelector('#goalEffortRows');
const addGoalEffortButton = document.querySelector('#addGoalEffortButton');
const goalList = document.querySelector('#goalList');
const goalArchivedToggleButton = document.querySelector('#goalArchivedToggleButton');
const taskTimePicker = document.querySelector('#taskTimePicker');
const taskTimePickerTitle = document.querySelector('#taskTimePickerTitle');
const taskTimePickerHour = document.querySelector('#taskTimePickerHour');
const taskTimePickerMinute = document.querySelector('#taskTimePickerMinute');
const journalDate = document.querySelector('#journalDate');
const journalTag = document.querySelector('#journalTag');
const journalTagPaletteButton = document.querySelector('#journalTagPaletteButton');
const journalTagPalette = document.querySelector('#journalTagPalette');
const journalContent = document.querySelector('#journalContent');
const saveJournalButton = document.querySelector('#saveJournalButton');
const openMediaUploadButton = document.querySelector('#openMediaUploadButton');
const journalSaveState = document.querySelector('#journalSaveState');
const journalFilterModeButtons = Array.from(document.querySelectorAll('[data-journal-filter-mode]'));
const journalSearchInput = document.querySelector('#journalSearchInput');
const journalTagFilter = document.querySelector('#journalTagFilter');
const journalTagFilterPaletteButton = document.querySelector('#journalTagFilterPaletteButton');
const journalTagFilterPalette = document.querySelector('#journalTagFilterPalette');
const journalTagFilterField = document.querySelector('#journalTagFilterField');
const journalViewDateField = document.querySelector('#journalViewDateField');
const journalViewDate = document.querySelector('#journalViewDate');
const journalList = document.querySelector('#journalList');
const recordsLayout = document.querySelector('.records-layout');
const journalEditorPanel = document.querySelector('#journalEditorPanel');
const recordsListPanel = document.querySelector('#recordsListPanel');
const showJournalListButton = document.querySelector('#showJournalListButton');
const backToJournalEditorButton = document.querySelector('#backToJournalEditorButton');
const storageRootPath = document.querySelector('#storageRootPath');
const dataFilePath = document.querySelector('#dataFilePath');
const settingsFilePath = document.querySelector('#settingsFilePath');
const mediaDirectoryPath = document.querySelector('#mediaDirectoryPath');
const modelDownloadPath = document.querySelector('#modelDownloadPath');
const changeStorageRootButton = document.querySelector('#changeStorageRootButton');
const openDataPathButton = document.querySelector('#openDataPathButton');
const openMediaDirectoryButton = document.querySelector('#openMediaDirectoryButton');
const openSettingsPathButton = document.querySelector('#openSettingsPathButton');
const openModelDirectoryButton = document.querySelector('#openModelDirectoryButton');
const exportMonthInput = document.querySelector('#exportMonthInput');
const exportMonthPdfButton = document.querySelector('#exportMonthPdfButton');
const settingsMenuButtons = document.querySelectorAll('.settings-menu-item[data-settings-panel]');
const settingsPanels = document.querySelectorAll('[data-settings-panel].panel');
const updateCurrentVersion = document.querySelector('#updateCurrentVersion');
const updateCheckStatus = document.querySelector('#updateCheckStatus');
const checkForUpdatesButton = document.querySelector('#checkForUpdatesButton');
const downloadUpdateButton = document.querySelector('#downloadUpdateButton');
const asrTestStartButton = document.querySelector('#asrTestStartButton');
const asrTestStopButton = document.querySelector('#asrTestStopButton');
const asrTestStatus = document.querySelector('#asrTestStatus');
const asrModelStatus = document.querySelector('#asrModelStatus');
const asrModelDownloadButton = document.querySelector('#asrModelDownloadButton');
const settingsAsrDownloadProgress = document.querySelector('#settingsAsrDownloadProgress');
const asrPartialResult = document.querySelector('#asrPartialResult');
const asrFinalResult = document.querySelector('#asrFinalResult');
const asrInputDeviceSelect = document.querySelector('#asrInputDeviceSelect');
const asrRefreshDevicesButton = document.querySelector('#asrRefreshDevicesButton');
const asrMicTestStartButton = document.querySelector('#asrMicTestStartButton');
const asrMicTestStopButton = document.querySelector('#asrMicTestStopButton');
const asrInputWaveform = document.querySelector('#asrInputWaveform');
const asrInputFeedback = document.querySelector('#asrInputFeedback');
const journalTagSettingsList = document.querySelector('#journalTagSettingsList');
const addJournalTagButton = document.querySelector('#addJournalTagButton');
const taskCategorySettingsList = document.querySelector('#taskCategorySettingsList');
const contextualNowShortcutValue = document.querySelector('#contextualNowShortcutValue');
const customizeContextualNowShortcutButton = document.querySelector('#customizeContextualNowShortcutButton');
const resetContextualNowShortcutButton = document.querySelector('#resetContextualNowShortcutButton');
const shortcutSettingsStatus = document.querySelector('#shortcutSettingsStatus');
const addTaskCategoryButton = document.querySelector('#addTaskCategoryButton');
const taskCategorySettingsStatus = document.querySelector('#taskCategorySettingsStatus');
const deleteMultipleDates = document.querySelector('#deleteMultipleDates');
const deleteStartDate = document.querySelector('#deleteStartDate');
const deleteStartDateLabel = document.querySelector('#deleteStartDateLabel');
const deleteEndDate = document.querySelector('#deleteEndDate');
const deleteEndDateField = document.querySelector('#deleteEndDateField');
const openDeletePeriodButton = document.querySelector('#openDeletePeriodButton');
const openResetButton = document.querySelector('#openResetButton');
const resetModal = document.querySelector('#resetModal');
const resetTitle = document.querySelector('#resetTitle');
const resetDescription = document.querySelector('#resetDescription');
const closeResetModalButton = document.querySelector('#closeResetModalButton');
const cancelResetButton = document.querySelector('#cancelResetButton');
const confirmResetButton = document.querySelector('#confirmResetButton');
const resetConfirmCheck = document.querySelector('#resetConfirmCheck');
const resetConfirmText = document.querySelector('#resetConfirmText');
const resetDeleteOptions = document.querySelector('#resetDeleteOptions');
const resetPathList = document.querySelector('#resetPathList');
const taskEditModal = document.querySelector('#taskEditModal');
const taskEditForm = document.querySelector('#taskEditForm');
const taskEditTitle = document.querySelector('#taskEditTitle');
const closeTaskEditModalButton = document.querySelector('#closeTaskEditModalButton');
const cancelTaskEditButton = document.querySelector('#cancelTaskEditButton');
const taskDetails = document.querySelector('#taskDetails');
const profileStatsStartDate = document.querySelector('#profileStatsStartDate');
const profileStatsPeriod = document.querySelector('#profileStatsPeriod');
const profileStatsReferencePicker = document.querySelector('#profileStatsReferencePicker');
const profileStatsReferenceLabel = document.querySelector('#profileStatsReferenceLabel');
const profileStatsDateControl = document.querySelector('#profileStatsDateControl');
const profileStatsMonth = document.querySelector('#profileStatsMonth');
const profileStatsQuarterControl = document.querySelector('#profileStatsQuarterControl');
const profileStatsQuarterYear = document.querySelector('#profileStatsQuarterYear');
const profileStatsQuarter = document.querySelector('#profileStatsQuarter');
const profileStatsYear = document.querySelector('#profileStatsYear');
const profileStatsSummary = document.querySelector('#profileStatsSummary');
const profileStatsRangeText = document.querySelector('#profileStatsRangeText');
const profileStatsPie = document.querySelector('#profileStatsPie');
const profileStatsDaily = document.querySelector('#profileStatsDaily');
const periodAssessmentButton = document.querySelector('#periodAssessmentButton');
const periodAssessmentHint = document.querySelector('#periodAssessmentHint');
const manualScheduleButton = document.querySelector('#manualScheduleButton');
const fileScheduleButton = document.querySelector('#fileScheduleButton');
const scheduleTableModal = document.querySelector('#scheduleTableModal');
const closeScheduleTableModalButton = document.querySelector('#closeScheduleTableModalButton');
const termStartDate = document.querySelector('#termStartDate');
const termEndDate = document.querySelector('#termEndDate');
const scheduleTableBody = document.querySelector('#scheduleTableBody');
const addScheduleRowButton = document.querySelector('#addScheduleRowButton');
const cancelScheduleTableButton = document.querySelector('#cancelScheduleTableButton');
const saveScheduleTableButton = document.querySelector('#saveScheduleTableButton');
const dailyPlanTableModal = document.querySelector('#dailyPlanTableModal');
const dailyPlanModalCard = dailyPlanTableModal && dailyPlanTableModal.querySelector('.daily-plan-modal-card');
const dailyPlanLaunchPanel = document.querySelector('#dailyPlanLaunchPanel');
const dailyPlanTableTitle = document.querySelector('#dailyPlanTableTitle');
const dailyPlanTableIntro = document.querySelector('#dailyPlanTableIntro');
const dailyPlanDateToolbar = document.querySelector('#dailyPlanDateToolbar');
const dailyPlanVoicePage = document.querySelector('#dailyPlanVoicePage');
const openDailyPlanVoicePageButton = document.querySelector('#openDailyPlanVoicePageButton');
const dailyPlanImportTemplateButton = document.querySelector('#dailyPlanImportTemplateButton');
const dailyPlanImportButton = document.querySelector('#dailyPlanImportButton');
const dailyPlanImportNotice = document.querySelector('#dailyPlanImportNotice');
const backDailyPlanVoicePageButton = document.querySelector('#backDailyPlanVoicePageButton');
const closeDailyPlanVoicePageButton = document.querySelector('#closeDailyPlanVoicePageButton');
const dailyPlanScopeControl = document.querySelector('#dailyPlanScopeControl');
const dailyPlanSpecificDateButton = document.querySelector('#dailyPlanSpecificDateButton');
const dailyPlanWeekdayButton = document.querySelector('#dailyPlanWeekdayButton');
const dailyPlanSingleDateRow = document.querySelector('#dailyPlanSingleDateRow');
const dailyPlanWeekdayPanel = document.querySelector('#dailyPlanWeekdayPanel');
const dailyPlanWeekdayOptions = document.querySelector('#dailyPlanWeekdayOptions');
const dailyPlanWeekdayButtons = Array.from(document.querySelectorAll('.daily-plan-weekday-option'));
const dailyPlanWeekPeriodField = document.querySelector('#dailyPlanWeekPeriodField');
const dailyPlanWeekPeriod = document.querySelector('#dailyPlanWeekPeriod');
const dailyPlanRangeRow = document.querySelector('#dailyPlanRangeRow');
const dailyPlanDate = document.querySelector('#dailyPlanDate');
const dailyPlanStartDate = document.querySelector('#dailyPlanStartDate');
const dailyPlanEndDate = document.querySelector('#dailyPlanEndDate');
const dailyPlanTableBody = document.querySelector('#dailyPlanTableBody');
const addDailyPlanRowButton = document.querySelector('#addDailyPlanRowButton');
const cancelDailyPlanTableButton = document.querySelector('#cancelDailyPlanTableButton');
const dailyPlanValidationMessage = document.querySelector('#dailyPlanValidationMessage');
const saveDailyPlanTableButton = document.querySelector('#saveDailyPlanTableButton');
const dailyPlanVoiceStartButton = document.querySelector('#dailyPlanVoiceStartButton');
const dailyPlanVoiceCancelButton = document.querySelector('#dailyPlanVoiceCancelButton');
const dailyPlanVoiceConfirmButton = document.querySelector('#dailyPlanVoiceConfirmButton');
const dailyPlanVoiceStatus = document.querySelector('#dailyPlanVoiceStatus');
const dailyPlanVoiceTimer = document.querySelector('#dailyPlanVoiceTimer');
const dailyPlanVoiceText = document.querySelector('#dailyPlanVoiceText');
const dailyPlanVoiceApplyButton = document.querySelector('#dailyPlanVoiceApplyButton');
const journalViewModal = document.querySelector('#journalViewModal');
const journalViewTitle = document.querySelector('#journalViewTitle');
const journalViewContent = document.querySelector('#journalViewContent');
const closeJournalViewModalButton = document.querySelector('#closeJournalViewModalButton');
const closeJournalViewButton = document.querySelector('#closeJournalViewButton');
const mediaUploadModal = document.querySelector('#mediaUploadModal');
const mediaUploadQr = document.querySelector('#mediaUploadQr');
const mediaUploadHint = document.querySelector('#mediaUploadHint');
const mediaNetworkDebug = document.querySelector('#mediaNetworkDebug');
const mediaUploadStatus = document.querySelector('#mediaUploadStatus');
const mediaUploadPreviewList = document.querySelector('#mediaUploadPreviewList');
const closeMediaUploadModalButton = document.querySelector('#closeMediaUploadModalButton');
const cancelMediaUploadButton = document.querySelector('#cancelMediaUploadButton');
const confirmMediaUploadButton = document.querySelector('#confirmMediaUploadButton');
const mediaViewModal = document.querySelector('#mediaViewModal');
const mediaViewTitle = document.querySelector('#mediaViewTitle');
const mediaViewContent = document.querySelector('#mediaViewContent');
const closeMediaViewModalButton = document.querySelector('#closeMediaViewModalButton');
const journalUnsavedModal = document.querySelector('#journalUnsavedModal');
const closeJournalUnsavedModalButton = document.querySelector('#closeJournalUnsavedModalButton');
const discardJournalChangesButton = document.querySelector('#discardJournalChangesButton');
const cancelJournalNavigationButton = document.querySelector('#cancelJournalNavigationButton');
const saveJournalBeforeLeaveButton = document.querySelector('#saveJournalBeforeLeaveButton');
const versionBadge = document.querySelector('#versionBadge');

let tasks = [];
let journals = [];
let profile = {};
let storagePaths = {
  storageRoot: '',
  dataFilePath: '',
  settingsFilePath: '',
  legacyStorageKeys: ['whbr.tasks', 'whbr.journals']
};
let asrModelDownloadDirectory = '';
let draggedTaskId = '';
let deleteMode = 'all';
let selectedTaskTemplateId = '';
let editingTaskTemplateId = '';
let pendingTaskCategoryDeleteId = '';
let taskCategoryReorderInProgress = false;
const taskCategoryColorSaveTimers = new Map();
let activeMediaAnnotationEditor = null;
let activeMediaAnnotationCommit = null;
let activeMediaAnnotationDirty = false;
let journalMediaManageIdentity = '';
let highlightedTaskId = '';
let taskReviewStatus = '';
let taskReviewTaskIds = [];
let taskReviewIndex = -1;
let currentEffectiveNow = new Date();
let activeTaskTimePicker = null;
let previousFloatingTaskStateKey = '';
let floatingTaskStateInitialized = false;
let statusTimer = null;
let appliedJournalTagFilters = [];
let appliedJournalSearch = '';
let journalFilterMode = 'all';
let recordsView = 'editor';
let taskHistoryOperationInProgress = false;
let committedProfileStatsStartDate = '';
let pendingJournalUnsavedResolver = null;
let journalDateChangePending = false;
let journalSaving = false;
let activeMediaUploadSession = null;
let pendingMediaItems = [];
const mediaUrlCache = new Map();
let asrTestCapture = null;
let asrTestCaptureUnsubscribe = null;
let asrTestRecording = false;
let asrModelDownloadInFlight = false;
let latestAsrModelStatus = null;
let latestUpdateStatus = { status: 'idle', version: '', progress: null, error: '' };
let autoPlanningInFlight = false;
let autoPlanningTimer = null;
let microphoneTestCapture = null;
let microphoneTestUnsubscribe = null;
let microphoneTestRecording = false;
let microphoneSilenceTimer = null;
let lastMicrophoneSoundAt = 0;
let journalLastCursorPosition = null;
let showArchivedGoals = false;
let shortcutCaptureActive = false;

const DEFAULT_SHORTCUTS = Object.freeze({
  contextualNow: 'Ctrl+Alt+C'
});
const RESERVED_SHORTCUTS = new Set([
  'Ctrl+S',
  'Ctrl+Z',
  'Ctrl+Y',
  'Ctrl+Shift+Z',
  'Ctrl+C',
  'Ctrl+V',
  'Ctrl+X',
  'Ctrl+A',
  'Ctrl+R',
  'Ctrl+W',
  'Ctrl+Shift+I'
]);
let dailyPlanVoiceCapture = null;
let dailyPlanVoiceCaptureUnsubscribe = null;
let dailyPlanVoiceRecording = false;
let dailyPlanVoiceCanceled = false;
let dailyPlanVoiceFinalReceived = false;
let dailyPlanVoiceProcessing = false;
let dailyPlanVoiceWarningActive = false;
let dailyPlanVoiceWarningTimer = null;
let dailyPlanVoiceMaximumTimer = null;
let dailyPlanVoiceTimerInterval = null;
let dailyPlanVoiceRecordingStartedAt = 0;
let dailyPlanVoiceConversionStartedAt = 0;
let dailyPlanVoiceCapturedSeconds = 0;
let dailyPlanVoiceDecodedSeconds = 0;
let dailyPlanVoiceDecodeRealtimeFactor = 0;
let dailyPlanVoiceParsedCandidates = [];
let dailyPlanVoiceParsedText = '';
let dailyPlanPurpose = 'tasks';
let dailyPlanRangeMode = 'date';
let dailyPlanCustomRangeInitialized = false;
let pendingTaskTemplateItems = null;
let embeddedCreateTaskCard = null;
let dailyPlanEmbedded = false;
const createTaskCardParents = new Map();
const activePlanningDates = new Set();
const dateInputControllers = new WeakMap();
const taskUndoStack = [];
const taskRedoStack = [];
const planningUi = createTaskWorkspaceUi({
  getTasks: () => tasks,
  selectDate: (date) => {
    setDateInputValue(taskDateFilter, date);
    renderTasks({ scrollToCurrent: true, forceScroll: true });
  },
  onQuickPlan: previewQuickPlan,
  onMove: (shifts) => applyScheduleChange(shifts, 'move'),
  onOrderChange: renderTasks
});
let quickPlanOpen = false;
let floatingCandidates = null;
let lastViewMinute = -1;
const TASK_HISTORY_LIMIT = 50;
const MISSED_REMINDER_BACKLOG_LIMIT_MINUTES = 2;
navItems.forEach((item) => {
  item.addEventListener('click', async () => {
    const targetPage = item.dataset.page;
    if (!(await confirmLeaveRecordsPageIfNeeded(targetPage))) return;
    if (targetPage === 'tasks') {
      goToCurrentTask();
      return;
    }
    showPage(targetPage);
  });
});

settingsMenuButtons.forEach((button) => {
  button.addEventListener('click', () => showSettingsPanel(button.dataset.settingsPanel));
});
if (saveAutoPlanningButton) saveAutoPlanningButton.addEventListener('click', () => void saveAutoPlanningSettings());

if (goalForm) goalForm.addEventListener('submit', (event) => void addGoal(event));
if (goalDate) goalDate.addEventListener('change', syncGoalDateField);
if (goalDateField) {
  goalDateField.addEventListener('click', openGoalDatePicker);
  goalDateField.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openGoalDatePicker();
  });
}
if (goalEffortToggleButton) goalEffortToggleButton.addEventListener('click', toggleGoalEffortPanel);
if (addGoalEffortButton) addGoalEffortButton.addEventListener('click', () => appendGoalEffortRow(goalEffortRows));
if (goalArchivedToggleButton) goalArchivedToggleButton.addEventListener('click', () => {
  showArchivedGoals = !showArchivedGoals;
  renderGoalList();
});
if (goalManagerButton) goalManagerButton.addEventListener('click', toggleGoalDrawer);

if (asrTestStartButton) asrTestStartButton.addEventListener('click', startRecording);
if (asrTestStopButton) asrTestStopButton.addEventListener('click', stopRecording);
if (asrModelDownloadButton) asrModelDownloadButton.addEventListener('click', downloadAsrModelFromSettings);
if (checkForUpdatesButton) checkForUpdatesButton.addEventListener('click', () => void checkForApplicationUpdates());
if (downloadUpdateButton) downloadUpdateButton.addEventListener('click', () => void downloadApplicationUpdate());
if (asrRefreshDevicesButton) asrRefreshDevicesButton.addEventListener('click', refreshAudioInputDevices);
if (asrMicTestStartButton) asrMicTestStartButton.addEventListener('click', startMicrophoneTest);
if (asrMicTestStopButton) asrMicTestStopButton.addEventListener('click', stopMicrophoneTest);
JournalVoice.bind();
if (journalContent) {
  ['focus', 'click', 'keyup', 'select', 'input'].forEach((eventName) => {
    journalContent.addEventListener(eventName, rememberJournalCursorPosition);
  });
  journalContent.addEventListener('input', updateJournalDirtyState);
}
subscribeToAsrTestEvents();
subscribeToUpdateEvents();

document.querySelectorAll('[data-date-step-for]').forEach((button) => {
  button.addEventListener('mousedown', (event) => event.preventDefault());
  button.addEventListener('click', handleDateStepButton);
});
if (customizeContextualNowShortcutButton) {
  customizeContextualNowShortcutButton.addEventListener('click', beginContextualNowShortcutCapture);
}
if (resetContextualNowShortcutButton) {
  resetContextualNowShortcutButton.addEventListener('click', () => void resetContextualNowShortcut());
}
if (closeJournalUnsavedModalButton) closeJournalUnsavedModalButton.addEventListener('click', () => resolveJournalUnsavedChoice('cancel'));
if (discardJournalChangesButton) discardJournalChangesButton.addEventListener('click', () => resolveJournalUnsavedChoice('discard'));
if (cancelJournalNavigationButton) cancelJournalNavigationButton.addEventListener('click', () => resolveJournalUnsavedChoice('cancel'));
if (saveJournalBeforeLeaveButton) saveJournalBeforeLeaveButton.addEventListener('click', () => resolveJournalUnsavedChoice('save'));
if (journalUnsavedModal) {
  journalUnsavedModal.addEventListener('cancel', (event) => {
    event.preventDefault();
    resolveJournalUnsavedChoice('cancel');
  });
  journalUnsavedModal.addEventListener('click', (event) => {
    if (event.target === journalUnsavedModal) resolveJournalUnsavedChoice('cancel');
  });
}
window.addEventListener('resize', () => {
  positionTaskTimePicker();
});
document.addEventListener('click', closeTagPalettesOnOutsideClick);
document.addEventListener('click', (event) => {
  if (goalDrawer && !goalDrawer.classList.contains('hidden') && !event.target.closest('.goal-menu, #goalManagerButton, #choiceDialog')) {
    closeGoalDrawer();
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!activeTaskTimePicker) return;
  if (taskTimePicker.contains(event.target) || event.target.closest('.task-time-button')) return;
  void confirmTaskTimePicker();
});
document.addEventListener('keydown', handleShortcutCapture, true);
document.addEventListener('keydown', handleConfiguredShortcut, true);
document.addEventListener('keydown', handleTaskHistoryShortcut);
taskList.addEventListener('scroll', positionTaskTimePicker);
if (createTaskDetailPanel) createTaskDetailPanel.addEventListener('scroll', positionTaskTimePicker);
[taskTimePickerHour, taskTimePickerMinute].forEach((input) => {
  const max = input === taskTimePickerHour ? 23 : 59;
  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', () => sanitizeTaskTimePickerUnit(input, max));
  input.addEventListener('blur', () => normalizeTaskTimePickerUnit(input, max));
  input.addEventListener('keydown', handleTaskTimePickerKeydown);
  input.addEventListener('wheel', handleTaskTimePickerWheel, { passive: false });
});
if (window.whbr.onHistoryUndo) window.whbr.onHistoryUndo(handleTaskHistoryUndo);
if (window.whbr.onHistoryRedo) window.whbr.onHistoryRedo(handleTaskHistoryRedo);

backToCurrentTaskButton.addEventListener('click', () => void goToContextualNow());
createTaskToolbarButton.addEventListener('click', () => openTemplateMenuModal('compose'));
reuseTemplateFromMenuButton.addEventListener('click', () => openTemplateMenuModal('templates'));
window.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || document.querySelector('dialog[open]')) return;
  if (event.key === 'Escape' && activeTaskTimePicker) {
    closeTaskTimePicker();
    return;
  }
  if (event.key === 'Escape' && (!journalTagPalette.classList.contains('hidden') || !journalTagFilterPalette.classList.contains('hidden'))) {
    const trigger = journalTagPalette.classList.contains('hidden') ? journalTagFilterPaletteButton : journalTagPaletteButton;
    closeAllTagPalettes();
    trigger.focus();
    return;
  }
  if (isSaveShortcut(event) && activeMediaAnnotationCommit && mediaViewModal && !mediaViewModal.classList.contains('hidden')) {
    event.preventDefault();
    void activeMediaAnnotationCommit();
    return;
  }
  if (isSaveShortcut(event) && canSaveJournalWithShortcut()) {
    event.preventDefault();
    saveSelectedJournal();
    return;
  }

  if (event.key === 'Escape' && !resetModal.classList.contains('hidden')) {
    closeResetModal();
  }
  if (event.key === 'Escape' && goalDrawer && !goalDrawer.classList.contains('hidden')) {
    closeGoalDrawer();
  }
  if (event.key === 'Escape' && saveTaskTemplateModal && !saveTaskTemplateModal.classList.contains('hidden')) {
    closeSaveTaskTemplateModal();
    return;
  }
  if (event.key === 'Escape' && templateMenuModal && !templateMenuModal.classList.contains('hidden')) {
    closeTemplateMenuModal();
    return;
  }
  if (event.key === 'Escape' && !scheduleTableModal.classList.contains('hidden')) {
    closeScheduleTableModal();
  }
  if (event.key === 'Escape' && !dailyPlanTableModal.classList.contains('hidden')) {
    closeDailyPlanTableModal();
  }
  if (event.key === 'Escape' && mediaViewModal && !mediaViewModal.classList.contains('hidden')) {
    void closeMediaViewModal();
    return;
  }
  if (event.key === 'Escape' && !journalViewModal.classList.contains('hidden')) {
    closeJournalViewModal();
  }
  if (event.key === 'Escape' && mediaUploadModal && !mediaUploadModal.classList.contains('hidden')) {
    void closeMediaUploadModal();
  }
});

function isSaveShortcut(event) {
  return !event.repeat && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's';
}

function canSaveJournalWithShortcut() {
  if (!pages.records.classList.contains('active')) return false;
  if (recordsView !== 'editor') return false;
  return [
    resetModal,
    taskEditModal,
    templateMenuModal,
    saveTaskTemplateModal,
    scheduleTableModal,
    dailyPlanTableModal,
    journalViewModal,
    mediaUploadModal,
    mediaViewModal,
    journalUnsavedModal
  ].every((modal) => modal.classList.contains('hidden'));
}

registerDateInput(taskDateFilter, { onCommit: () => { DailyHome.dismissPopovers(); renderTasks(); } });
registerDateInput(profileStatsStartDate, {
  onCommit: (date) => {
    setProfileStatsReferenceDate(date);
  }
});
if (profileStatsPeriod) profileStatsPeriod.addEventListener('change', handleProfileStatsPeriodChange);
if (taskReviewPreviousButton) taskReviewPreviousButton.addEventListener('click', () => moveTaskStatusReview(-1));
if (taskReviewNextButton) taskReviewNextButton.addEventListener('click', () => moveTaskStatusReview(1));
if (exitTaskReviewButton) exitTaskReviewButton.addEventListener('click', () => exitTaskStatusReview({ returnToProfile: true }));
if (profileStatsMonth) profileStatsMonth.addEventListener('change', commitProfileStatsMonthReference);
if (profileStatsQuarterYear) {
  profileStatsQuarterYear.addEventListener('change', commitProfileStatsQuarterReference);
  profileStatsQuarterYear.addEventListener('keydown', blurOnEnter);
}
if (profileStatsQuarter) profileStatsQuarter.addEventListener('change', commitProfileStatsQuarterReference);
if (profileStatsYear) {
  profileStatsYear.addEventListener('change', commitProfileStatsYearReference);
  profileStatsYear.addEventListener('keydown', blurOnEnter);
}
registerDateInput(journalDate, { onCommit: (next, previous) => {
  DailyHome.dismissPopovers();
  return handleJournalDateCommit(next, previous);
} });
if (journalTag) journalTag.addEventListener('change', () => {
  renderTagPicker(journalTag, journalTagPaletteButton, journalTagPalette);
  updateJournalDirtyState();
});
if (journalTagFilter) {
  journalTagFilter.addEventListener('change', () => {
    renderTagPicker(journalTagFilter, journalTagFilterPaletteButton, journalTagFilterPalette);
    if (journalFilterMode === 'tag') {
      appliedJournalTagFilters = selectedJournalTagIds(journalTagFilter);
      renderJournalListPreservingScroll();
    }
  });
}
if (journalTagPaletteButton) journalTagPaletteButton.addEventListener('click', () => toggleTagPalette(journalTagPalette));
if (journalTagFilterPaletteButton) journalTagFilterPaletteButton.addEventListener('click', () => toggleTagPalette(journalTagFilterPalette));
journalFilterModeButtons.forEach((button) => {
  button.addEventListener('click', () => setJournalFilterMode(button.dataset.journalFilterMode));
});
if (journalSearchInput) {
  journalSearchInput.addEventListener('blur', commitJournalSearch);
  journalSearchInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    journalSearchInput.blur();
  });
}
if (showJournalListButton) showJournalListButton.addEventListener('click', () => showRecordsView('list'));
if (backToJournalEditorButton) backToJournalEditorButton.addEventListener('click', () => showRecordsView('editor'));
openMediaUploadButton.addEventListener('click', async () => {
  const confirmed = await DailyHome.ask('从手机添加照片和视频', '可用多台手机扫码。局域网传输未加密，请只在可信网络使用。电脑确认后才会加入日记。', '开启手机上传');
  if (confirmed) await openMediaUploadModal();
});
saveJournalButton.addEventListener('click', saveSelectedJournal);
registerDateInput(journalViewDate, {
  onCommit: () => {
    if (journalFilterMode === 'date') renderJournalListPreservingScroll();
  }
});
registerDateInput(deleteStartDate);
registerDateInput(deleteEndDate);
registerDateInput(termStartDate);
registerDateInput(termEndDate);
registerDateInput(dailyPlanDate);
registerDateInput(dailyPlanStartDate, { onCommit: constrainDailyPlanEndDate });
registerDateInput(dailyPlanEndDate);
if (changeStorageRootButton) changeStorageRootButton.addEventListener('click', chooseStorageRoot);
if (openDataPathButton) openDataPathButton.addEventListener('click', openDataPath);
if (openMediaDirectoryButton) openMediaDirectoryButton.addEventListener('click', openMediaDirectory);
if (openSettingsPathButton) openSettingsPathButton.addEventListener('click', openDataPath);
if (openModelDirectoryButton) openModelDirectoryButton.addEventListener('click', openModelDirectory);
if (exportMonthPdfButton) exportMonthPdfButton.addEventListener('click', () => void exportMonthPdf());
if (addJournalTagButton) addJournalTagButton.addEventListener('click', addJournalTag);
if (addTaskCategoryButton) addTaskCategoryButton.addEventListener('click', addTaskCategory);
openDeletePeriodButton.addEventListener('click', openDeletePeriodModal);
if (deleteMultipleDates) deleteMultipleDates.addEventListener('change', updateDeletePeriodFields);
openResetButton.addEventListener('click', openResetModal);
closeResetModalButton.addEventListener('click', closeResetModal);
cancelResetButton.addEventListener('click', closeResetModal);
resetConfirmCheck.addEventListener('change', () => {
  updateResetConfirmButton();
});
if (resetDeleteOptions) {
  resetDeleteOptions.addEventListener('change', () => {
    renderResetPaths();
    updateResetConfirmButton();
  });
}
confirmResetButton.addEventListener('click', confirmReset);
resetModal.addEventListener('click', (event) => {
  if (event.target === resetModal) closeResetModal();
});
if (closeSaveTaskTemplateModalButton) closeSaveTaskTemplateModalButton.addEventListener('click', closeSaveTaskTemplateModal);
if (cancelSaveTaskTemplateButton) cancelSaveTaskTemplateButton.addEventListener('click', closeSaveTaskTemplateModal);
if (saveTaskTemplateForm) saveTaskTemplateForm.addEventListener('submit', saveCurrentDayAsTemplate);
if (taskTemplateName) taskTemplateName.addEventListener('input', clearTaskTemplateSaveError);
if (saveTaskTemplateModal) {
  saveTaskTemplateModal.addEventListener('click', (event) => {
    if (event.target === saveTaskTemplateModal) closeSaveTaskTemplateModal();
  });
}
if (closeTemplateMenuModalButton) closeTemplateMenuModalButton.addEventListener('click', closeTemplateMenuModal);
saveDaySelection.addEventListener('click', () => openSaveTaskTemplateModal());
if (templateMenuModal) {
  templateMenuModal.addEventListener('click', (event) => {
    if (event.target === templateMenuModal) closeTemplateMenuModal();
  });
}
createTaskTemplateButton.addEventListener('click', () => {
  openDailyPlanTableModal({ purpose: 'template', embedded: true, view: 'templates' });
});
if (manualScheduleButton) manualScheduleButton.addEventListener('click', () => openScheduleTableModal());
if (fileScheduleButton) fileScheduleButton.addEventListener('click', importScheduleFile);
closeScheduleTableModalButton.addEventListener('click', closeScheduleTableModal);
cancelScheduleTableButton.addEventListener('click', closeScheduleTableModal);
addScheduleRowButton.addEventListener('click', () => addScheduleTableRow());
saveScheduleTableButton.addEventListener('click', saveScheduleTable);
scheduleTableModal.addEventListener('click', (event) => {
  if (event.target === scheduleTableModal) closeScheduleTableModal();
});
if (closeDailyPlanVoicePageButton) closeDailyPlanVoicePageButton.addEventListener('click', closeDailyPlanTableModal);
if (openDailyPlanVoicePageButton) openDailyPlanVoicePageButton.addEventListener('click', openDailyPlanVoicePage);
if (dailyPlanImportTemplateButton) {
  dailyPlanImportTemplateButton.addEventListener('click', openBatchTemplatePicker);
}
if (dailyPlanImportButton) {
  dailyPlanImportButton.addEventListener('click', () => void importDailyPlanFile());
}
if (backDailyPlanVoicePageButton) backDailyPlanVoicePageButton.addEventListener('click', closeDailyPlanVoicePage);
cancelDailyPlanTableButton.addEventListener('click', closeDailyPlanTableModal);
addDailyPlanRowButton.addEventListener('click', () => {
  addDailyPlanRow();
  focusDailyPlanGridCell(dailyPlanTableBody.querySelectorAll('tr').length - 1, 0);
});
saveDailyPlanTableButton.addEventListener('click', saveDailyPlanTable);
if (dailyPlanVoiceStartButton) dailyPlanVoiceStartButton.addEventListener('click', toggleDailyPlanVoiceInput);
if (dailyPlanVoiceCancelButton) dailyPlanVoiceCancelButton.addEventListener('click', cancelDailyPlanVoiceInput);
if (dailyPlanVoiceConfirmButton) dailyPlanVoiceConfirmButton.addEventListener('click', confirmDailyPlanVoiceText);
if (dailyPlanVoiceApplyButton) dailyPlanVoiceApplyButton.addEventListener('click', applyDailyPlanVoiceTasks);
if (dailyPlanVoiceText) dailyPlanVoiceText.addEventListener('input', invalidateDailyPlanVoiceParse);
if (dailyPlanSpecificDateButton) dailyPlanSpecificDateButton.addEventListener('click', () => setDailyPlanRangeMode('date'));
if (dailyPlanWeekdayButton) dailyPlanWeekdayButton.addEventListener('click', () => setDailyPlanRangeMode('weekday'));
dailyPlanWeekdayButtons.forEach((button) => button.addEventListener('click', () => toggleDailyPlanWeekday(button)));
if (dailyPlanWeekPeriod) dailyPlanWeekPeriod.addEventListener('change', handleDailyPlanWeekPeriodChange);
if (dailyPlanStartDate) dailyPlanStartDate.addEventListener('change', constrainDailyPlanEndDate);
if (dailyPlanEndDate) dailyPlanEndDate.addEventListener('change', constrainDailyPlanEndDate);
dailyPlanTableModal.addEventListener('click', (event) => {
  if (event.target === dailyPlanTableModal) closeDailyPlanTableModal();
});
closeJournalViewModalButton.addEventListener('click', closeJournalViewModal);
closeJournalViewButton.addEventListener('click', closeJournalViewModal);
journalViewModal.addEventListener('click', (event) => {
  if (event.target === journalViewModal) closeJournalViewModal();
});
if (closeMediaUploadModalButton) closeMediaUploadModalButton.addEventListener('click', () => void closeMediaUploadModal());
if (cancelMediaUploadButton) cancelMediaUploadButton.addEventListener('click', () => void closeMediaUploadModal());
if (confirmMediaUploadButton) confirmMediaUploadButton.addEventListener('click', () => void confirmMediaUpload());
if (mediaUploadModal) mediaUploadModal.addEventListener('click', (event) => {
  if (event.target === mediaUploadModal) void closeMediaUploadModal();
});
if (closeMediaViewModalButton) closeMediaViewModalButton.addEventListener('click', closeMediaViewModal);
if (mediaViewModal) mediaViewModal.addEventListener('click', (event) => {
  if (event.target === mediaViewModal) closeMediaViewModal();
});
if (mediaViewContent) mediaViewContent.addEventListener('pointerdown', (event) => {
  if (activeMediaAnnotationEditor && event.target !== activeMediaAnnotationEditor) activeMediaAnnotationEditor.blur();
});
if (window.whbr && window.whbr.media) {
  window.whbr.media.onUploaded(handleMobileMediaUploaded);
  window.whbr.media.onNetworkEvent(handleMediaNetworkEvent);
  window.whbr.media.onSessionExpired(handleMediaUploadExpired);
}
function getSelectedAudioInputDeviceId() {
  return asrInputDeviceSelect ? asrInputDeviceSelect.value : '';
}

async function refreshAudioInputDevices() {
  if (!asrInputDeviceSelect || !window.RizhiAsrAudioCapture) return;
  const previousDeviceId = asrInputDeviceSelect.value;
  asrRefreshDevicesButton.disabled = true;
  try {
    const devices = await window.RizhiAsrAudioCapture.getAudioInputDevices();
    asrInputDeviceSelect.replaceChildren();
    if (!devices.length) {
      const option = new Option('未发现可用麦克风', '');
      asrInputDeviceSelect.add(option);
      asrInputDeviceSelect.disabled = true;
      return;
    }

    devices.forEach((device, index) => {
      const label = device.label || `语音输入设备 ${index + 1}（授权后显示名称）`;
      asrInputDeviceSelect.add(new Option(label, device.deviceId));
    });
    asrInputDeviceSelect.disabled = false;
    const matchingDevice = devices.some((device) => device.deviceId === previousDeviceId);
    asrInputDeviceSelect.value = matchingDevice ? previousDeviceId : devices[0].deviceId;
  } catch (error) {
    asrInputDeviceSelect.replaceChildren(new Option('无法读取语音输入设备', ''));
    asrInputDeviceSelect.disabled = true;
    setInputFeedback(`无法读取设备：${error.message || String(error)}`, 'warning');
  } finally {
    asrRefreshDevicesButton.disabled = microphoneTestRecording || asrTestRecording;
  }
}

async function startMicrophoneTest() {
  if (microphoneTestRecording) return;
  if (JournalVoice.busy() || dailyPlanVoiceRecording) {
    setInputFeedback('请先停止正在进行的语音输入，再开始麦克风测试。', 'warning');
    return;
  }
  if (asrTestRecording) {
    setInputFeedback('请先停止语音识别录音，再开始麦克风测试。', 'warning');
    return;
  }

  setMicrophoneTestControls(true);
  clearInputWaveform();
  setInputFeedback('正在请求麦克风权限…');
  try {
    await ensureMicrophoneTestCapture();
    const captureResult = await microphoneTestCapture.start();
    microphoneTestRecording = true;
    lastMicrophoneSoundAt = Date.now();
    setMicrophoneTestControls(true);
    setInputFeedback(`正在测试：输入 ${captureResult.inputSampleRate} Hz，波形已重采样至 ${captureResult.sampleRate} Hz。`, 'warning');
    startMicrophoneSilenceWatch();
    await refreshAudioInputDevices();
    setMicrophoneTestControls(true);
  } catch (error) {
    microphoneTestRecording = false;
    setMicrophoneTestControls(false);
    setInputFeedback(describeMicrophoneError(error), 'warning');
  }
}

async function stopMicrophoneTest() {
  if (!microphoneTestRecording) return;
  setMicrophoneTestControls(true, true);
  try {
    await microphoneTestCapture.stop();
    setInputFeedback('麦克风测试已停止。未保存或发送任何音频。');
  } catch (error) {
    setInputFeedback(describeMicrophoneError(error), 'warning');
  } finally {
    microphoneTestRecording = false;
    stopMicrophoneSilenceWatch();
    setMicrophoneTestControls(false);
  }
}

async function ensureMicrophoneTestCapture() {
  if (!window.RizhiAsrAudioCapture || !window.RizhiAsrAudioCapture.AudioCapture) {
    throw new Error('未能加载 AudioWorklet 麦克风采集模块。');
  }
  const deviceId = getSelectedAudioInputDeviceId();
  if (!microphoneTestCapture) {
    // This test does not invoke ASR, so it uses a neutral browser-audio target
    // rather than duplicating the model sample-rate configuration in renderer.
    microphoneTestCapture = new window.RizhiAsrAudioCapture.AudioCapture({
      sampleRate: MICROPHONE_TEST_SAMPLE_RATE,
      deviceId
    });
    microphoneTestUnsubscribe = microphoneTestCapture.onAudioFrame((frame) => {
      if (frame.error) {
        setInputFeedback(describeMicrophoneError(frame.error), 'warning');
        return;
      }
      drawInputWaveform(frame.samples);
      const level = calculateRms(frame.samples);
      if (level >= 0.012) {
        lastMicrophoneSoundAt = Date.now();
        setInputFeedback('麦克风工作正常，正在接收声音。', 'active');
      }
    });
  } else {
    microphoneTestCapture.setDeviceId(deviceId);
  }
  await microphoneTestCapture.initialize();
}

function calculateRms(samples) {
  if (!samples || !samples.length) return 0;
  let total = 0;
  for (let index = 0; index < samples.length; index += 1) total += samples[index] * samples[index];
  return Math.sqrt(total / samples.length);
}

function drawInputWaveform(samples) {
  if (!asrInputWaveform) return;
  const rect = asrInputWaveform.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  if (asrInputWaveform.width !== width || asrInputWaveform.height !== height) {
    asrInputWaveform.width = width;
    asrInputWaveform.height = height;
  }

  const context = asrInputWaveform.getContext('2d');
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#dbe2e8';
  context.lineWidth = ratio;
  context.beginPath();
  context.moveTo(0, height / 2);
  context.lineTo(width, height / 2);
  context.stroke();

  context.strokeStyle = '#21865e';
  context.lineWidth = Math.max(1, ratio * 1.5);
  context.beginPath();
  const step = Math.max(1, Math.ceil(samples.length / width));
  for (let x = 0, sampleIndex = 0; x < width; x += 1, sampleIndex += step) {
    const sample = samples[Math.min(sampleIndex, samples.length - 1)] || 0;
    const y = height / 2 - sample * height * 0.42;
    if (x === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
}

function clearInputWaveform() {
  if (!asrInputWaveform) return;
  const context = asrInputWaveform.getContext('2d');
  if (!context) return;
  const rect = asrInputWaveform.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  asrInputWaveform.width = Math.max(1, Math.round(rect.width * ratio));
  asrInputWaveform.height = Math.max(1, Math.round(rect.height * ratio));
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, asrInputWaveform.width, asrInputWaveform.height);
  context.strokeStyle = '#dbe2e8';
  context.beginPath();
  context.moveTo(0, asrInputWaveform.height / 2);
  context.lineTo(asrInputWaveform.width, asrInputWaveform.height / 2);
  context.stroke();
}

function startMicrophoneSilenceWatch() {
  stopMicrophoneSilenceWatch();
  microphoneSilenceTimer = window.setInterval(() => {
    if ((microphoneTestRecording || asrTestRecording) && Date.now() - lastMicrophoneSoundAt >= 1200) {
      setInputFeedback('未接收到声音', 'warning');
    }
  }, 350);
}

function stopMicrophoneSilenceWatch() {
  if (microphoneSilenceTimer) window.clearInterval(microphoneSilenceTimer);
  microphoneSilenceTimer = null;
}

function scheduleVoiceDurationTimers(maxDurationSeconds, handlers) {
  const maxSeconds = Math.max(1, Number(maxDurationSeconds) || 90);
  const warningDelayMs = Math.max(0, (maxSeconds - 10) * 1000);
  const warningTimer = window.setTimeout(() => {
    if (!handlers || typeof handlers.isRecording !== 'function' || !handlers.isRecording()) return;
    if (typeof handlers.onWarning === 'function') handlers.onWarning();
  }, warningDelayMs);
  const maximumTimer = window.setTimeout(() => {
    if (!handlers || typeof handlers.isRecording !== 'function' || !handlers.isRecording()) return;
    if (typeof handlers.onMaximum === 'function') handlers.onMaximum();
  }, maxSeconds * 1000);
  return { warningTimer, maximumTimer };
}

function formatVoiceDuration(totalSeconds) {
  const seconds = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function playJournalVoiceWarningTone(audioCapture) {
  const audioContext = audioCapture && audioCapture.audioContext;
  if (!audioContext || audioContext.state === 'closed') return;
  try {
    if (audioContext.state === 'suspended') void audioContext.resume();
    const startAt = audioContext.currentTime + 0.02;
    [0, 0.18].forEach((offset) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, startAt + offset);
      gain.gain.exponentialRampToValueAtTime(0.16, startAt + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + offset + 0.13);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(startAt + offset);
      oscillator.stop(startAt + offset + 0.14);
    });
  } catch (error) {
    // The visible 10-second warning remains available if the system blocks sound.
  }
}

function setMicrophoneTestControls(recording, stopping = false) {
  if (asrMicTestStartButton) asrMicTestStartButton.disabled = recording;
  if (asrMicTestStopButton) asrMicTestStopButton.disabled = !recording || stopping;
  setInputDeviceControlsDisabled(recording);
}

function setInputDeviceControlsDisabled(disabled) {
  if (asrInputDeviceSelect) asrInputDeviceSelect.disabled = disabled;
  if (asrRefreshDevicesButton) asrRefreshDevicesButton.disabled = disabled;
}

function setInputFeedback(message, state = '') {
  if (!asrInputFeedback) return;
  asrInputFeedback.classList.remove('hidden');
  asrInputFeedback.classList.toggle('is-active', state === 'active');
  asrInputFeedback.classList.toggle('is-warning', state === 'warning');
  renderStatusContent(
    asrInputFeedback,
    message,
    state === 'warning' ? () => hideInlineStatus(asrInputFeedback) : null
  );
}

function describeMicrophoneError(error) {
  if (error && error.code === 'MIC_PERMISSION_DENIED') return `麦克风权限被拒绝：${error.message}`;
  if (error && error.code === 'MIC_DEVICE_NOT_FOUND') return `未找到语音输入设备：${error.message}`;
  return `麦克风测试失败：${error && error.message ? error.message : String(error)}`;
}

function rememberJournalCursorPosition() {
  if (Number.isInteger(journalContent.selectionStart)) {
    journalLastCursorPosition = journalContent.selectionStart;
  }
}

function getAsrTestApi() {
  const api = window.whbr && window.whbr.asr;
  if (!api) throw new Error('ASR IPC 接口不可用。请重新启动应用后重试。');
  return api;
}

function formatAsrModelSize(bytes) {
  const value = Number(bytes || 0);
  if (!Number.isFinite(value) || value <= 0) return '较大的模型文件';
  return `${Math.round((value / 1024 / 1024) * 10) / 10} MB`;
}

function formatAsrModelName(status = {}) {
  const modelId = clean(status.modelId);
  if (modelId.includes('sense-voice')) return 'SenseVoice Small';
  const qwenMatch = modelId.match(/qwen3-asr-([\d.]+[a-z]?)-int8/i);
  if (qwenMatch) return `Qwen3-ASR ${qwenMatch[1].toUpperCase()}（INT8）`;
  return modelId || '离线语音模型';
}

function updateAsrModelStatus(status = {}) {
  latestAsrModelStatus = status;
  const model = document.getElementById('voiceModel');
  if (status.modelId) model.value = status.modelId.includes('sense-voice') ? 'senseVoice' : 'qwen3Asr';
  model.disabled = status.state === 'downloading' || status.source === 'development';
  if (status.downloadDirectory) {
    asrModelDownloadDirectory = status.downloadDirectory;
    updateStoragePathView();
  }
  if (!asrModelStatus) return;
  const state = status.state || 'not-installed';
  const progress = status.progress || {};
  const downloadSize = formatAsrModelSize(status.downloadSizeBytes);
  const modelName = formatAsrModelName(status);
  let message = `未安装：${modelName}。点击右侧按钮下载。`;
  if (state === 'downloading') {
    message = `正在下载：${modelName}。`;
  } else if (state === 'installed') {
    message = status.source === 'development'
      ? `已安装：${modelName}（开发模型目录）。`
      : `已安装：${modelName}。`;
  } else if (state === 'failed') {
    message = `未安装：${modelName}。下载失败，请重试。`;
  } else {
    message = `未安装：${modelName}（约 ${downloadSize}）。`;
  }
  asrModelStatus.textContent = message;
  asrModelStatus.classList.toggle('is-ready', state === 'installed');
  asrModelStatus.classList.toggle('is-error', state === 'failed');
  updateSettingsAsrDownloadProgress(status);

  if (!asrModelDownloadButton) return;
  const canDownload = status.canDownload !== false;
  asrModelDownloadButton.classList.toggle('hidden', state === 'installed' || !canDownload);
  asrModelDownloadButton.disabled = state === 'downloading' || !canDownload;
  asrModelDownloadButton.textContent = state === 'failed' ? '重试下载' : `下载 ${modelName}`;
}

function updateSettingsAsrDownloadProgress(status = latestAsrModelStatus) {
  if (!settingsAsrDownloadProgress) return;
  const isDownloading = status && status.state === 'downloading' && currentPageKey() === 'settings';
  settingsAsrDownloadProgress.classList.toggle('hidden', !isDownloading);
  if (!isDownloading) return;
  const progress = status.progress || {};
  if (progress.phase === 'extracting') settingsAsrDownloadProgress.textContent = '正在解压语音模型…';
  else if (progress.phase === 'verifying') settingsAsrDownloadProgress.textContent = '正在校验语音模型…';
  else if (Number.isFinite(progress.percent)) settingsAsrDownloadProgress.textContent = `正在下载模型 ${progress.percent}%`;
  else settingsAsrDownloadProgress.textContent = '正在准备模型下载…';
}

function getUpdateApi() {
  return window.whbr && window.whbr.updates ? window.whbr.updates : null;
}

function formatUpdateVersion(version) {
  const value = clean(version);
  if (!value) return '';
  return value.startsWith('v') ? value : `v${value}`;
}

function updateVersionPanel(status = latestUpdateStatus) {
  latestUpdateStatus = status && typeof status === 'object' ? status : { status: 'idle' };
  const state = latestUpdateStatus.status || 'idle';
  const version = formatUpdateVersion(latestUpdateStatus.version);
  const currentVersion = formatUpdateVersion(latestUpdateStatus.currentVersion);
  if (updateCurrentVersion && currentVersion) updateCurrentVersion.textContent = `版本 ${currentVersion}`;

  const message = {
    idle: '尚未检查更新。',
    checking: '正在检查新版本…',
    'up-to-date': '已经是最新版本。',
    available: `发现 ${version || '新版本'}，可以升级。`,
    downloaded: `${version || '新版本'} 已下载完成，正在准备安装。`,
    unavailable: latestUpdateStatus.error || '当前环境无法检查版本更新。',
    error: latestUpdateStatus.error || '检查更新失败，请稍后重试。'
  }[state] || '尚未检查更新。';
  const downloadingMessage = Number.isFinite(Number(latestUpdateStatus.progress))
    ? `正在下载 ${version || '新版本'}：${Math.round(Number(latestUpdateStatus.progress))}%`
    : `正在下载 ${version || '新版本'}…`;

  if (updateCheckStatus) {
    updateCheckStatus.textContent = state === 'downloading' ? downloadingMessage : message;
    updateCheckStatus.classList.toggle('is-error', state === 'error');
  }
  if (checkForUpdatesButton) {
    checkForUpdatesButton.disabled = state === 'checking' || state === 'downloading';
    checkForUpdatesButton.textContent = state === 'checking' ? '检查中…' : '查看版本更新';
  }
  if (downloadUpdateButton) {
    const canDownload = state === 'available';
    downloadUpdateButton.classList.toggle('hidden', !canDownload);
    downloadUpdateButton.disabled = !canDownload;
    downloadUpdateButton.textContent = version ? `升级至 ${version}` : '升级至新版本';
  }
}

function subscribeToUpdateEvents() {
  const api = getUpdateApi();
  if (!api || typeof api.onStatus !== 'function') return;
  api.onStatus((status) => updateVersionPanel(status));
}

async function refreshUpdateStatus() {
  const api = getUpdateApi();
  if (!api || typeof api.getStatus !== 'function') return;
  try {
    updateVersionPanel(await api.getStatus());
  } catch (error) {
    updateVersionPanel({ status: 'error', error: error.message || String(error) });
  }
}

async function checkForApplicationUpdates() {
  const api = getUpdateApi();
  if (!api || typeof api.check !== 'function') return;
  updateVersionPanel({ ...latestUpdateStatus, status: 'checking', error: '' });
  try {
    updateVersionPanel(await api.check());
  } catch (error) {
    updateVersionPanel({ status: 'error', error: error.message || String(error) });
  }
}

async function downloadApplicationUpdate() {
  const api = getUpdateApi();
  if (!api || typeof api.download !== 'function') return;
  updateVersionPanel({ ...latestUpdateStatus, status: 'downloading', progress: 0, error: '' });
  try {
    updateVersionPanel(await api.download());
  } catch (error) {
    updateVersionPanel({ status: 'error', error: error.message || String(error) });
  }
}

async function refreshAsrModelStatus() {
  try {
    const result = await getAsrTestApi().getModelStatus();
    updateAsrModelStatus(ensureAsrSuccess(result));
    return result;
  } catch (error) {
    updateAsrModelStatus({ state: 'failed', error: { message: error.message || String(error) } });
    return null;
  }
}

async function confirmAndDownloadAsrModel(api) {
  let status = ensureAsrSuccess(await api.getModelStatus());
  updateAsrModelStatus(status);
  if (status.isReady) return status;
  if (status.state === 'downloading' || asrModelDownloadInFlight) {
    const error = new Error('模型正在下载中，请稍后使用。');
    error.code = 'ASR_MODEL_DOWNLOADING';
    throw error;
  }
  if (status.canDownload === false) {
    const error = new Error('开发模型目录不完整。请检查开发模型配置。');
    error.code = 'ASR_MODEL_NOT_READY';
    throw error;
  }

  while (!status.isReady) {
    const size = formatAsrModelSize(status.downloadSizeBytes);
    const response = await window.whbr.showMessageBox({
      type: status.state === 'failed' ? 'error' : 'question',
      title: '下载离线语音模型',
      message: status.state === 'failed'
        ? '离线语音模型下载失败。'
        : `首次转写需要下载 ${formatAsrModelName(status)}（约 ${size}）。`,
      detail: status.state === 'failed'
        ? `${status.error && status.error.message ? status.error.message : '请检查网络连接后重试。'}\n模型下载完成后即可离线使用。`
        : '模型下载完成后即可离线使用。下载仅来自 sherpa-onnx 官方发布页。',
      buttons: [status.state === 'failed' ? '重试下载' : '下载模型', '取消'],
      defaultId: 0,
      cancelId: 1
    });
    if (!response || response.response !== 0) {
      const error = new Error('已取消下载离线语音模型。');
      error.code = 'ASR_MODEL_DOWNLOAD_CANCELED';
      throw error;
    }

    try {
      asrModelDownloadInFlight = true;
      updateAsrModelStatus({ ...status, state: 'downloading', progress: { phase: 'preparing', percent: 0 } });
      status = ensureAsrSuccess(await api.downloadModel());
      updateAsrModelStatus(status);
    } catch (error) {
      status = ensureAsrSuccess(await api.getModelStatus());
      updateAsrModelStatus(status);
      if (status.state !== 'failed') throw error;
    } finally {
      asrModelDownloadInFlight = false;
    }
  }
  return status;
}

async function initializeAsrForUse(api) {
  await confirmAndDownloadAsrModel(api);
  return ensureAsrSuccess(await api.initialize());
}

async function downloadAsrModelFromSettings() {
  if (asrModelDownloadInFlight) return;
  try {
    await confirmAndDownloadAsrModel(getAsrTestApi());
  } catch (error) {
    if (error && error.code === 'ASR_MODEL_DOWNLOAD_CANCELED') return;
    updateAsrModelStatus({ state: 'failed', error: { message: error.message || String(error) } });
  }
}

async function openModelDirectory() {
  try {
    const result = ensureAsrSuccess(await getAsrTestApi().openModelDirectory());
    if (result.error) setStatus(`打开模型文件夹失败：${result.error}`, 'error', 3000);
  } catch (error) {
    setStatus(`打开模型文件夹失败：${error.message || String(error)}`, 'error', 3000);
  }
}

function subscribeToAsrTestEvents() {
  if (!window.whbr || !window.whbr.asr) return;
  window.whbr.asr.onModelStatus((payload) => updateAsrModelStatus(payload));
  window.whbr.asr.onPartialResult((payload) => {
    if (asrTestRecording && asrPartialResult) {
      asrPartialResult.textContent = payload.text || '正在分析语音…';
      setAsrTestStatus('正在录音；已更新部分识别结果。');
    }
    if (dailyPlanVoiceRecording && !dailyPlanVoiceCanceled) {
      updateDailyPlanVoiceDecodeEstimate(payload);
      if (!dailyPlanVoiceProcessing && !dailyPlanVoiceWarningActive) {
        setDailyPlanVoiceStatus('已接收一段语音，停止录音后将显示完整原始文字。');
      }
    }
  });
  window.whbr.asr.onFinalResult((payload) => {
    if (asrTestRecording && asrFinalResult) {
      asrFinalResult.textContent = payload.text || '未识别到清晰语音。';
      setAsrTestStatus('识别完成。最终文本已显示。');
    }
    if (dailyPlanVoiceRecording && !dailyPlanVoiceCanceled && dailyPlanVoiceText) {
      dailyPlanVoiceText.value = payload.text || '';
      dailyPlanVoiceFinalReceived = true;
      if (dailyPlanVoiceProcessing) finishDailyPlanVoiceConversionTimer();
      setDailyPlanVoiceStatus('识别完成。请检查并编辑原始文字，确认解析后点击“创建任务”保存。');
    }
  });
  window.whbr.asr.onRecordingLimit(() => {
    if (asrTestRecording) {
      asrTestRecording = false;
      stopMicrophoneSilenceWatch();
      setAsrTestControls(false);
      setInputDeviceControlsDisabled(false);
      if (asrTestCapture) void asrTestCapture.stop().catch(() => {});
      setAsrTestStatus('已结束录制，正在显示已识别的文本。');
    }
    if (dailyPlanVoiceRecording && !dailyPlanVoiceProcessing) {
      void stopDailyPlanVoiceCapture();
      dailyPlanVoiceRecording = false;
      dailyPlanVoiceProcessing = false;
      stopDailyPlanVoiceDurationTimers();
      clearDailyPlanVoiceTimer();
      setDailyPlanVoiceTimer('录音已自动结束，文本转换完成。');
      setDailyPlanVoiceControls('idle');
      setDailyPlanVoiceStatus('已结束录制，识别文字已显示。请检查并编辑。');
    }
  });
  window.whbr.asr.onError((payload) => {
    if (asrTestRecording) {
      setAsrTestStatus(`语音识别失败：${payload.message || '未知错误。'}`, true);
      setAsrTestControls(false);
      setInputDeviceControlsDisabled(false);
      asrTestRecording = false;
      stopMicrophoneSilenceWatch();
      if (asrTestCapture) void asrTestCapture.stop().catch(() => {});
    }
    if (dailyPlanVoiceRecording) {
      dailyPlanVoiceCanceled = true;
      void stopDailyPlanVoiceCapture();
      dailyPlanVoiceRecording = false;
      setDailyPlanVoiceControls('idle');
      dailyPlanVoiceProcessing = false;
      stopDailyPlanVoiceDurationTimers();
      clearDailyPlanVoiceTimer({ hide: true });
      setDailyPlanVoiceStatus(`语音创建任务失败：${payload.message || '未知错误。'}`, true);
    }
  });
}

async function startRecording() {
  if (asrTestRecording) return;
  if (JournalVoice.busy() || dailyPlanVoiceRecording) {
    setAsrTestStatus('请先停止正在进行的语音输入，再开始语音识别。', true);
    return;
  }
  if (microphoneTestRecording) {
    setAsrTestStatus('请先停止麦克风测试，再开始语音识别。', true);
    return;
  }
  setAsrTestControls(true);
  setInputDeviceControlsDisabled(true);
  if (asrPartialResult) asrPartialResult.textContent = '—';
  if (asrFinalResult) asrFinalResult.textContent = '—';

  let serviceStarted = false;
  try {
    const api = getAsrTestApi();
    const modelStatus = ensureAsrSuccess(await api.getModelStatus());
    const needsModelInstallation = !modelStatus.isReady;
    setAsrTestStatus(needsModelInstallation
      ? '正在下载离线语音模型。等模型安装好后再次点击“开始录音”进行测试。'
      : '正在加载本地语音模型；首次加载可能需要一些时间…');
    const initialization = await initializeAsrForUse(api);

    if (needsModelInstallation) {
      setAsrTestControls(false);
      setInputDeviceControlsDisabled(false);
      setAsrTestStatus('模型已安装。请再次点击“开始录音”进行测试。');
      return;
    }

    await ensureAsrTestCapture(initialization.sampleRate, api);
    setAsrTestStatus('正在准备本地识别器…');
    const startResult = await api.start();
    ensureAsrSuccess(startResult);
    serviceStarted = true;

    setAsrTestStatus('请允许麦克风权限，然后开始说话。');
    const captureResult = await asrTestCapture.start();
    asrTestRecording = true;
    clearInputWaveform();
    lastMicrophoneSoundAt = Date.now();
    startMicrophoneSilenceWatch();
    setAsrTestControls(true);
    setAsrTestStatus(`正在录音。VAD 已开启，单次最长 ${startResult.maxRecordingDurationSeconds || 90} 秒；输入设备 ${captureResult.inputSampleRate} Hz，已重采样至 ${captureResult.sampleRate} Hz。`);
    setInputFeedback('正在监听语音识别输入。', 'warning');
  } catch (error) {
    if (serviceStarted) {
      try {
        await getAsrTestApi().stop();
      } catch (stopError) {
        // The original error gives the user the actionable cause.
      }
    }
    asrTestRecording = false;
    setAsrTestControls(false);
    setInputDeviceControlsDisabled(false);
    setAsrTestStatus(describeAsrTestError(error), true);
  }
}

async function stopRecording() {
  if (!asrTestRecording) return;
  setAsrTestControls(true, true);
  setAsrTestStatus('正在停止麦克风并生成最终文本…');
  try {
    await asrTestCapture.stop();
    const result = await getAsrTestApi().stop();
    ensureAsrSuccess(result);
    if (result.finalText && asrFinalResult) asrFinalResult.textContent = result.finalText;
    setAsrTestStatus('识别完成。最终文本已显示。');
    setInputFeedback('语音识别录音已停止。');
  } catch (error) {
    setAsrTestStatus(describeAsrTestError(error), true);
  } finally {
    asrTestRecording = false;
    stopMicrophoneSilenceWatch();
    setAsrTestControls(false);
    setInputDeviceControlsDisabled(false);
  }
}

async function ensureAsrTestCapture(sampleRate, api) {
  if (!window.RizhiAsrAudioCapture || !window.RizhiAsrAudioCapture.AudioCapture) {
    throw new Error('未能加载 AudioWorklet 采集模块。');
  }
  if (asrTestCapture && asrTestCapture.sampleRate !== sampleRate) {
    await asrTestCapture.dispose();
    asrTestCapture = null;
  }
  if (!asrTestCapture) {
    asrTestCapture = new window.RizhiAsrAudioCapture.AudioCapture({
      sampleRate,
      deviceId: getSelectedAudioInputDeviceId()
    });
    asrTestCaptureUnsubscribe = asrTestCapture.onAudioFrame((frame) => {
      if (frame.error) {
        setAsrTestStatus(describeAsrTestError(frame.error), true);
        setInputFeedback(describeMicrophoneError(frame.error), 'warning');
        return;
      }
      drawInputWaveform(frame.samples);
      if (calculateRms(frame.samples) >= 0.012) {
        lastMicrophoneSoundAt = Date.now();
        if (asrTestRecording) setInputFeedback('正在接收语音识别输入。', 'active');
      }
      try {
        api.sendAudioFrame(frame.sampleRate, frame.samples);
      } catch (error) {
        setAsrTestStatus(describeAsrTestError(error), true);
      }
    });
  } else {
    asrTestCapture.setDeviceId(getSelectedAudioInputDeviceId());
  }
  await asrTestCapture.initialize();
}

function ensureAsrSuccess(result) {
  if (result && result.ok) return result;
  const error = new Error(result && result.error && result.error.message ? result.error.message : 'ASR 请求失败。');
  error.code = result && result.error && result.error.code ? result.error.code : 'ASR_REQUEST_FAILED';
  throw error;
}

function describeAsrTestError(error) {
  const message = error && error.message ? error.message : String(error || '未知错误。');
  if (error && error.code === 'ASR_MODEL_DOWNLOADING') return '模型正在下载中，请稍后使用。';
  if (error && error.code === 'MIC_PERMISSION_DENIED') return `无法开始录音：${message}`;
  if (error && error.code === 'MIC_DEVICE_NOT_FOUND') return `无法开始录音：${message}`;
  if (error && error.code === 'ASR_MODEL_DOWNLOAD_CANCELED') return '已取消模型下载。需要时可再次点击“开始录音”。';
  return `语音识别测试失败：${message}`;
}

function setAsrTestControls(recording, stopping = false) {
  if (!asrTestStartButton || !asrTestStopButton) return;
  asrTestStartButton.disabled = recording;
  asrTestStopButton.disabled = !recording || stopping;
}

function setAsrTestStatus(message, isError = false) {
  if (!asrTestStatus) return;
  asrTestStatus.textContent = message;
  asrTestStatus.classList.toggle('is-error', Boolean(isError));
}

async function refreshSystemTime() {
  const previousDate = currentEffectiveNow ? formatLocalDate(currentEffectiveNow) : '';
  const now = await getEffectiveNow();
  currentEffectiveNow = now;
  const today = formatLocalDate(now);
  const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()];
  systemTime.textContent = `${formatClockDate(now)} ${weekday} ${formatClockTime(now).slice(0, 5)}`;
  updateTaskDateAfterMidnight(previousDate, today);
  const minute = Math.floor(now.getTime() / 60000);
  if (minute !== lastViewMinute) {
    lastViewMinute = minute;
    void Planner.tick(now).catch(() => {});
    updateTaskTemporalView();
  }
  if (previousDate !== today) DailyHome.syncHeader();
  if (previousDate !== today && pages.profile.classList.contains('active')) renderProfileStats();
  if (previousDate !== today && goalDrawer && !goalDrawer.classList.contains('hidden')) renderGoalList();
  publishFloatingTask(now);
}

function publishFloatingTask(now = currentEffectiveNow || new Date()) {
  if (!window.whbr || typeof window.whbr.updateFloatingTask !== 'function') return;
  const { activeTask, nextTask } = findFloatingTasks(now);
  Planner.notify(nextTask, now);
  const hidden = Planner.pref().private || LocalCenter.locked;
  const nextLabel = nextTask ? `${nextTask.date === formatLocalDate(now) ? '' : '明天 '}${nextTask.startTime}  ${nextTask.title}` : '';
  const status = activeTask ? floatingTaskStatus(activeTask, now) : null;
  const stateKey = activeTask ? `${activeTask.id}|${status.state}` : 'idle';
  const shouldFlash = floatingTaskStateInitialized && stateKey !== previousFloatingTaskStateKey;
  previousFloatingTaskStateKey = stateKey;
  floatingTaskStateInitialized = true;

  window.whbr.updateFloatingTask(activeTask ? {
    active: true,
    taskId: activeTask.id,
    tracking: Boolean(activeTask.trackingSince),
    fixed: Boolean(activeTask.fixed),
    nextLabel: hidden ? '' : nextLabel,
    title: hidden ? '进行中' : clean(activeTask.title) || '未命名任务',
    timeRange: `${normalizeTime(activeTask.startTime)} - ${taskCrossesMidnight(activeTask) ? '次日 ' : ''}${normalizeTime(activeTask.endTime)}`,
    details: hidden ? '已隐藏任务内容' : clean(activeTask.planDetails) || clean(activeTask.details) || '',
    ...status,
    ...(hidden ? { stateLabel: '隐私模式' } : {})
  } : {
    active: false,
    nextLabel: hidden ? '' : nextLabel,
    state: 'idle',
    stateLabel: '当前暂无任务',
    title: '暂无进行中的任务',
    timeRange: '等待下一项安排',
    countdownLabel: '等待下一项',
    countdown: '--:--',
    details: '最小化时会自动显示当前进行的任务。'
  });

  if (shouldFlash && !Planner.muted() && typeof window.whbr.flashFloatingTask === 'function') {
    window.whbr.flashFloatingTask();
  }
}

function findFloatingTasks(now) {
  const day = formatLocalDate(now);
  if (!floatingCandidates || floatingCandidates.source !== tasks || floatingCandidates.day !== day) {
    const dates = new Set([shiftDate(day, -1), day, shiftDate(day, 1)]);
    const entries = sortTasksForDisplay(tasks.filter((task) => dates.has(task.date) && isRenderableTask(task)))
      .map((task) => ({ task, interval: taskInterval(task) })).filter((entry) => entry.interval);
    floatingCandidates = { source: tasks, day, entries };
  }
  let activeTask = null;
  let next = null;
  for (const entry of floatingCandidates.entries) {
    const { start, end } = entry.interval;
    if (entry.task.status === '已完成') continue;
    if ((!activeTask || entry.task.trackingSince) && start <= now && now < end) activeTask = entry.task;
    if (start > now && (!next || start < next.interval.start)) next = entry;
  }
  return { activeTask, nextTask: next?.task };
}

function floatingTaskStatus(task, now) {
  const category = taskCategoryForTask(task);
  const phase = RizhiTaskPlanning.phaseFor(task, category, now);
  return {
    state: phase.state,
    stateLabel: phase.state === 'break' ? '休息中' : (category?.name || '任务') + '中',
    countdownLabel: phase.label,
    countdown: Planner.pref().seconds ? formatCountdown(phase.remaining) : Math.ceil(phase.remaining / 60) + '分',
    progress: phase.progress,
    categoryColor: category?.color || '#8b96a3'
  };
}

function formatCountdown(totalSeconds) {
  const safeSeconds = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateTaskDateAfterMidnight(previousDate, today) {
  if (!previousDate || previousDate === today) return;
  if (!pages.tasks.classList.contains('active')) return;
  if (normalizeDate(taskDateFilter.value) !== previousDate) return;

  setDateInputValue(taskDateFilter, today);
  activePlanningDates.add(today);
  renderTasks({ scrollToCurrent: true, forceScroll: true });
}

function currentPageKey() {
  return Object.entries(pages).find(([, page]) => page.classList.contains('active'))?.[0] || 'tasks';
}

function updateContextualNowButton() {
  if (!backToCurrentTaskButton || !contextualNowButtonLabel) return;
  const page = currentPageKey();
  const period = profileStatsPeriod?.value || 'week';
  const statsButton = {
    day: { label: '今', title: '回到今天统计' },
    week: { label: '周', title: '回到本周统计' },
    month: { label: '月', title: '回到本月统计' },
    quarter: { label: '季', title: '回到本季度统计' },
    year: { label: '年', title: '回到本年统计' }
  }[period] || { label: '周', title: '回到本周统计' };
  const state = page === 'records'
    ? { label: '今', title: '回到今天记录' }
    : page === 'profile'
      ? statsButton
      : { label: '现', title: '定位当前任务' };

  contextualNowButtonLabel.textContent = state.title;
  DailyHome.syncHeader();
  const shortcut = configuredShortcuts().contextualNow;
  const description = `${state.title}（${shortcut}）`;
  backToCurrentTaskButton.title = description;
  backToCurrentTaskButton.setAttribute('aria-label', description);
}

function shortcutKeyFromEvent(event) {
  const key = String(event.key || '');
  if (!key || ['Control', 'Alt', 'Shift', 'Meta'].includes(key)) return '';
  if (key === ' ') return 'Space';
  if (key.length === 1) return key.toUpperCase();
  return `${key.slice(0, 1).toUpperCase()}${key.slice(1)}`;
}

function shortcutFromEvent(event) {
  const key = shortcutKeyFromEvent(event);
  if (!key) return '';
  const modifiers = [];
  if (event.ctrlKey) modifiers.push('Ctrl');
  if (event.altKey) modifiers.push('Alt');
  if (event.shiftKey) modifiers.push('Shift');
  if (event.metaKey) modifiers.push('Meta');
  return [...modifiers, key].join('+');
}

function normalizeShortcut(shortcut, fallback) {
  if (typeof shortcut !== 'string') return fallback;
  const tokens = shortcut.split('+').map((token) => token.trim()).filter(Boolean);
  if (tokens.length < 2) return fallback;
  const modifierSet = new Set(tokens.slice(0, -1).map((token) => token.toLowerCase()));
  const key = tokens.at(-1);
  const modifiers = [];
  if (modifierSet.has('ctrl') || modifierSet.has('control')) modifiers.push('Ctrl');
  if (modifierSet.has('alt') || modifierSet.has('option')) modifiers.push('Alt');
  if (modifierSet.has('shift')) modifiers.push('Shift');
  if (modifierSet.has('meta') || modifierSet.has('command') || modifierSet.has('cmd')) modifiers.push('Meta');
  if (modifiers.length === 0 || !key) return fallback;
  return [...modifiers, shortcutKeyFromEvent({ key })].filter(Boolean).join('+') || fallback;
}

function configuredShortcuts() {
  return normalizeShortcutSettings(profile && profile.shortcuts);
}

function normalizeShortcutSettings(shortcuts) {
  const source = shortcuts && typeof shortcuts === 'object' && !Array.isArray(shortcuts)
    ? shortcuts
    : {};
  return {
    contextualNow: normalizeShortcut(source.contextualNow, DEFAULT_SHORTCUTS.contextualNow)
  };
}

function renderShortcutSettings() {
  const shortcut = configuredShortcuts().contextualNow;
  if (contextualNowShortcutValue) contextualNowShortcutValue.textContent = shortcut;
  if (customizeContextualNowShortcutButton) {
    customizeContextualNowShortcutButton.textContent = shortcutCaptureActive ? '请按组合键…' : '自定义';
    customizeContextualNowShortcutButton.classList.toggle('is-capturing', shortcutCaptureActive);
  }
}

function setShortcutSettingsStatus(message = '', isError = false) {
  if (!shortcutSettingsStatus) return;
  shortcutSettingsStatus.textContent = message;
  shortcutSettingsStatus.classList.toggle('hidden', !message);
  shortcutSettingsStatus.classList.toggle('is-error', Boolean(message && isError));
}

function beginContextualNowShortcutCapture() {
  shortcutCaptureActive = true;
  setShortcutSettingsStatus('请按下新的组合键，按 Esc 取消。');
  renderShortcutSettings();
}

function cancelShortcutCapture() {
  shortcutCaptureActive = false;
  setShortcutSettingsStatus('已取消自定义。');
  renderShortcutSettings();
}

function handleShortcutCapture(event) {
  if (!shortcutCaptureActive) return;
  event.preventDefault();
  event.stopImmediatePropagation();

  if (event.key === 'Escape') {
    cancelShortcutCapture();
    return;
  }
  if (event.repeat || !shortcutKeyFromEvent(event)) return;

  const shortcut = shortcutFromEvent(event);
  if (!event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey) {
    setShortcutSettingsStatus('请按下带 Ctrl、Alt 或 Shift 的组合键。', true);
    return;
  }
  if (RESERVED_SHORTCUTS.has(shortcut)) {
    setShortcutSettingsStatus('该组合键已用于保存、撤销或系统常用操作，请换一个组合键。', true);
    return;
  }
  void saveContextualNowShortcut(shortcut);
}

async function saveContextualNowShortcut(shortcut) {
  const previousProfile = profile;
  shortcutCaptureActive = false;
  profile = {
    ...normalizedProfile(),
    shortcuts: {
      ...configuredShortcuts(),
      contextualNow: shortcut
    }
  };
  renderShortcutSettings();
  updateContextualNowButton();
  try {
    await saveState();
    setShortcutSettingsStatus(`已将统一定位快捷键设为 ${shortcut}。`);
    return true;
  } catch (error) {
    profile = previousProfile;
    renderShortcutSettings();
    updateContextualNowButton();
    setShortcutSettingsStatus(`保存快捷键失败：${error.message || String(error)}`, true);
    return false;
  }
}

async function resetContextualNowShortcut() {
  if (configuredShortcuts().contextualNow === DEFAULT_SHORTCUTS.contextualNow) {
    setShortcutSettingsStatus('统一定位快捷键已经是默认值。');
    return;
  }
  if (await saveContextualNowShortcut(DEFAULT_SHORTCUTS.contextualNow)) {
    setShortcutSettingsStatus(`已恢复默认快捷键 ${DEFAULT_SHORTCUTS.contextualNow}。`);
  }
}

function handleConfiguredShortcut(event) {
  if (document.querySelector('dialog[open]')) return;
  if (shortcutCaptureActive || event.repeat) return;
  if (shortcutFromEvent(event) !== configuredShortcuts().contextualNow) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  void goToContextualNow();
}

async function goToContextualNow() {
  const page = currentPageKey();
  if (page === 'records') {
    await goToTodayJournal();
    return;
  }
  if (page === 'profile') {
    await goToCurrentProfilePeriod();
    return;
  }
  if (await confirmLeaveRecordsPageIfNeeded('tasks')) goToCurrentTask();
}

async function goToTodayJournal() {
  const now = await getEffectiveNow();
  currentEffectiveNow = now;
  const today = formatLocalDate(now);
  showPage('records');
  showRecordsView('editor');
  const previousDate = committedDateInputValue(journalDate);
  setDateInputValue(journalDate, today, { trigger: true });
  if (previousDate === today) journalContent.focus();
}

async function goToCurrentProfilePeriod() {
  const now = await getEffectiveNow();
  currentEffectiveNow = now;
  setProfileStatsReferenceDate(formatLocalDate(now));
  updateContextualNowButton();
}

function handleDateStepButton(event) {
  const button = event.currentTarget;
  const input = document.querySelector(`#${button.dataset.dateStepFor}`);
  const offsetDays = Number(button.dataset.dateStep);
  if (!input || !Number.isFinite(offsetDays)) return;

  const currentDate = committedDateInputValue(input) || formatLocalDate(currentEffectiveNow || new Date());
  const profilePeriodDays = input === profileStatsStartDate && profileStatsPeriod?.value === 'week' ? 7 : 1;
  const nextDate = shiftDate(currentDate, offsetDays * profilePeriodDays);
  if (!nextDate || !isSelectableDate(nextDate)) return;

  setDateInputValue(input, nextDate, { trigger: true });
  input.blur();
  button.blur();
}

function registerDateInput(input, options = {}) {
  if (!input) return;

  input.min = MIN_DATE_VALUE;
  input.max = '9999-12-31';
  input.dataset.dateInput = 'managed';

  const controller = {
    committed: isSelectableDate(input.value) ? normalizeDate(input.value) : '',
    onCommit: typeof options.onCommit === 'function' ? options.onCommit : null,
    manualEditing: false
  };
  dateInputControllers.set(input, controller);

  input.addEventListener('pointerdown', () => {
    controller.manualEditing = false;
  });
  input.addEventListener('input', () => sanitizeDateInputValue(input));
  input.addEventListener('change', () => {
    if (document.activeElement === input && controller.manualEditing) {
      sanitizeDateInputValue(input);
      return;
    }
    commitDateInput(input);
  });
  input.addEventListener('blur', () => {
    controller.manualEditing = false;
    commitDateInput(input);
  });
  input.addEventListener('keydown', (event) => {
    controller.manualEditing = true;
    if (event.key === 'Enter') {
      event.preventDefault();
      input.blur();
    }
  });
}

function sanitizeDateInputValue(input) {
  const sanitized = sanitizeDateSegmentLengths(input.value);
  if (sanitized !== input.value) {
    input.value = sanitized;
  }
}

function commitDateInput(input) {
  if (!input) return false;

  sanitizeDateInputValue(input);
  const controller = dateInputControllers.get(input);
  const normalizedDate = normalizeDate(input.value);

  if (!isSelectableDate(normalizedDate)) {
    input.value = fallbackDateInputValue(input);
    return false;
  }

  input.value = normalizedDate;
  const previousDate = controller ? controller.committed : '';
  if (controller) controller.committed = normalizedDate;
  if (controller && controller.onCommit && previousDate !== normalizedDate) {
    controller.onCommit(normalizedDate, previousDate);
  }
  return true;
}

function setDateInputValue(input, date, options = {}) {
  if (!input) return false;
  const normalizedDate = normalizeDate(date);
  if (!isSelectableDate(normalizedDate)) return false;

  input.value = normalizedDate;
  const controller = dateInputControllers.get(input);
  const previousDate = controller ? controller.committed : '';
  if (controller) {
    controller.committed = normalizedDate;
    if (options.trigger && controller.onCommit && previousDate !== normalizedDate) {
      controller.onCommit(normalizedDate, previousDate);
    }
  }
  return true;
}

function committedDateInputValue(input) {
  const controller = dateInputControllers.get(input);
  if (controller && isSelectableDate(controller.committed)) return controller.committed;
  const normalizedDate = normalizeDate(input && input.value);
  return isSelectableDate(normalizedDate) ? normalizedDate : '';
}

function fallbackDateInputValue(input) {
  return committedDateInputValue(input) || formatLocalDate(currentEffectiveNow || new Date());
}

async function importScheduleFile() {
  setStatus('请选择要导入的课表文件，仅支持 xlsx、xls、csv 或 tsv。', '');

  try {
    const selectedFile = await window.whbr.selectAndParseFile({ kind: 'schedule' });
    if (selectedFile.canceled) {
      setStatus('已取消导入。', '', 2500);
      return;
    }

    const result = await parseSelectedImportFile(selectedFile);

    if (result.message) {
      setStatus(result.message, result.status === 'ok' ? 'hidden' : '');
    }

    if (result.error) {
      setStatus(result.error, '');
      return;
    }

    if (!validateImportKind(result)) return;

    await handleParsedImport(result);
  } catch (error) {
    setStatus(`导入失败：${error.message}`, '');
  }
}

async function parseSelectedImportFile(file) {
  const fileName = file.fileName || file.filePath.split(/[\\/]/).pop();
  const ext = fileName.split('.').pop().toLowerCase();
  const isScheduleUnsupported = !['xlsx', 'xls', 'csv', 'tsv'].includes(ext);

  if (isScheduleUnsupported) {
    return {
      canceled: false,
      error: '课表入口目前只支持 xlsx、xls、csv 或 tsv 文件。PDF 课表暂不在 v0.2.0 支持范围内。',
      filePath: file.filePath,
      fileName,
      tasks: []
    };
  }

  setStatus(`已选择 ${fileName}，正在读取文件……`, '');
  await waitForPaint();

  setStatus('正在转化中……正在读取课表文件。', '');
  await waitForPaint();

  const result = await window.whbr.parseFilePath(file.filePath);

  setStatus('正在整理课表文件解析结果，准备预填课表。', '');
  await waitForPaint();

  return result;
}

function validateImportKind(result) {
  const importedTasks = Array.isArray(result.tasks) ? result.tasks : [];
  const hasTimetable = hasImportedTimetable(result);
  const isTable = result.sourceType === 'table';

  if (!isTable) {
    setStatus('课表入口目前只支持 xlsx、xls、csv 或 tsv 文件。', '');
    return false;
  }

  if (!hasTimetable) {
    setStatus(importedTasks.length > 0
      ? '这个文件看起来是每日安排，不是学期课表。每日安排请使用“填写安排内容”。'
      : '没有识别到课表网格。请上传包含周一至周日列的课表文件。', '');
    return false;
  }

  return true;
}

function hasImportedTimetable(result) {
  const rows = result && result.timetableTemplate && Array.isArray(result.timetableTemplate.rows)
    ? result.timetableTemplate.rows
    : [];
  return rows.length > 0;
}

function waitForPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

async function handleParsedImport(result) {
  const importedTasks = Array.isArray(result.tasks) ? result.tasks : [];
  openScheduleTableModal(result.timetableTemplate || templateFromScheduleTasks(importedTasks), result);
}

function hasScheduleTemplate() {
  const template = normalizedProfile().scheduleTemplate;
  if (template && Array.isArray(template.rows) && template.rows.length > 0) return true;
  return tasks.some((task) => task.source === 'schedule-template');
}

function openScheduleTableModal(prefillTemplate = null, importResult = null) {
  const template = normalizedProfile().scheduleTemplate || null;
  const hasTemplate = template && Array.isArray(template.rows) && template.rows.length > 0;
  const prefillRows = prefillTemplate && Array.isArray(prefillTemplate.rows) ? prefillTemplate.rows : [];
  const rowsToUse = prefillRows.length > 0
    ? prefillRows
    : hasTemplate
      ? template.rows
      : null;
  const today = taskDateFilter.value || formatLocalDate(currentEffectiveNow);
  setDateInputValue(termStartDate, template && template.termStartDate ? template.termStartDate : today);
  setDateInputValue(termEndDate, template && template.termEndDate ? template.termEndDate : today);
  document.querySelector('#scheduleTableTitle').textContent = hasTemplate || prefillTemplate ? '查看/修改学期课表' : '填写学期课表';
  saveScheduleTableButton.textContent = hasTemplate ? '保存并更新课程安排' : '生成课程安排';
  scheduleTableBody.innerHTML = '';
  if (rowsToUse) {
    rowsToUse.forEach((row) => addScheduleTableRow(row.timeRange, row.courses, row.sectionLabel));
  } else {
    addScheduleTableRow('08:00-09:40');
    addScheduleTableRow('10:00-11:40');
    addScheduleTableRow('14:00-15:40');
  }
  if (importResult) {
    const message = prefillRows.length > 0
      ? `已预填 ${prefillRows.length} 行课表。请补充或校对时间段，确认后再生成课程安排。`
      : '没有从文件中识别出稳定的课表网格。请在表格中手动填写课程和时间段。';
    setStatus(importResult.message ? `${importResult.message} ${message}` : message, '', prefillRows.length > 0 ? 5000 : 0);
  }
  scheduleTableModal.classList.remove('hidden');
}

function closeScheduleTableModal() {
  scheduleTableModal.classList.add('hidden');
}

function addScheduleTableRow(timeRange = '', courses = [], sectionLabel = '') {
  const row = document.createElement('tr');
  const timeCell = document.createElement('td');
  const timeInput = document.createElement('input');
  timeInput.type = 'text';
  timeInput.inputMode = 'numeric';
  timeInput.maxLength = 11;
  timeInput.dataset.role = 'schedule-time';
  timeInput.dataset.sectionLabel = sectionLabel || '';
  timeInput.title = sectionLabel ? `${sectionLabel}，请填写具体时间，如 08:00-09:40` : '请填写具体时间，如 08:00-09:40';
  timeInput.value = formatTimeRangeInput(timeRange);
  timeInput.addEventListener('input', () => {
    timeInput.value = formatTimeRangeInput(timeInput.value);
  });
  timeCell.appendChild(timeInput);
  row.appendChild(timeCell);

  for (let index = 0; index < 7; index += 1) {
    const cell = document.createElement('td');
    const input = document.createElement('input');
    input.type = 'text';
    input.dataset.role = 'schedule-course';
    input.value = courses[index] || '';
    cell.appendChild(input);
    row.appendChild(cell);
  }

  const actionCell = document.createElement('td');
  actionCell.className = 'row-action-cell';
  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-table-row';
  deleteButton.textContent = '-';
  deleteButton.setAttribute('aria-label', '删除这一行课表');
  deleteButton.title = '删除这一行';
  deleteButton.addEventListener('click', () => {
    row.remove();
    if (!scheduleTableBody.querySelector('tr')) {
      addScheduleTableRow();
      return;
    }
    refreshScheduleTableGuidance();
  });
  actionCell.appendChild(deleteButton);
  row.appendChild(actionCell);

  scheduleTableBody.appendChild(row);
  refreshScheduleTableGuidance();
}

function refreshScheduleTableGuidance() {
  Array.from(scheduleTableBody.querySelectorAll('tr')).forEach((row, rowIndex) => {
    const timeInput = row.querySelector('input[data-role="schedule-time"]');
    const courseInputs = Array.from(row.querySelectorAll('input[data-role="schedule-course"]'));
    if (timeInput) {
      timeInput.placeholder = timeInput.dataset.sectionLabel
        ? `${timeInput.dataset.sectionLabel}时间`
        : rowIndex === 0 ? '08:00-09:40' : '';
    }
    courseInputs.forEach((input) => {
      input.placeholder = rowIndex === 0 ? '课程名称' : '';
    });
  });
}

function readScheduleTemplateFromTable() {
  const rows = Array.from(scheduleTableBody.querySelectorAll('tr'))
    .map((row) => {
      const inputs = Array.from(row.querySelectorAll('input'));
      const timeRange = formatTimeRangeInput(inputs[0].value);
      const courses = inputs.slice(1, 8).map((input) => clean(input.value));
      return {
        timeRange,
        courses
      };
    })
    .filter((row) => row.timeRange && row.courses.some(Boolean));

  return {
    termStartDate: normalizeDate(termStartDate.value),
    termEndDate: normalizeDate(termEndDate.value),
    rows
  };
}

function buildTasksFromScheduleTemplate(template, dates) {
  const newTasks = [];
  const category = courseTaskCategory();

  template.rows.forEach((row, rowIndex) => {
    const timeRange = extractTimeRangeFromInput(row.timeRange);
    dates.forEach((date) => {
      const weekdayIndex = parseLocalDate(date).getDay();
      const courseIndex = weekdayIndex === 0 ? 6 : weekdayIndex - 1;
      const title = clean(row.courses[courseIndex]);
      if (!title) return;

      newTasks.push({
        id: `course-${Date.now()}-${rowIndex}-${date}`,
        title,
        startTime: timeRange ? timeRange.startTime : '',
        endTime: timeRange ? timeRange.endTime : '',
        date,
        weekday: weekdayFromDate(date),
        location: '',
        typeId: category ? category.id : '',
        type: category ? category.name : '',
        planDetails: item.planDetails || '',
        details: '',
        status: '未评价',
        rawText: row.timeRange,
        sheetName: '手动课表',
        source: 'schedule-template',
        timeModel: START_DATE_TIME_MODEL,
        statusPolicy: AUTO_AFTER_END_STATUS_POLICY,
        order: nextOrderForDate(date) + rowIndex * 10,
        isDraft: !timeRange
      });
    });
  });

  return newTasks;
}

function templateFromScheduleTasks(taskItems) {
  const rows = [];

  taskItems.forEach((task) => {
    const weekday = normalizeWeekday(task.weekday);
    const weekdayIndex = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'].indexOf(weekday);
    const title = clean(task.title);
    if (weekdayIndex < 0 || !title) return;

    const timeRange = task.startTime && task.endTime ? `${task.startTime}-${task.endTime}` : '';
    let row = rows.find((item) => item.timeRange === timeRange);
    if (!row) {
      row = {
        timeRange,
        courses: Array(7).fill('')
      };
      rows.push(row);
    }

    row.courses[weekdayIndex] = [row.courses[weekdayIndex], title].filter(Boolean).join(' / ');
  });

  return { rows };
}

async function saveScheduleTable() {
  commitDateInput(termStartDate);
  commitDateInput(termEndDate);
  const dates = enumerateDates(termStartDate.value, termEndDate.value);
  if (dates.length === 0) {
    setStatus('请填写有效的学期开始和结束日期。', '');
    return;
  }

  const template = readScheduleTemplateFromTable();
  const conflictedRows = markScheduleTimeConflicts(template.rows);
  if (conflictedRows.size > 0) {
    setStatus('课表时间段存在重叠冲突，已标红对应行。请修改后再生成课程安排。', '');
    return;
  }

  const newTasks = buildTasksFromScheduleTemplate(template, dates);

  if (template.rows.length === 0) {
    setStatus('课表里还没有可保存的课程。请至少填写一个时间段和课程名称。', '');
    return;
  }

  profile = {
    ...normalizedProfile(),
    scheduleTemplate: template
  };
  tasks = mergeTasks(removeGeneratedScheduleTasks(tasks), newTasks);
  setDateInputValue(taskDateFilter, dates[0]);
  activePlanningDates.add(dates[0]);
  await saveState();
  closeScheduleTableModal();
  renderAll();
  setStatus(`已生成 ${newTasks.length} 条课程安排。`, 'hidden');
}

function markScheduleTimeConflicts(rows) {
  const conflictedIndexes = findConflictingRangeIndexes(rows);
  Array.from(scheduleTableBody.querySelectorAll('tr')).forEach((row, index) => {
    const input = row.querySelector('input[data-role="schedule-time"]');
    if (!input) return;
    const conflicted = conflictedIndexes.has(index);
    input.classList.toggle('time-conflict', conflicted);
    row.classList.toggle('schedule-row-conflict', conflicted);
    input.title = conflicted
      ? '这个时间段与课表中的其他时间段冲突，请修改后再生成课程安排。'
      : input.dataset.sectionLabel ? `${input.dataset.sectionLabel}，请填写具体时间，如 08:00-09:40` : '请填写具体时间，如 08:00-09:40';
  });
  return conflictedIndexes;
}

async function previewQuickPlan(text) {
  const entry = document.getElementById('quickEntry');
  const reference = getDailyPlanVoiceReferenceDate();
  try {
    const parsed = await window.whbr.parseTaskText(text, reference, taskCategories().map((category) => category.name));
    if (!entry.open || !dailyPlanEmbedded || reference !== getDailyPlanVoiceReferenceDate()) return;
    const candidates = parsed?.result?.tasks;
    if (!parsed?.ok || !candidates?.length) {
      document.getElementById('quickError').textContent = '请写清起止时间，例如“下午三点到四点开会”。';
      return;
    }
    const date = candidates[0].date;
    if (candidates.some((candidate) => candidate.date !== date)) {
      document.getElementById('quickError').textContent = '识别到了不同的日期，请每次填入同一天的安排。';
      return;
    }
    const filled = Array.from(dailyPlanTableBody.rows).some((row) => !isUnusedPlanRow(row));
    if (isSelectableDate(date) && date !== reference) {
      if (filled || dailyPlanRangeMode === 'weekday') {
        document.getElementById('quickError').textContent = '识别到 ' + date + '，与当前编排日期不同。请先核对表格日期，或只填写时间和任务。';
        return;
      }
      setDateInputValue(dailyPlanDate, date);
    }
    entry.close();
    quickPlanOpen = true;
    removeUnusedPlanRows();
    const firstAdded = dailyPlanTableBody.rows.length;
    for (const candidate of candidates) {
      const row = normalizeDailyPlanVoiceCandidate(candidate);
      addDailyPlanRow('', { ...row, planDetails: row.details });
    }
    clearDailyPlanValidationMessage();
    setDailyPlanImportNotice('已填入 ' + candidates.length + ' 项。核对日期和时间后再保存。');
    focusDailyPlanGridCell(firstAdded, 1);
  } catch (error) {
    document.getElementById('quickError').textContent = error.message;
  }
}

function isUnusedPlanRow(row) {
  return row.dataset.example === 'true'
    && !row.querySelector('.daily-plan-title-input').value.trim()
    && !row.querySelector('.daily-plan-details-input').value.trim();
}

function removeUnusedPlanRows() {
  Array.from(dailyPlanTableBody.rows).filter(isUnusedPlanRow).forEach((row) => row.remove());
}

function openDailyPlanTableModal(options = {}) {
  quickPlanOpen = false;
  dailyPlanPurpose = options.purpose === 'template' ? 'template' : 'tasks';
  const shouldEmbed = options.embedded === true;
  const dailyPlanView = clean(options.view) || (dailyPlanPurpose === 'template' ? 'templates' : 'compose');
  if (dailyPlanTableTitle) {
    dailyPlanTableTitle.textContent = dailyPlanPurpose === 'template'
      ? '编排模板内容'
      : '编排任务';
  }
  if (dailyPlanTableIntro) {
    dailyPlanTableIntro.textContent = '';
    dailyPlanTableIntro.classList.add('hidden');
  }
  const creatingTemplate = dailyPlanPurpose === 'template';
  dailyPlanDateToolbar.hidden = creatingTemplate;
  newTemplateName.closest('label').hidden = !creatingTemplate;
  newTemplateName.value = '';
  saveDailyPlanTableButton.textContent = creatingTemplate ? '保存模板' : '确定安排';
  if (dailyPlanImportNotice) {
    dailyPlanImportNotice.textContent = '';
    dailyPlanImportNotice.classList.add('hidden');
    dailyPlanImportNotice.classList.remove('is-error');
  }
  clearDailyPlanValidationMessage();
  const defaultDate = taskDateFilter.value || formatLocalDate(currentEffectiveNow);
  dailyPlanRangeMode = 'date';
  dailyPlanCustomRangeInitialized = false;
  setDateInputValue(dailyPlanDate, defaultDate);
  setDateInputValue(dailyPlanStartDate, defaultDate);
  setDateInputValue(dailyPlanEndDate, defaultDate);
  if (dailyPlanWeekPeriod) dailyPlanWeekPeriod.value = 'current';
  setSelectedDailyPlanWeekdays([String(parseLocalDate(defaultDate)?.getDay() ?? 1)]);
  syncDailyPlanDateMode();
  dailyPlanTableBody.innerHTML = '';
  clearDailyPlanVoiceParsedState({ clearText: true });
  if (creatingTemplate) addDailyPlanRow();
  else for (const range of ['09:00-11:30', '14:00-17:30']) {
    const row = addDailyPlanRow(range);
    row.dataset.example = 'true';
    const keep = () => { delete row.dataset.example; };
    row.addEventListener('input', keep, { once: true });
    row.addEventListener('change', keep, { capture: true, once: true });
  }
  dailyPlanVoiceCanceled = false;
  dailyPlanVoiceFinalReceived = false;
  setDailyPlanVoiceControls('idle');
  setDailyPlanVoiceStatus('尚未开始语音识别。');
  setDailyPlanVoicePageVisible(false);
  if (shouldEmbed) {
    mountCreateTaskCard(dailyPlanView, dailyPlanModalCard);
    dailyPlanEmbedded = true;
    dailyPlanTableModal.classList.add('hidden');
  } else {
    dailyPlanEmbedded = false;
    dailyPlanTableModal.classList.remove('hidden');
  }
  requestAnimationFrame(() => creatingTemplate ? newTemplateName.focus() : focusDailyPlanGridCell(0, 1));
}

function closeDailyPlanTableModal() {
  if (createTaskWorkbenchCard.inert) return;
  const embedded = dailyPlanEmbedded;
  const template = dailyPlanPurpose === 'template';
  if (dailyPlanVoiceRecording) void cancelDailyPlanVoiceInput();
  setDailyPlanVoicePageVisible(false);
  dailyPlanTableModal.classList.add('hidden');
  dailyPlanPurpose = 'tasks';
  dailyPlanEmbedded = false;
  if (embedded && template) openTemplateLibrary();
  else if (embedded) closeTemplateMenuModal();
}

function openDailyPlanVoicePage() {
  setDailyPlanVoicePageVisible(true);
  if (dailyPlanModalCard) dailyPlanModalCard.scrollTop = 0;
}

function closeDailyPlanVoicePage() {
  if (dailyPlanVoiceRecording) void cancelDailyPlanVoiceInput();
  setDailyPlanVoicePageVisible(false);
  if (dailyPlanModalCard) dailyPlanModalCard.scrollTop = 0;
}

function setDailyPlanVoicePageVisible(visible) {
  if (dailyPlanLaunchPanel) dailyPlanLaunchPanel.classList.toggle('hidden', visible);
  if (dailyPlanVoicePage) dailyPlanVoicePage.classList.toggle('hidden', !visible);
}

async function toggleDailyPlanVoiceInput() {
  if (dailyPlanVoiceRecording) {
    await stopDailyPlanVoiceInput();
    return;
  }
  await startDailyPlanVoiceInput();
}

async function startDailyPlanVoiceInput() {
  if (JournalVoice.busy() || asrTestRecording || microphoneTestRecording) {
    setDailyPlanVoiceStatus('请先停止其他正在使用麦克风的操作。', true);
    return;
  }
  try {
    const modelStatus = ensureAsrSuccess(await getAsrTestApi().getModelStatus());
    if (modelStatus.state === 'downloading' || asrModelDownloadInFlight) {
      setDailyPlanVoiceStatus('模型正在下载中，具体进度可到设置页查看。', 'warning');
      return;
    }
  } catch (error) {
    setDailyPlanVoiceStatus(describeDailyPlanVoiceError(error), true);
    return;
  }

  clearDailyPlanVoiceParsedState({ clearText: true });
  dailyPlanVoiceCanceled = false;
  dailyPlanVoiceFinalReceived = false;
  dailyPlanVoiceProcessing = false;
  dailyPlanVoiceWarningActive = false;
  dailyPlanVoiceCapturedSeconds = 0;
  dailyPlanVoiceDecodedSeconds = 0;
  dailyPlanVoiceDecodeRealtimeFactor = 0;
  dailyPlanVoiceConversionStartedAt = 0;
  clearDailyPlanVoiceTimer({ hide: true });
  setDailyPlanVoiceControls('starting');
  setDailyPlanVoiceStatus('正在加载本地语音识别器…');
  let serviceStarted = false;
  try {
    const api = getAsrTestApi();
    const modelStatus = ensureAsrSuccess(await api.getModelStatus());
    const needsModelInstallation = !modelStatus.isReady;
    if (needsModelInstallation) {
      setDailyPlanVoiceStatus('模型正在下载中，具体进度可到设置页查看。', 'warning');
    }
    const initialization = await initializeAsrForUse(api);
    if (needsModelInstallation) {
      setDailyPlanVoiceControls('idle');
      setDailyPlanVoiceStatus('模型已安装。请再次点击“开始录音”进行语音创建任务。');
      return;
    }
    await ensureDailyPlanVoiceCapture(initialization.sampleRate, api);
    const startResult = await api.start();
    ensureAsrSuccess(startResult);
    serviceStarted = true;

    await dailyPlanVoiceCapture.start();
    dailyPlanVoiceRecording = true;
    startDailyPlanVoiceDurationTimers(startResult.maxRecordingDurationSeconds || 90);
    startDailyPlanVoiceRecordingTimer(startResult.maxRecordingDurationSeconds || 90);
    setDailyPlanVoiceControls('recording');
    setDailyPlanVoiceStatus(`正在录音。VAD 已开启，单次最长 ${startResult.maxRecordingDurationSeconds || 90} 秒。建议按“开始时间到结束时间，任务标题，具体任务内容”的格式描述。`);
  } catch (error) {
    dailyPlanVoiceCanceled = true;
    if (serviceStarted) {
      try {
        await getAsrTestApi().cancel();
      } catch (cancelError) {
        // Preserve the useful original error below.
      }
    }
    await stopDailyPlanVoiceCapture();
    dailyPlanVoiceRecording = false;
    setDailyPlanVoiceControls('idle');
    setDailyPlanVoiceStatus(describeDailyPlanVoiceError(error), true);
    stopDailyPlanVoiceDurationTimers();
    clearDailyPlanVoiceTimer({ hide: true });
  }
}

async function stopDailyPlanVoiceInput({ automatic = false } = {}) {
  if (!dailyPlanVoiceRecording || dailyPlanVoiceProcessing) return;
  dailyPlanVoiceProcessing = true;
  stopDailyPlanVoiceDurationTimers();
  startDailyPlanVoiceConversionTimer();
  setDailyPlanVoiceControls('processing');
  setDailyPlanVoiceStatus('已结束本次录制，正在转成文字…');
  try {
    // Stop immediately releases the media tracks; the ASR worker only drains
    // PCM that was already captured before this point.
    await stopDailyPlanVoiceCapture();
    const result = await getAsrTestApi().stop();
    ensureAsrSuccess(result);
    if (!dailyPlanVoiceCanceled && !dailyPlanVoiceFinalReceived && dailyPlanVoiceText) {
      dailyPlanVoiceText.value = result.finalText || '';
      dailyPlanVoiceFinalReceived = true;
    }
    finishDailyPlanVoiceConversionTimer();
    setDailyPlanVoiceStatus(automatic
      ? '已结束录制，识别文字已显示。'
      : '识别完成。请检查并编辑原始文字，确认解析后点击“创建任务”保存。');
  } catch (error) {
    clearDailyPlanVoiceTimer({ hide: true });
    setDailyPlanVoiceStatus(describeDailyPlanVoiceError(error), true);
  } finally {
    dailyPlanVoiceRecording = false;
    dailyPlanVoiceProcessing = false;
    stopDailyPlanVoiceDurationTimers();
    setDailyPlanVoiceControls('idle');
  }
}

async function cancelDailyPlanVoiceInput() {
  if (!dailyPlanVoiceRecording) return;
  dailyPlanVoiceCanceled = true;
  dailyPlanVoiceProcessing = true;
  stopDailyPlanVoiceDurationTimers();
  clearDailyPlanVoiceTimer({ hide: true });
  setDailyPlanVoiceControls('processing');
  setDailyPlanVoiceStatus('正在取消本次录音…');
  try {
    await stopDailyPlanVoiceCapture();
    const result = await getAsrTestApi().cancel();
    ensureAsrSuccess(result);
    setDailyPlanVoiceStatus('已取消本次录音。');
  } catch (error) {
    setDailyPlanVoiceStatus(describeDailyPlanVoiceError(error), true);
  } finally {
    dailyPlanVoiceRecording = false;
    dailyPlanVoiceProcessing = false;
    stopDailyPlanVoiceDurationTimers();
    setDailyPlanVoiceControls('idle');
  }
}

async function ensureDailyPlanVoiceCapture(sampleRate, api) {
  if (!window.RizhiAsrAudioCapture || !window.RizhiAsrAudioCapture.AudioCapture) {
    throw new Error('未能加载本地音频采集模块。');
  }
  if (dailyPlanVoiceCapture && dailyPlanVoiceCapture.sampleRate !== sampleRate) {
    await dailyPlanVoiceCapture.dispose();
    dailyPlanVoiceCapture = null;
  }
  if (!dailyPlanVoiceCapture) {
    dailyPlanVoiceCapture = new window.RizhiAsrAudioCapture.AudioCapture({
      sampleRate,
      deviceId: getSelectedAudioInputDeviceId()
    });
    dailyPlanVoiceCaptureUnsubscribe = dailyPlanVoiceCapture.onAudioFrame((frame) => {
      if (frame.error) {
        setDailyPlanVoiceStatus(describeDailyPlanVoiceError(frame.error), true);
        return;
      }
      try {
      dailyPlanVoiceCapturedSeconds += frame.samples.length / frame.sampleRate;
        api.sendAudioFrame(frame.sampleRate, frame.samples);
      } catch (error) {
        setDailyPlanVoiceStatus(describeDailyPlanVoiceError(error), true);
      }
    });
  } else {
    dailyPlanVoiceCapture.setDeviceId(getSelectedAudioInputDeviceId());
  }
  await dailyPlanVoiceCapture.initialize();
}

async function stopDailyPlanVoiceCapture() {
  if (dailyPlanVoiceCapture) await dailyPlanVoiceCapture.stop();
}


function startDailyPlanVoiceDurationTimers(maxDurationSeconds) {
  stopDailyPlanVoiceDurationTimers();
  const timers = scheduleVoiceDurationTimers(maxDurationSeconds, {
    isRecording: () => dailyPlanVoiceRecording && !dailyPlanVoiceProcessing,
    onWarning: () => {
      dailyPlanVoiceWarningActive = true;
      setDailyPlanVoiceStatus('还有 10 秒录制时间，请准备结束本段录音。', 'warning');
      playJournalVoiceWarningTone(dailyPlanVoiceCapture);
    },
    onMaximum: () => void stopDailyPlanVoiceInput({ automatic: true })
  });
  dailyPlanVoiceWarningTimer = timers.warningTimer;
  dailyPlanVoiceMaximumTimer = timers.maximumTimer;
}

function stopDailyPlanVoiceDurationTimers() {
  if (dailyPlanVoiceWarningTimer) window.clearTimeout(dailyPlanVoiceWarningTimer);
  if (dailyPlanVoiceMaximumTimer) window.clearTimeout(dailyPlanVoiceMaximumTimer);
  dailyPlanVoiceWarningTimer = null;
  dailyPlanVoiceMaximumTimer = null;
  dailyPlanVoiceWarningActive = false;
}

function setDailyPlanVoiceTimer(text, hidden = false) {
  if (!dailyPlanVoiceTimer) return;
  dailyPlanVoiceTimer.textContent = text;
  dailyPlanVoiceTimer.classList.toggle('hidden', hidden);
}

function clearDailyPlanVoiceTimer({ hide = false } = {}) {
  if (dailyPlanVoiceTimerInterval) window.clearInterval(dailyPlanVoiceTimerInterval);
  dailyPlanVoiceTimerInterval = null;
  if (hide) setDailyPlanVoiceTimer('', true);
}

function startDailyPlanVoiceRecordingTimer(maxDurationSeconds) {
  clearDailyPlanVoiceTimer({ hide: true });
  dailyPlanVoiceRecordingStartedAt = Date.now();
  const maxSeconds = Math.max(1, Number(maxDurationSeconds) || 90);
  const render = () => {
    const elapsed = (Date.now() - dailyPlanVoiceRecordingStartedAt) / 1000;
    setDailyPlanVoiceTimer(
      `录音 ${formatVoiceDuration(elapsed)} / ${formatVoiceDuration(maxSeconds)}（剩余 ${formatVoiceDuration(maxSeconds - elapsed)}）`
    );
  };
  render();
  dailyPlanVoiceTimerInterval = window.setInterval(render, 250);
}

function startDailyPlanVoiceConversionTimer() {
  clearDailyPlanVoiceTimer();
  dailyPlanVoiceConversionStartedAt = Date.now();
  const pendingAudioSeconds = Math.max(0.5, dailyPlanVoiceCapturedSeconds - dailyPlanVoiceDecodedSeconds);
  const realtimeFactor = dailyPlanVoiceDecodeRealtimeFactor || 1.2;
  const estimatedSeconds = Math.max(1, Math.ceil(pendingAudioSeconds * realtimeFactor));
  const render = () => {
    const elapsed = (Date.now() - dailyPlanVoiceConversionStartedAt) / 1000;
    const remaining = estimatedSeconds - elapsed;
    const suffix = remaining > 0 ? `预计剩余 ${formatVoiceDuration(remaining)}` : '正在完成最后一段';
    setDailyPlanVoiceTimer(`转换 ${formatVoiceDuration(elapsed)}（${suffix}）`);
  };
  render();
  dailyPlanVoiceTimerInterval = window.setInterval(render, 250);
}

function finishDailyPlanVoiceConversionTimer() {
  if (!dailyPlanVoiceConversionStartedAt) return;
  const elapsed = (Date.now() - dailyPlanVoiceConversionStartedAt) / 1000;
  clearDailyPlanVoiceTimer();
  setDailyPlanVoiceTimer(`转换完成，耗时 ${formatVoiceDuration(elapsed)}`);
  dailyPlanVoiceConversionStartedAt = 0;
}

function updateDailyPlanVoiceDecodeEstimate(payload) {
  const segmentSeconds = Number(payload && payload.segmentDurationSeconds);
  const decodeMilliseconds = Number(payload && payload.decodeElapsedMs);
  if (!(segmentSeconds > 0) || !(decodeMilliseconds >= 0)) return;
  dailyPlanVoiceDecodedSeconds += segmentSeconds;
  const observedFactor = decodeMilliseconds / (segmentSeconds * 1000);
  dailyPlanVoiceDecodeRealtimeFactor = dailyPlanVoiceDecodeRealtimeFactor > 0
    ? dailyPlanVoiceDecodeRealtimeFactor * 0.7 + observedFactor * 0.3
    : observedFactor;
}
function setDailyPlanVoiceControls(state) {
  if (!dailyPlanVoiceStartButton || !dailyPlanVoiceCancelButton) return;
  if (state === 'recording') {
    dailyPlanVoiceStartButton.disabled = false;
    dailyPlanVoiceStartButton.textContent = '● 正在录音，点击停止';
    dailyPlanVoiceCancelButton.classList.remove('hidden');
    dailyPlanVoiceCancelButton.disabled = false;
    return;
  }
  if (state === 'starting' || state === 'processing') {
    dailyPlanVoiceStartButton.disabled = true;
    dailyPlanVoiceStartButton.textContent = state === 'processing' ? '正在识别…' : '正在准备…';
    dailyPlanVoiceCancelButton.classList.toggle('hidden', state === 'starting');
    dailyPlanVoiceCancelButton.disabled = true;
    return;
  }
  dailyPlanVoiceStartButton.disabled = false;
  dailyPlanVoiceStartButton.textContent = '开始录音';
  dailyPlanVoiceCancelButton.disabled = false;
  dailyPlanVoiceCancelButton.classList.add('hidden');
}

function setDailyPlanVoiceStatus(message, state = '') {
  if (!dailyPlanVoiceStatus) return;
  dailyPlanVoiceStatus.textContent = message;
  const normalizedState = state === true ? 'error' : state;
  dailyPlanVoiceStatus.classList.toggle('is-error', normalizedState === 'error');
  dailyPlanVoiceStatus.classList.toggle('is-warning', normalizedState === 'warning');
}

function describeDailyPlanVoiceError(error) {
  if (error && error.code === 'ASR_MODEL_DOWNLOADING') return '模型正在下载中，请稍后使用。';
  if (error && error.code === 'ASR_MODEL_DOWNLOAD_CANCELED') return '已取消模型下载。需要时可再次点击“开始录音”。';
  if (error && error.code === 'MIC_PERMISSION_DENIED') return `无法开始语音创建任务：${error.message}`;
  if (error && error.code === 'MIC_DEVICE_NOT_FOUND') return `无法开始语音创建任务：${error.message}`;
  return `语音创建任务失败：${error && error.message ? error.message : String(error)}`;
}

async function confirmDailyPlanVoiceText() {
  const text = clean(dailyPlanVoiceText && dailyPlanVoiceText.value);
  if (!text) {
    clearDailyPlanVoiceParsedState();
    setDailyPlanVoiceStatus('当前没有可解析的识别文字。', true);
    return;
  }

  dailyPlanVoiceConfirmButton.disabled = true;
  if (dailyPlanVoiceApplyButton) dailyPlanVoiceApplyButton.disabled = true;
  setDailyPlanVoiceStatus('正在本地解析文字…');
  try {
    let candidates = parseStructuredDailyPlanVoiceText(text);
    if (!candidates) {
      if (!window.whbr || typeof window.whbr.parseTaskText !== 'function') {
        throw new Error('本地任务解析器不可用，请重新启动应用。');
      }
      const response = await window.whbr.parseTaskText(
        text,
        getDailyPlanVoiceReferenceDate(),
        taskCategories().map((category) => category.name)
      );
      if (!response || !response.ok || !response.result) {
        throw new Error(response && response.error && response.error.message ? response.error.message : '本地任务解析失败。');
      }
      candidates = Array.isArray(response.result.tasks)
        ? response.result.tasks.map(normalizeDailyPlanVoiceCandidate)
        : [];
    }
    if (candidates.length === 0) {
      clearDailyPlanVoiceParsedState();
      setDailyPlanVoiceStatus('未识别到完整时间段。请补充“几点到几点”的表达后重新解析。', true);
      return;
    }

    const parsedText = candidates.map(formatDailyPlanVoiceCandidate).join('\n');
    dailyPlanVoiceParsedCandidates = candidates;
    dailyPlanVoiceParsedText = parsedText;
    dailyPlanVoiceText.value = parsedText;

    const invalidLines = candidates
      .map((candidate, index) => ({
        line: index + 1,
        missing: requiredDailyPlanVoiceCandidateFields(candidate)
      }))
      .filter((item) => item.missing.length > 0);

    if (invalidLines.length) {
      const summary = invalidLines
        .map((item) => `第 ${item.line} 行缺少${item.missing.map(dailyPlanVoiceFieldLabel).join('、')}`)
        .join('；');
      setDailyPlanVoiceStatus(`${summary}。请修改文字后重新解析。`, true);
      return;
    }

    setDailyPlanVoiceStatus(`已解析出 ${candidates.length} 条任务。确认文本无误后点击“确定”回填创建任务页。`);
  } catch (error) {
    clearDailyPlanVoiceParsedState();
    setDailyPlanVoiceStatus(`任务解析失败：${error && error.message ? error.message : String(error)}`, true);
  } finally {
    dailyPlanVoiceConfirmButton.disabled = false;
    if (dailyPlanVoiceApplyButton) dailyPlanVoiceApplyButton.disabled = false;
  }
}

function getDailyPlanVoiceReferenceDate() {
  return selectedDailyPlanDates()[0] || (dailyPlanDate && dailyPlanDate.value) || '';
}

function normalizeDailyPlanVoiceCandidate(task = {}) {
  const category = taskCategoryFromInput(task.typeId || task.type);
  return {
    startTime: clean(task.startTime),
    endTime: clean(task.endTime),
    title: clean(task.title),
    details: clean(task.details),
    typeId: category ? category.id : '',
    type: category ? category.name : ''
  };
}

function parseStructuredDailyPlanVoiceText(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return null;

  const pattern = /^起始时间[：:]\s*(.*?)\s*[，,]\s*结束时间[：:]\s*(.*?)\s*[，,]\s*任务[：:]\s*(.*?)\s*[，,]\s*具体内容[：:]\s*(.*?)\s*[，,]\s*类型[：:]\s*(.*?)\s*$/;
  const candidates = [];
  for (const line of lines) {
    const match = line.match(pattern);
    if (!match) return null;
    candidates.push(normalizeDailyPlanVoiceCandidate({
      startTime: match[1],
      endTime: match[2],
      title: match[3],
      details: match[4],
      type: match[5]
    }));
  }
  return candidates;
}

function formatDailyPlanVoiceCandidate(candidate) {
  const inlineText = (value) => clean(value).replace(/[\r\n]+/g, ' ');
  return [
    `起始时间：${inlineText(candidate.startTime)}`,
    `结束时间：${inlineText(candidate.endTime)}`,
    `任务：${inlineText(candidate.title)}`,
    `具体内容：${inlineText(candidate.details)}`,
    `类型：${inlineText(candidate.type)}`
  ].join('，');
}

function requiredDailyPlanVoiceCandidateFields(candidate) {
  const missing = [];
  if (!candidate.startTime) missing.push('startTime');
  if (!candidate.endTime) missing.push('endTime');
  if (!candidate.title) missing.push('title');
  if (!taskCategoryFromInput(candidate.typeId || candidate.type)) missing.push('type');
  const range = extractTimeRangeFromInput(`${candidate.startTime}-${candidate.endTime}`);
  if (candidate.startTime && candidate.endTime && !range) missing.push('startTime', 'endTime');
  return Array.from(new Set(missing));
}

function dailyPlanVoiceFieldLabel(field) {
  return {
    startTime: '起始时间',
    endTime: '结束时间',
    title: '任务',
    type: '类型'
  }[field] || field;
}

function invalidateDailyPlanVoiceParse() {
  if (dailyPlanVoiceParsedCandidates.length === 0) return;
  if (dailyPlanVoiceText && dailyPlanVoiceText.value === dailyPlanVoiceParsedText) return;
  dailyPlanVoiceParsedCandidates = [];
  dailyPlanVoiceParsedText = '';
  setDailyPlanVoiceStatus('文字已修改，请重新点击“解析”后再确定。', 'warning');
}

function applyDailyPlanVoiceTasks() {
  if (dailyPlanVoiceParsedCandidates.length === 0 || !dailyPlanVoiceParsedText) {
    setDailyPlanVoiceStatus('请先点击“解析”，解析成功后才能确定。', true);
    return;
  }

  if (!dailyPlanVoiceText || dailyPlanVoiceText.value !== dailyPlanVoiceParsedText) {
    invalidateDailyPlanVoiceParse();
    setDailyPlanVoiceStatus('解析后的文字已被修改，请重新解析后再确定。', true);
    return;
  }

  const invalidLines = dailyPlanVoiceParsedCandidates
    .map((candidate, index) => ({
      line: index + 1,
      missing: requiredDailyPlanVoiceCandidateFields(candidate)
    }))
    .filter((item) => item.missing.length > 0);
  if (invalidLines.length) {
    setDailyPlanVoiceStatus('解析结果存在缺少时间、任务或类型的行，请修改后重新解析。', true);
    return;
  }

  removeUnusedPlanRows();
  dailyPlanVoiceParsedCandidates.forEach((candidate) => {
    addDailyPlanRow(`${candidate.startTime}-${candidate.endTime}`, {
      title: candidate.title,
      planDetails: candidate.details,
      typeId: candidate.typeId,
      type: candidate.type
    });
  });

  const count = dailyPlanVoiceParsedCandidates.length;
  clearDailyPlanValidationMessage();
  clearDailyPlanVoiceParsedState({ clearText: true });
  setDailyPlanVoiceStatus('尚未开始语音识别。');
  closeDailyPlanVoicePage();
  setStatus(dailyPlanPurpose === 'template'
    ? `已填入 ${count} 条任务，请核对后为模板命名。`
    : `已将 ${count} 条语音解析结果填入创建任务列表，请核对后点击“确定安排”。`, 'hidden');
}

async function importDailyPlanFile() {
  if (!window.whbr?.selectDailyPlanImport) {
    setDailyPlanImportNotice('当前版本无法调用文件导入。', true);
    return;
  }

  const targetDate = selectedDailyPlanDates()[0] || formatLocalDate(currentEffectiveNow);
  dailyPlanImportButton.disabled = true;
  setDailyPlanImportNotice('正在读取并识别表格…');

  try {
    const result = await window.whbr.selectDailyPlanImport({ targetDate });
    if (!result || result.canceled) {
      setDailyPlanImportNotice('');
      return;
    }
    if (!Array.isArray(result.candidates) || result.candidates.length === 0) {
      setDailyPlanImportNotice(result.message || '没有识别到可导入的时间段和任务名称。', true);
      return;
    }

    if (dailyPlanRangeMode === 'date' && result.selectedDate && result.selectedDate !== targetDate) {
      if (!Array.from(dailyPlanTableBody.rows).every(isUnusedPlanRow)) {
        setDailyPlanImportNotice('文件中的日期为 ' + result.selectedDate + '，与当前编排日期不同。已保留表格内容，请先核对日期。', true);
        return;
      }
      setDateInputValue(dailyPlanDate, result.selectedDate);
    }

    removeUnusedPlanRows();

    result.candidates.forEach((candidate) => {
      const category = taskCategoryFromInput(candidate.category);
      addDailyPlanRow(`${candidate.startTime}-${candidate.endTime}`, {
        title: candidate.title,
        planDetails: candidate.details,
        typeId: category?.id || defaultTaskCategory()?.id || ''
      });
    });

    clearDailyPlanValidationMessage();
    const source = result.fileName ? `《${result.fileName}》` : '文件';
    const nextStep = dailyPlanPurpose === 'template'
      ? '请核对后为模板命名。'
      : '请核对后点击“确定安排”。';
    const recognitionMessage = result.message ? `${result.message} ` : '';
    setDailyPlanImportNotice(`已从${source}预填 ${result.candidates.length} 条任务。${recognitionMessage}${nextStep}`);
    focusDailyPlanGridCell(Math.max(0, dailyPlanTableBody.querySelectorAll('tr').length - result.candidates.length), 0);
  } catch (error) {
    setDailyPlanImportNotice(`导入失败：${error.message || '无法读取该文件。'}`, true);
  } finally {
    dailyPlanImportButton.disabled = false;
  }
}

function setDailyPlanImportNotice(message, isError = false) {
  if (!dailyPlanImportNotice) return;
  dailyPlanImportNotice.textContent = message;
  dailyPlanImportNotice.classList.toggle('hidden', !message);
  dailyPlanImportNotice.classList.toggle('is-error', Boolean(isError && message));
}

function clearDailyPlanVoiceParsedState(options = {}) {
  dailyPlanVoiceParsedCandidates = [];
  dailyPlanVoiceParsedText = '';
  if (options.clearText && dailyPlanVoiceText) dailyPlanVoiceText.value = '';
}

function addDailyPlanRow(timeRange = '', values = {}) {
  const row = document.createElement('tr');
  const parsedRange = extractTimeRangeFromInput(timeRange);
  const startTime = clean(values.startTime) || (parsedRange && parsedRange.startTime) || '';
  const endTime = clean(values.endTime) || (parsedRange && parsedRange.endTime) || '';

  const timeCell = document.createElement('td');
  timeCell.className = 'daily-plan-time-cell';
  const timeRangeEditor = document.createElement('div');
  timeRangeEditor.className = 'daily-plan-time-range-editor';
  const startTimeField = document.createElement('label');
  startTimeField.className = 'daily-plan-inline-field';
  const startTimeLabel = document.createElement('span');
  startTimeLabel.textContent = '开始';
  const startTimeInput = createDailyPlanClockInput(startTime, '开始时间');
  startTimeInput.dataset.dailyPlanTime = 'start';
  startTimeField.append(startTimeLabel, startTimeInput);

  const timeSeparator = document.createElement('span');
  timeSeparator.className = 'daily-plan-time-separator';
  timeSeparator.textContent = '至';
  const endTimeField = document.createElement('label');
  endTimeField.className = 'daily-plan-inline-field';
  const endTimeLabel = document.createElement('span');
  endTimeLabel.textContent = '结束';
  const endTimeControl = document.createElement('span');
  endTimeControl.className = 'daily-plan-end-time-control';
  const endTimeInput = createDailyPlanClockInput(endTime, '结束时间');
  endTimeInput.dataset.dailyPlanTime = 'end';
  const nextDayHint = document.createElement('span');
  nextDayHint.className = 'daily-plan-next-day-hint hidden';
  nextDayHint.textContent = '次日';
  endTimeControl.append(endTimeInput, nextDayHint);
  endTimeField.append(endTimeLabel, endTimeControl);
  timeRangeEditor.append(startTimeField, timeSeparator, endTimeField);
  timeCell.appendChild(timeRangeEditor);
  const syncNextDayHint = () => {
    const start = dailyPlanClockValue(startTimeInput);
    const end = dailyPlanClockValue(endTimeInput);
    const crossesMidnight = start && end && !isAllDayRange(start, end) && timeToMinutes(end) < timeToMinutes(start);
    nextDayHint.classList.toggle('hidden', !crossesMidnight);
    endTimeInput.setAttribute('aria-label', crossesMidnight ? `结束时间，次日 ${end}` : `结束时间，当前 ${end || '未设置'}`);
  };
  startTimeInput.addEventListener('change', syncNextDayHint);
  endTimeInput.addEventListener('change', syncNextDayHint);
  startTimeInput.addEventListener('change', clearDailyPlanValidationMessage);
  endTimeInput.addEventListener('change', clearDailyPlanValidationMessage);
  syncNextDayHint();

  const contentCell = document.createElement('td');
  contentCell.className = 'daily-plan-content-cell';
  const contentEditor = document.createElement('div');
  contentEditor.className = 'daily-plan-content-editor';
  const titleField = document.createElement('label');
  titleField.className = 'daily-plan-content-field daily-plan-title-field';
  const titleLabel = document.createElement('span');
  titleLabel.textContent = '任务';
  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.className = 'daily-plan-title-input';
  titleInput.placeholder = '做什么事';
  titleInput.value = clean(values.title);
  titleInput.setAttribute('aria-label', '任务');
  titleInput.addEventListener('input', () => {
    titleInput.classList.remove('time-invalid');
    titleInput.setAttribute('aria-invalid', 'false');
    clearDailyPlanValidationMessage();
  });
  titleInput.addEventListener('keydown', handleDailyPlanGridKeydown);
  titleField.append(titleLabel, titleInput);

  const planField = document.createElement('label');
  planField.className = 'daily-plan-content-field daily-plan-details-field';
  const planLabel = document.createElement('span');
  planLabel.textContent = '详情';
  const planInput = document.createElement('input');
  planInput.type = 'text';
  planInput.className = 'daily-plan-details-input';
  planInput.placeholder = '具体要做什么，可不填';
  planInput.value = clean(values.planDetails);
  planInput.setAttribute('aria-label', '具体内容');
  planInput.addEventListener('input', clearDailyPlanValidationMessage);
  planInput.addEventListener('keydown', handleDailyPlanGridKeydown);
  planField.append(planLabel, planInput);
  contentEditor.append(titleField, planField);
  contentCell.appendChild(contentEditor);

  const typeCell = document.createElement('td');
  typeCell.className = 'daily-plan-type-cell';
  const typeSelect = createTypeSelect(values.typeId || values.type || newTaskCategory(dailyPlanDate.value)?.id);
  typeSelect.addEventListener('change', clearDailyPlanValidationMessage);
  typeSelect.addEventListener('keydown', handleDailyPlanGridKeydown);
  typeCell.appendChild(typeSelect);

  const actionCell = document.createElement('td');
  actionCell.className = 'row-action-cell';
  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-table-row';
  deleteButton.textContent = '×';
  deleteButton.setAttribute('aria-label', '删除这一条任务');
  deleteButton.title = '删除这一条任务';
  deleteButton.addEventListener('click', () => {
    if (activeTaskTimePicker && row.contains(activeTaskTimePicker.anchor)) closeTaskTimePicker();
    row.remove();
    clearDailyPlanValidationMessage();
  });
  deleteButton.addEventListener('keydown', handleDailyPlanGridKeydown);
  actionCell.appendChild(deleteButton);

  row.append(timeCell, contentCell, typeCell, actionCell);
  dailyPlanTableBody.appendChild(row);
  return row;
}

function createDailyPlanClockInput(value, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'daily-plan-clock-input task-time-button';
  const normalized = timeToMinutes(value) === null ? '' : normalizeTime(value);
  button.dataset.time = normalized;
  button.textContent = normalized || '--:--';
  button.setAttribute('aria-label', `${label}，当前 ${normalized || '未设置'}`);
  button.title = `点击选择${label}`;
  button.addEventListener('click', () => {
    openTaskTimePicker(button, '', '', dailyPlanClockValue(button), label, {
      onConfirm: (nextValue) => {
        button.dataset.time = nextValue;
        button.textContent = nextValue;
        button.setAttribute('aria-label', `${label}，当前 ${nextValue}`);
        button.classList.remove('time-invalid');
        button.setAttribute('aria-invalid', 'false');
        button.dispatchEvent(new Event('change'));
      }
    });
  });
  button.addEventListener('keydown', handleDailyPlanGridKeydown);
  return button;
}

function dailyPlanClockValue(control) {
  return control?.dataset.time ? normalizeTime(control.dataset.time) : '';
}

function validateDailyPlanClockInput(control) {
  const value = dailyPlanClockValue(control);
  const valid = timeToMinutes(value) !== null;
  control.classList.toggle('time-invalid', !valid);
  control.setAttribute('aria-invalid', String(!valid));
  control.title = valid ? `点击修改时间：${value}` : '请点击选择时间。';
  return valid;
}

function handleDailyPlanGridKeydown(event) {
  const control = event.currentTarget;
  const row = control.closest('tr');
  if (!row) return;
  const columnIndex = Array.from(row.cells).findIndex((cell) => cell.contains(control));
  if (columnIndex < 0) return;

  if (control instanceof HTMLSelectElement) {
    if (event.key === 'Enter') {
      window.setTimeout(() => focusDailyPlanGridCell(dailyPlanRowIndex(row), columnIndex + 1), 0);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      focusDailyPlanGridCell(dailyPlanRowIndex(row), columnIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
    return;
  }

  if (control instanceof HTMLButtonElement) {
    if (event.key === 'Enter') {
      event.preventDefault();
      control.click();
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusDailyPlanGridCell(dailyPlanRowIndex(row), columnIndex - 1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      focusDailyPlanGridCell(dailyPlanRowIndex(row) + (event.key === 'ArrowUp' ? -1 : 1), columnIndex);
    }
    return;
  }

  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    focusDailyPlanGridCell(dailyPlanRowIndex(row) + (event.key === 'ArrowUp' ? -1 : 1), columnIndex);
    return;
  }

  const atLeftEdge = control.selectionStart === 0 && control.selectionEnd === 0;
  const atRightEdge = control.selectionStart === control.value.length && control.selectionEnd === control.value.length;
  if (event.key === 'ArrowLeft' && atLeftEdge) {
    event.preventDefault();
    focusDailyPlanGridCell(dailyPlanRowIndex(row), columnIndex - 1);
  } else if (event.key === 'ArrowRight' && atRightEdge) {
    event.preventDefault();
    focusDailyPlanGridCell(dailyPlanRowIndex(row), columnIndex + 1);
  }
}

function dailyPlanRowIndex(row) {
  return Array.from(dailyPlanTableBody.querySelectorAll('tr')).indexOf(row);
}

function focusDailyPlanGridCell(rowIndex, columnIndex) {
  const rows = Array.from(dailyPlanTableBody.querySelectorAll('tr'));
  const row = rows[rowIndex];
  if (!row || columnIndex < 0 || columnIndex >= row.cells.length) return;
  const control = row.cells[columnIndex].querySelector('input, select, button');
  if (!control) return;

  control.focus();
  if (control instanceof HTMLInputElement) {
    control.select();
  } else if (control instanceof HTMLSelectElement) {
    try {
      if (typeof control.showPicker === 'function') control.showPicker();
      else control.click();
    } catch (error) {
      control.click();
    }
  }
}

function setDailyPlanRangeMode(mode) {
  const nextMode = mode === 'weekday' ? 'weekday' : 'date';
  if (dailyPlanRangeMode === nextMode) return;
  dailyPlanRangeMode = nextMode;
  if (nextMode === 'weekday' && selectedDailyPlanWeekdays().length === 0) {
    const referenceDate = normalizeDate(dailyPlanDate?.value) || taskDateFilter.value || formatLocalDate(currentEffectiveNow);
    setSelectedDailyPlanWeekdays([String(parseLocalDate(referenceDate)?.getDay() ?? 1)]);
  }
  syncDailyPlanDateMode();
  clearDailyPlanValidationMessage();
}

function toggleDailyPlanWeekday(button) {
  if (!button) return;
  const selected = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!selected));
  button.classList.toggle('is-selected', !selected);
  clearDailyPlanValidationMessage();
}

function handleDailyPlanWeekPeriodChange() {
  if (dailyPlanWeekPeriod?.value === 'custom' && !dailyPlanCustomRangeInitialized) {
    const reference = normalizeDate(dailyPlanDate?.value) || taskDateFilter.value || formatLocalDate(currentEffectiveNow);
    const weekStart = dailyPlanWeekStart(reference);
    setDateInputValue(dailyPlanStartDate, weekStart);
    setDateInputValue(dailyPlanEndDate, shiftDate(weekStart, 6));
    dailyPlanCustomRangeInitialized = true;
  }
  syncDailyPlanDateMode();
}

function selectedDailyPlanWeekdays() {
  return WEEKDAY_KEYS.filter((key) => dailyPlanWeekdayButtons.some((button) => (
    button.dataset.weekday === key && button.getAttribute('aria-pressed') === 'true'
  )));
}

function setSelectedDailyPlanWeekdays(weekdays) {
  const selected = new Set(normalizeTemplateWeekdays(weekdays));
  dailyPlanWeekdayButtons.forEach((button) => {
    const active = selected.has(button.dataset.weekday);
    button.setAttribute('aria-pressed', String(active));
    button.classList.toggle('is-selected', active);
  });
}

function syncDailyPlanDateMode() {
  const isTemplate = dailyPlanPurpose === 'template';
  const isWeekday = dailyPlanRangeMode === 'weekday';
  const customPeriod = !isTemplate && isWeekday && dailyPlanWeekPeriod?.value === 'custom';
  if (dailyPlanDateToolbar) dailyPlanDateToolbar.classList.toggle('is-template', isTemplate);
  if (dailyPlanScopeControl) dailyPlanScopeControl.classList.remove('hidden');
  if (dailyPlanSpecificDateButton) {
    dailyPlanSpecificDateButton.textContent = isTemplate ? '通用模板' : '指定日期';
    dailyPlanSpecificDateButton.classList.toggle('is-active', !isWeekday);
    dailyPlanSpecificDateButton.setAttribute('aria-pressed', String(!isWeekday));
  }
  if (dailyPlanWeekdayButton) {
    dailyPlanWeekdayButton.classList.toggle('is-active', isWeekday);
    dailyPlanWeekdayButton.setAttribute('aria-pressed', String(isWeekday));
  }
  const showSpecificDate = !isTemplate && !isWeekday;
  dailyPlanSingleDateRow.classList.toggle('hidden', !showSpecificDate);
  dailyPlanSingleDateRow.setAttribute('aria-hidden', String(!showSpecificDate));
  dailyPlanWeekdayPanel?.classList.toggle('hidden', !isWeekday);
  dailyPlanWeekdayPanel?.setAttribute('aria-hidden', String(!isWeekday));
  dailyPlanWeekPeriodField?.classList.toggle('hidden', isTemplate);
  dailyPlanRangeRow.classList.toggle('hidden', !customPeriod);
  dailyPlanRangeRow.setAttribute('aria-hidden', String(!customPeriod));

  if (showSpecificDate) {
    setDateInputValue(dailyPlanDate, dailyPlanDate.value || dailyPlanStartDate.value || taskDateFilter.value || formatLocalDate(currentEffectiveNow));
  }
  if (customPeriod) {
    const reference = dailyPlanDate.value || taskDateFilter.value || formatLocalDate(currentEffectiveNow);
    const weekStart = dailyPlanWeekStart(reference);
    setDateInputValue(dailyPlanStartDate, dailyPlanStartDate.value || weekStart);
    setDateInputValue(dailyPlanEndDate, dailyPlanEndDate.value || shiftDate(weekStart, 6));
    constrainDailyPlanEndDate();
  }
}

function dailyPlanWeekStart(value) {
  const date = parseLocalDate(value) || parseLocalDate(formatLocalDate(currentEffectiveNow));
  if (!date) return '';
  const offsetFromMonday = (date.getDay() + 6) % 7;
  return shiftDate(formatLocalDate(date), -offsetFromMonday);
}

function constrainDailyPlanEndDate() {
  if (!dailyPlanStartDate || !dailyPlanEndDate) return;
  const startDate = normalizeDate(dailyPlanStartDate.value);
  dailyPlanEndDate.min = startDate || '';
  if (startDate && normalizeDate(dailyPlanEndDate.value) && normalizeDate(dailyPlanEndDate.value) < startDate) {
    setDateInputValue(dailyPlanEndDate, startDate);
  }
}

function clearDailyPlanValidationMessage() {
  if (!dailyPlanValidationMessage) return;
  dailyPlanValidationMessage.textContent = '';
  dailyPlanValidationMessage.classList.add('hidden');
}

function showDailyPlanValidationMessage(message, control = null) {
  if (dailyPlanValidationMessage) {
    dailyPlanValidationMessage.textContent = message;
    dailyPlanValidationMessage.classList.remove('hidden');
    dailyPlanValidationMessage.scrollIntoView({ block: 'nearest' });
  }
  if (control && typeof control.focus === 'function') {
    requestAnimationFrame(() => control.focus());
  }
}

async function saveDailyPlanTable() {
  if (createTaskWorkbenchCard.inert) return;
  clearDailyPlanValidationMessage();
  const rowIssues = [];
  let firstInvalidControl = null;
  const planRows = Array.from(dailyPlanTableBody.querySelectorAll('tr'))
    .map((row, index) => {
      const startTimeInput = row.querySelector('[data-daily-plan-time="start"]');
      const endTimeInput = row.querySelector('[data-daily-plan-time="end"]');
      const titleInput = row.querySelector('.daily-plan-title-input');
      const planInput = row.querySelector('.daily-plan-details-input');
      const typeSelect = row.querySelector('select');
      const title = clean(titleInput.value);
      const planDetails = clean(planInput.value);
      if (!title && !planDetails) return null;

      const startTime = dailyPlanClockValue(startTimeInput);
      const endTime = dailyPlanClockValue(endTimeInput);
      const untimed = !startTime && !endTime;
      const validStart = untimed || validateDailyPlanClockInput(startTimeInput);
      const validEnd = untimed || validateDailyPlanClockInput(endTimeInput);
      titleInput.classList.toggle('time-invalid', !title);
      titleInput.setAttribute('aria-invalid', String(!title));
      if (!validStart || !validEnd || !title) {
        const missing = [];
        if (!title) missing.push('填写任务名称');
        if (!validStart) missing.push('选择开始时间');
        if (!validEnd) missing.push('选择结束时间');
        rowIssues.push(`第 ${index + 1} 行请${missing.join('、')}`);
        if (!firstInvalidControl) {
          firstInvalidControl = !title ? titleInput : !validStart ? startTimeInput : endTimeInput;
        }
        return null;
      }

      return {
        title,
        planDetails,
        startTime,
        endTime,
        typeId: typeSelect.value,
        index
      };
    })
    .filter(Boolean);

  if (rowIssues.length > 0) {
    showDailyPlanValidationMessage(`${rowIssues.join('；')}。完成后再继续。`, firstInvalidControl);
    return;
  }

  if (planRows.length === 0) {
    showDailyPlanValidationMessage('请至少填写一行任务名称。时段可以留空。', dailyPlanTableBody.querySelector('.daily-plan-title-input'));
    return;
  }

  if (dailyPlanPurpose === 'template') {
    const name = clean(newTemplateName.value);
    if (!name) {
      showDailyPlanValidationMessage('请给模板起个名字。', newTemplateName);
      return;
    }
    const items = planRows.map((planRow) => ({
      startTime: planRow.startTime,
      endTime: planRow.endTime,
      title: planRow.title,
      planDetails: planRow.planDetails,
      typeId: planRow.typeId,
      type: taskCategoryById(planRow.typeId)?.name || ''
    }));
    if (await saveTemplate(name, items)) closeDailyPlanTableModal();
    return;
  }

  if (dailyPlanRangeMode === 'weekday' && selectedDailyPlanWeekdays().length === 0) {
    showDailyPlanValidationMessage('请至少选择一个星期，再确定安排。', dailyPlanWeekdayButtons[0]);
    return;
  }
  const dates = selectedDailyPlanDates();
  if (dates.length === 0) {
    showDailyPlanValidationMessage('安排日期无效。请重新选择日期后再确认。', dailyPlanDate);
    return;
  }

  const orderCounters = new Map();
  const newTasks = [];
  dates.forEach((date) => {
    planRows.forEach((planRow) => {
      newTasks.push({
        id: `daily-${Date.now()}-${date}-${planRow.index}`,
        title: planRow.title,
        startTime: planRow.startTime,
        endTime: planRow.endTime,
        timeUnspecified: !planRow.startTime,
        date,
        weekday: weekdayFromDate(date),
        location: '',
        typeId: planRow.typeId,
        type: taskCategoryById(planRow.typeId)?.name || '',
        planDetails: planRow.planDetails,
        details: '',
        status: '未评价',
        rawText: '',
        sheetName: '手动安排',
        timeModel: START_DATE_TIME_MODEL,
        statusPolicy: AUTO_AFTER_END_STATUS_POLICY,
        order: nextOrderForDate(date, orderCounters) + planRow.index * 10,
        isDraft: false
      });
    });
  });

  const analysis = analyzeTaskBatch(newTasks);
  const dateLabel = dates.length === 1 ? dates[0] : `${dates[0]} 至 ${dates[dates.length - 1]}`;
  if (analysis.addedTasks.length === 0) {
    await window.whbr.showMessageBox({
      type: 'info',
      title: '没有需要新增的任务',
      message: `${dateLabel} 的 ${analysis.duplicateTasks.length} 条编排任务均已存在。`,
      detail: '没有写入重复任务，你可以返回编排表继续修改。',
      buttons: ['确定']
    });
    return;
  }

  if (analysis.existingTaskCount > 0 || analysis.duplicateTasks.length > 0 || analysis.conflictingAddedTasks.length > 0) {
    const response = await window.whbr.showMessageBox({
      type: 'question',
      title: '确认批量添加任务',
      message: `${dateLabel} 已有 ${analysis.existingTaskCount} 条任务。本次编排共 ${analysis.totalCount} 条，其中 ${analysis.duplicateTasks.length} 条重复，实际新增 ${analysis.addedTasks.length} 条。`,
      detail: taskBatchConflictDetail(analysis),
      buttons: ['确认新增', '返回修改'],
      defaultId: 1,
      cancelId: 1
    });
    if (!response || response.response !== 0) return;
  }

  if (!await commitPlanChanges({ tasks: tasks.concat(analysis.addedTasks) })) return;
  setDateInputValue(taskDateFilter, dates[0]);
  dates.forEach((date) => activePlanningDates.add(date));
  if (quickPlanOpen) planningUi.clearQuickPlan();
  closeDailyPlanTableModal();
  renderAll();
  const conflictText = analysis.conflictingAddedTasks.length > 0
    ? `，其中 ${analysis.conflictingAddedTasks.length} 条存在时间冲突`
    : '';
  setStatus(`已为 ${dateLabel} 新增 ${analysis.addedTasks.length} 条安排，跳过 ${analysis.duplicateTasks.length} 条重复任务${conflictText}。`, '', 4500);
}

function selectedDailyPlanDates() {
  commitDateInput(dailyPlanDate);
  commitDateInput(dailyPlanStartDate);
  commitDateInput(dailyPlanEndDate);
  if (dailyPlanRangeMode !== 'weekday') {
    const date = normalizeDate(dailyPlanDate.value);
    return date ? [date] : [];
  }

  const weekdays = new Set(selectedDailyPlanWeekdays());
  if (weekdays.size === 0) return [];
  let startDate = '';
  let endDate = '';
  if (dailyPlanWeekPeriod?.value === 'custom') {
    constrainDailyPlanEndDate();
    startDate = normalizeDate(dailyPlanStartDate.value);
    endDate = normalizeDate(dailyPlanEndDate.value);
  } else {
    const reference = normalizeDate(dailyPlanDate.value) || taskDateFilter.value || formatLocalDate(currentEffectiveNow);
    startDate = dailyPlanWeekStart(reference);
    if (dailyPlanWeekPeriod?.value === 'next') startDate = shiftDate(startDate, 7);
    endDate = shiftDate(startDate, 6);
  }
  return enumerateDates(startDate, endDate).filter((date) => weekdays.has(String(parseLocalDate(date)?.getDay())));
}

function renderTasks(options = {}) {
  Planner.renderCount();
  const selectedDate = clean(taskDateFilter.value);
  const ownedTasks = selectedDate
    ? tasks.filter((task) => isRenderableTask(task) && normalizeDate(task.date) === selectedDate)
    : tasks.filter(isRenderableTask);
  const visibleTasks = selectedDate
    ? [...ownedTasks, ...carryoverTasksForDate(selectedDate)]
    : ownedTasks;
  renderDailyGuide(selectedDate, ownedTasks);
  renderDailyDeadlineNotice(selectedDate);
  renderTaskDurationSummary(ownedTasks);
  taskWorkspace.classList.remove('hidden');
  renderTaskReviewNavigator();
  const sortedTasks = sortTasksForDisplay(visibleTasks);
  if (planningUi.chronological) {
    sortedTasks.sort((a, b) => Number(Boolean(b._viewCarryover)) - Number(Boolean(a._viewCarryover))
      || normalizeTime(a.startTime).localeCompare(normalizeTime(b.startTime)));
  }
  const conflictingTaskIds = dayConflicts(sortedTasks, selectedDate);
  planningUi.renderWeek(selectedDate, formatLocalDate(currentEffectiveNow || new Date()));
  planningUi.renderTotals(ownedTasks, conflictingTaskIds.size);

  DailyHome.renderDay(selectedDate, ownedTasks, sortedTasks);
  const rows = document.createDocumentFragment();
  for (const task of sortedTasks) {
    rows.append(DailyHome.card(task, conflictingTaskIds.has(task.id)));
  }
  taskList.replaceChildren(rows, taskListFooter);
  updateTaskTemporalView({
    scrollToCurrent: Boolean(options.scrollToCurrent),
    forceScroll: Boolean(options.forceScroll)
  });
}

function dayConflicts(visible, date) {
  const tomorrow = shiftDate(date, 1);
  const adjacent = visible.some((item) => taskCrossesMidnight(item) && !item._viewCarryover)
    ? tasks.filter((task) => task.date === tomorrow && isRenderableTask(task)) : [];
  const all = findConflictingTaskIds([...visible, ...adjacent]);
  return new Set(visible.filter((task) => all.has(task.id)).map((task) => task.id));
}

function renderDailyGuide(selectedDate, ownedTasks) {
  if (!dailyMoodSelect) return;
  const date = isSelectableDate(selectedDate) ? selectedDate : formatLocalDate(currentEffectiveNow || new Date());
  const categories = taskCategories();
  const moods = dailyMoods(categories);
  const savedMoodId = moods[date] || '';
  const suggestedCategory = suggestedDailyMood(ownedTasks, categories) || newTaskCategory(date);

  dailyMoodSelect.replaceChildren();
  categories.filter((category) => category.active || category.id === savedMoodId).forEach((category) => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.active ? category.name : `${category.name}（已停用）`;
    dailyMoodSelect.appendChild(option);
  });
  dailyMoodSelect.value = savedMoodId || suggestedCategory?.id || '';
  styleTaskCategoryControl(dailyMoodSelect, taskCategoryById(savedMoodId || suggestedCategory?.id, categories));
}

function suggestedDailyMood(dayTasks, categories = taskCategories()) {
  let longestTaskCategory = null;
  let longestTaskMinutes = -1;
  (Array.isArray(dayTasks) ? dayTasks : []).forEach((task) => {
    const category = taskCategoryForTask(task, categories);
    if (!category) return;
    const start = timeToMinutes(task.startTime);
    const end = timeToMinutes(task.endTime);
    const minutes = start !== null && end !== null && end > start ? end - start : 1;
    if (minutes > longestTaskMinutes) {
      longestTaskMinutes = minutes;
      longestTaskCategory = category;
    }
  });
  return longestTaskCategory;
}

function dailyMoods(categories = taskCategories()) {
  return normalizeDailyMoods(profile && profile.dailyMoods, categories);
}

async function saveDailyMood() {
  const date = normalizeDate(taskDateFilter.value);
  if (!isSelectableDate(date) || !dailyMoodSelect) return;
  const moods = dailyMoods();
  const category = taskCategoryById(dailyMoodSelect.value);
  if (category) moods[date] = category.id;
  else delete moods[date];
  await DayUi.commit({ profile: { ...normalizedProfile(), dailyMoods: moods } });
  renderTasksPreservingScroll();
}

function renderGoalList() {
  if (!goalList) return;
  goalList.replaceChildren();
  const today = formatLocalDate(currentEffectiveNow || new Date());
  const goals = goalsForProfile();
  const activeGoals = goals.filter((goal) => !isGoalArchived(goal, today));
  const archivedGoals = goals.filter((goal) => isGoalArchived(goal, today));
  if (activeGoals.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'goal-list-empty';
    empty.textContent = goals.length === 0 ? '还没有事项。从下一件想推进的事开始吧。' : '没有今日或未来的事项。';
    goalList.appendChild(empty);
  }
  activeGoals.forEach((goal) => goalList.appendChild(createGoalListItem(goal, today)));

  if (showArchivedGoals) {
    archivedGoals.forEach((goal) => goalList.appendChild(createGoalListItem(goal, today, { archived: true })));
  }
  if (goalArchivedToggleButton) {
    const hasArchived = archivedGoals.length > 0;
    goalArchivedToggleButton.classList.toggle('hidden', !hasArchived);
    goalArchivedToggleButton.setAttribute('aria-expanded', String(showArchivedGoals));
    goalArchivedToggleButton.textContent = showArchivedGoals
      ? '收起已归档事项'
      : `查看已归档事项（${archivedGoals.length}）`;
  }
}

function isGoalArchived(goal, today = formatLocalDate(currentEffectiveNow || new Date())) {
  return Boolean(goal && goal.date && normalizeDate(goal.date) < normalizeDate(today));
}

function createGoalListItem(goal, today, options = {}) {
  const archived = Boolean(options.archived);
  const item = document.createElement('article');
  item.className = 'goal-item';
  if (archived) item.classList.add('is-archived');
  const days = goal.date ? daysUntil(goal.date, today) : null;
  const main = document.createElement('button');
  main.type = 'button';
  main.className = 'goal-item-main';
  main.title = `展开事项：${goal.title}`;
  main.setAttribute('aria-expanded', 'false');
  const title = document.createElement('span');
  title.className = 'goal-item-title';
  title.textContent = goal.title;
  title.title = `${goal.date || '未设时间'} · ${goal.title}`;
  const schedule = document.createElement('span');
  schedule.className = 'goal-countdown';
  schedule.textContent = archived
    ? `已归档 · ${goal.date.replaceAll('-', '/')}`
    : (days === null ? '未设时间' : `${goal.date.replaceAll('-', '/')} · ${goalCountdownLabel(days)}`);
  main.append(title, schedule);
  main.addEventListener('click', () => {
    const expanded = item.classList.toggle('is-expanded');
    goalList.querySelectorAll('.goal-item.is-expanded').forEach((other) => {
      if (other === item) return;
      other.classList.remove('is-expanded');
      other.querySelector('.goal-item-main')?.setAttribute('aria-expanded', 'false');
    });
    main.setAttribute('aria-expanded', String(expanded));
    if (expanded) item.querySelector('.goal-effort-row-input')?.focus();
  });
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'goal-remove-button';
  remove.textContent = '删除';
  remove.title = `删除事项：${goal.title}`;
  remove.setAttribute('aria-label', remove.title);
  remove.addEventListener('click', () => void removeGoal(goal.id));
  item.append(main, remove);
  item.appendChild(createGoalEffortsEditor(goal));
  return item;
}

function goalEffortItems(value) {
  return clean(value).split(/\r?\n/).map((item) => clean(item)).filter(Boolean);
}

function goalEffortValue(container) {
  return Array.from(container.querySelectorAll('.goal-effort-row-input'))
    .map((input) => clean(input.value))
    .filter(Boolean)
    .join('\n')
    .slice(0, 1000);
}

function appendGoalEffortRow(container, value = '', onChange = null) {
  if (!container) return;
  const existingRows = Array.from(container.querySelectorAll('.goal-effort-row-input'));
  const lastInput = existingRows.at(-1);
  if (lastInput && !clean(lastInput.value)) {
    lastInput.focus();
    return null;
  }
  const row = document.createElement('div');
  row.className = 'goal-effort-row';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 200;
  input.className = 'goal-effort-row-input';
  input.placeholder = '例如：需要学习专业知识／等待同事提供材料 等';
  input.value = value;
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'goal-effort-remove';
  remove.textContent = '×';
  remove.title = '删除此项';
  const notify = () => onChange?.(goalEffortValue(container));
  input.addEventListener('change', notify);
  remove.addEventListener('click', (event) => {
    // 删除自身后，document 级的抽屉外点击判断不能把已脱离文档的按钮当成外部点击。
    event.stopPropagation();
    row.remove();
    notify();
  });
  row.append(input, remove);
  container.appendChild(row);
  return input;
}

function setGoalEffortPanelExpanded(expanded) {
  if (!goalEffortsPanel || !goalEffortToggleButton) return;
  goalEffortsPanel.classList.toggle('hidden', !expanded);
  goalEffortToggleButton.classList.toggle('hidden', expanded);
}

function toggleGoalEffortPanel() {
  setGoalEffortPanelExpanded(true);
  if (goalEffortRows && goalEffortRows.children.length === 0) appendGoalEffortRow(goalEffortRows)?.focus();
}

function createGoalEffortsEditor(goal) {
  const editor = document.createElement('div');
  editor.className = 'goal-efforts-editor';
  editor.setAttribute('aria-label', `${goal.title}的具体安排`);
  const head = document.createElement('div');
  head.className = 'goal-efforts-editor-head';
  const label = document.createElement('p');
  label.textContent = '具体安排';
  const rows = document.createElement('div');
  rows.className = 'goal-effort-rows';
  const save = (value) => void updateGoalEfforts(goal.id, value);
  goalEffortItems(goal.efforts).forEach((value) => appendGoalEffortRow(rows, value, save));
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'goal-add-effort-button goal-editor-add-effort';
  add.textContent = '+';
  add.title = '添加一项具体安排';
  add.setAttribute('aria-label', add.title);
  add.addEventListener('click', () => appendGoalEffortRow(rows, '', save)?.focus());
  head.append(label, add);
  editor.append(head, rows);
  return editor;
}

function syncGoalDateField() {
  goalDateField?.classList.toggle('is-empty', !clean(goalDate?.value));
}

function openGoalDatePicker() {
  if (!goalDate) return;
  if (typeof goalDate.showPicker === 'function') {
    goalDate.showPicker();
    return;
  }
  goalDate.focus();
}

function toggleGoalDrawer() {
  if (!goalDrawer || !goalManagerButton) return;
  if (!goalDrawer.classList.contains('hidden')) {
    closeGoalDrawer();
    return;
  }
  if (goalDate) goalDate.value = '';
  syncGoalDateField();
  if (goalEffortRows) goalEffortRows.replaceChildren();
  setGoalEffortPanelExpanded(false);
  renderGoalList();
  goalDrawer.classList.remove('hidden');
  goalManagerButton.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => goalTitle?.focus());
}

function closeGoalDrawer() {
  if (goalDrawer) goalDrawer.classList.add('hidden');
  if (goalManagerButton) goalManagerButton.setAttribute('aria-expanded', 'false');
}

async function addGoal(event) {
  event.preventDefault();
  const date = normalizeDate(goalDate?.value);
  const title = clean(goalTitle?.value).slice(0, 100);
  const efforts = goalEffortValue(goalEffortRows);
  if (!title || (date && !isSelectableDate(date))) return;
  const goals = goalsForProfile();
  goals.push({ id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, date, title, efforts });
  profile = { ...normalizedProfile(), goals: normalizeGoals(goals) };
  await saveState();
  if (goalTitle) goalTitle.value = '';
  if (goalDate) goalDate.value = '';
  syncGoalDateField();
  if (goalEffortRows) goalEffortRows.replaceChildren();
  setGoalEffortPanelExpanded(false);
  renderGoalList();
  setStatus(`已添加事项「${title}」。`, 'hidden', 2500);
}

async function removeGoal(goalId) {
  const selected = goalsForProfile().find((goal) => goal.id === goalId);
  if (!selected || !await DailyHome.ask('删除「' + selected.title + '」？', '这条长期事项和它的具体安排会一并删除。已安排的任务会保留。', '确认删除', true)) return;
  const goals = goalsForProfile().filter((goal) => goal.id !== goalId);
  await DayUi.commit({ profile: { ...normalizedProfile(), goals } });
  renderGoalList();
}

async function updateGoalEfforts(goalId, value) {
  const goals = goalsForProfile().map((goal) => (
    goal.id === goalId ? { ...goal, efforts: clean(value).slice(0, 1000) } : goal
  ));
  profile = { ...normalizedProfile(), goals };
  await saveState();
}

function goalsForProfile() {
  return normalizeGoals(profile && profile.goals);
}

function daysUntil(date, fromDate) {
  const [year, month, day] = String(date).split('-').map(Number);
  const [fromYear, fromMonth, fromDay] = String(fromDate).split('-').map(Number);
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(fromYear, fromMonth - 1, fromDay)) / 86400000);
}

function goalCountdownLabel(days) {
  if (days === 0) return '就是今天';
  if (days > 0) return `还有 ${days} 天`;
  return `已过 ${Math.abs(days)} 天`;
}

function renderDailyDeadlineNotice(date) {
  if (!dailyDeadlineNotice) return;
  const deadlines = goalsForProfile().filter((goal) => goal.date === normalizeDate(date));
  dailyDeadlineNotice.replaceChildren();
  dailyDeadlineNotice.classList.toggle('hidden', deadlines.length === 0);
  if (deadlines.length === 0) return;
  const label = document.createElement('strong');
  label.textContent = '今日到期';
  const content = document.createElement('span');
  content.textContent = deadlines.map((goal) => goal.title).join(' · ');
  dailyDeadlineNotice.append(label, content);
}

function carryoverTasksForDate(date) {
  const dayStart = parseLocalDate(normalizeDate(date));
  if (!dayStart) return [];
  dayStart.setHours(0, 0, 0, 0);
  return tasks.filter((task) => {
    if (!isRenderableTask(task) || !isContinuousTaskModel(task)) return false;
    if (normalizeDate(task.date) === normalizeDate(date)) return false;
    const interval = taskInterval(task);
    return interval && interval.start < dayStart && interval.end > dayStart;
  }).map((task, index) => ({
    ...task,
    _viewCarryover: true,
    order: -1000000 + index
  }));
}

function renderTaskDurationSummary(dayTasks) {
  if (!taskDurationSummary) return;
  const total = renderTaskAllocationTrack(taskDurationSummary, dayTasks, 24 * 60, { includeTasks: true });
  taskDurationSummary.classList.toggle('hidden', total === 0);
}

function renderProfileStats() {
  if (!profileStatsSummary || !profileStatsPie || !profileStatsDaily || !profileStatsStartDate || !profileStatsPeriod) return;

  if (!committedProfileStatsStartDate) {
    committedProfileStatsStartDate = formatLocalDate(currentEffectiveNow || new Date());
  }
  committedProfileStatsStartDate = normalizeProfileStatsReferenceDate(
    profileStatsPeriod.value || 'week',
    committedProfileStatsStartDate
  );
  syncProfileStatsReferenceControls();

  const range = dateRangeForProfileStats(
    profileStatsPeriod.value || 'week',
    committedProfileStatsStartDate
  );
  const rangeDates = enumerateDates(range.start, range.end);
  const rangeTasks = tasks.filter((task) => {
    const date = normalizeDate(task.date);
    return isRenderableTask(task) && date && date >= range.start && date <= range.end;
  });
  const scheduledDates = new Set(rangeTasks.map((task) => normalizeDate(task.date)).filter(Boolean));
  const statusCounts = {
    done: rangeTasks.filter((task) => ['已完成', '推定完成'].includes(effectiveTaskStatus(task))).length,
    inferred: rangeTasks.filter((task) => effectiveTaskStatus(task) === '推定完成').length,
    partial: rangeTasks.filter((task) => effectiveTaskStatus(task) === '部分完成').length,
    missed: rangeTasks.filter((task) => effectiveTaskStatus(task) === '未完成').length,
    pending: rangeTasks.filter((task) => effectiveTaskStatus(task) === '未评价').length
  };
  const minutesByType = sumTaskMinutesByType(rangeTasks);
  const totalMinutes = Object.values(minutesByType).reduce((sum, minutes) => sum + minutes, 0);

  if (profileStatsRangeText) {
    profileStatsRangeText.textContent = `${range.start} 至 ${range.end}`;
  }

  profileStatsSummary.innerHTML = '';
  [
    ['有安排日期', `${scheduledDates.size} / ${rangeDates.length}`, 'scheduled', formatPercent(scheduledDates.size, rangeDates.length), ''],
    ['完成', `${statusCounts.done} 个`, 'done', formatPercent(statusCounts.done, rangeTasks.length), ''],
    ['部分完成', `${statusCounts.partial} 个`, 'partial', formatPercent(statusCounts.partial, rangeTasks.length), '部分完成'],
    ['未完成', `${statusCounts.missed} 个`, 'missed', formatPercent(statusCounts.missed, rangeTasks.length), '未完成'],
    ['未确认', `${statusCounts.pending} 个`, 'pending', formatPercent(statusCounts.pending, rangeTasks.length), '未评价']
  ].forEach(([label, value, tone, percent, reviewStatus]) => {
    const card = document.createElement(reviewStatus ? 'button' : 'div');
    card.className = `stat-card stat-card-${tone}`;
    if (reviewStatus) {
      card.type = 'button';
      card.classList.add('stat-card-action');
      card.disabled = rangeTasks.every((task) => effectiveTaskStatus(task) !== reviewStatus);
      card.title = card.disabled ? `当前周期没有${label}任务` : `查看${label}任务`;
      card.addEventListener('click', () => openTaskStatusReview(reviewStatus, rangeTasks));
    }
    const title = document.createElement('span');
    title.textContent = reviewStatus && !card.disabled ? '查看' + label : label;
    const strong = document.createElement('strong');
    strong.textContent = value;
    const percentage = document.createElement('small');
    percentage.className = 'stat-card-percent';
    percentage.textContent = percent;
    card.append(title, strong, percentage);
    profileStatsSummary.appendChild(card);
  });

  renderProfilePlanAllocation(rangeDates, rangeTasks, minutesByType, totalMinutes);
  periodAssessmentHint.textContent = `完成的 ${statusCounts.done} 项中，手动确认 ${statusCounts.done - statusCounts.inferred} 项，到点自动标记 ${statusCounts.inferred} 项。`;
  periodAssessmentButton.disabled = !statusCounts.inferred;
  periodAssessmentButton.onclick = () => openTaskStatusReview('推定完成', rangeTasks);
}

function openTaskStatusReview(status, rangeTasks) {
  const matched = sortTasksForDisplay(rangeTasks.filter((task) => effectiveTaskStatus(task) === status))
    .sort((left, right) => (
      normalizeDate(left.date).localeCompare(normalizeDate(right.date))
      || normalizeTime(left.startTime).localeCompare(normalizeTime(right.startTime))
    ));
  if (matched.length === 0) return;
  taskReviewStatus = status;
  taskReviewTaskIds = matched.map((task) => task.id);
  taskReviewIndex = 0;
  showPage('tasks');
  showTaskStatusReviewTarget();
}

function moveTaskStatusReview(offset) {
  if (!taskReviewTaskIds.length) return;
  taskReviewIndex = Math.max(0, Math.min(taskReviewTaskIds.length - 1, taskReviewIndex + offset));
  showTaskStatusReviewTarget();
}

function exitTaskStatusReview(options = {}) {
  taskReviewStatus = '';
  taskReviewTaskIds = [];
  taskReviewIndex = -1;
  renderTaskReviewNavigator();
  taskList.querySelectorAll('.task-review-target').forEach((card) => card.classList.remove('task-review-target'));
  if (options.returnToProfile) {
    showPage('profile');
    renderProfileStats();
  }
}

function showTaskStatusReviewTarget() {
  const taskId = taskReviewTaskIds[taskReviewIndex];
  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    taskReviewTaskIds.splice(taskReviewIndex, 1);
    if (taskReviewTaskIds.length === 0) {
      exitTaskStatusReview();
      return;
    }
    taskReviewIndex = Math.min(taskReviewIndex, taskReviewTaskIds.length - 1);
    showTaskStatusReviewTarget();
    return;
  }
  const targetDate = normalizeDate(task.date);
  const needsDateChange = normalizeDate(taskDateFilter.value) !== targetDate;
  setDateInputValue(taskDateFilter, targetDate);
  activePlanningDates.add(targetDate);
  if (needsDateChange) renderTasks();
  else renderTaskReviewNavigator();

  requestAnimationFrame(() => {
    const card = taskList.querySelector(`.task-card[data-task-id="${task.id}"]`);
    if (!card) return;
    taskList.querySelectorAll('.task-review-target').forEach((item) => item.classList.remove('task-review-target'));
    card.classList.add('task-review-target');
    const cardTop = card.offsetTop - taskList.offsetTop;
    const cardBottom = cardTop + card.offsetHeight;
    const visibleTop = taskList.scrollTop;
    const visibleBottom = visibleTop + taskList.clientHeight;
    if (cardTop < visibleTop || cardBottom > visibleBottom) {
      taskList.scrollTo({ top: Math.max(0, cardTop - 8), behavior: 'auto' });
    }
  });
}

function renderTaskReviewNavigator() {
  if (!taskReviewNavigator || !taskReviewLabel) return;
  const active = taskReviewIndex >= 0 && taskReviewIndex < taskReviewTaskIds.length;
  taskReviewNavigator.classList.toggle('hidden', !active);
  if (!active) return;
  const label = taskReviewStatus === '推定完成' ? '自动完成' : taskStatusLabel(taskReviewStatus);
  taskReviewLabel.textContent = `状态复核 · ${label} · ${taskReviewIndex + 1} / ${taskReviewTaskIds.length}`;
  if (taskReviewPreviousButton) taskReviewPreviousButton.disabled = taskReviewIndex <= 0;
  if (taskReviewNextButton) taskReviewNextButton.disabled = taskReviewIndex >= taskReviewTaskIds.length - 1;
}

function blurOnEnter(event) {
  if (event.key !== 'Enter') return;
  event.preventDefault();
  event.currentTarget.blur();
}

function normalizeProfileStatsReferenceDate(period, date) {
  const fallback = formatLocalDate(currentEffectiveNow || new Date());
  const baseDate = isSelectableDate(normalizeDate(date)) ? normalizeDate(date) : fallback;
  return dateRangeForProfileStats(period, baseDate).start;
}

function setProfileStatsReferenceDate(date, options = {}) {
  committedProfileStatsStartDate = normalizeProfileStatsReferenceDate(
    profileStatsPeriod?.value || 'week',
    date
  );
  syncProfileStatsReferenceControls();
  if (options.render !== false) renderProfileStats();
}

function handleProfileStatsPeriodChange() {
  setProfileStatsReferenceDate(committedProfileStatsStartDate || formatLocalDate(currentEffectiveNow || new Date()));
  updateContextualNowButton();
}

function commitProfileStatsMonthReference() {
  const match = String(profileStatsMonth?.value || '').match(/^(\d{4})-(\d{2})$/);
  if (!match || Number(match[1]) < Number(MIN_DATE_VALUE.slice(0, 4))) {
    syncProfileStatsReferenceControls();
    return;
  }
  setProfileStatsReferenceDate(`${match[1]}-${match[2]}-01`);
}

function validProfileStatsYear(value) {
  const year = Number(value);
  return Number.isInteger(year) && year >= Number(MIN_DATE_VALUE.slice(0, 4)) && year <= 9999 ? year : null;
}

function commitProfileStatsQuarterReference() {
  const year = validProfileStatsYear(profileStatsQuarterYear?.value);
  const quarter = Number(profileStatsQuarter?.value);
  if (!year || quarter < 1 || quarter > 4) {
    syncProfileStatsReferenceControls();
    return;
  }
  setProfileStatsReferenceDate(`${year}-${String((quarter - 1) * 3 + 1).padStart(2, '0')}-01`);
}

function commitProfileStatsYearReference() {
  const year = validProfileStatsYear(profileStatsYear?.value);
  if (!year) {
    syncProfileStatsReferenceControls();
    return;
  }
  setProfileStatsReferenceDate(`${year}-01-01`);
}

function syncProfileStatsReferenceControls() {
  if (!profileStatsPeriod || !profileStatsStartDate) return;
  const period = profileStatsPeriod.value || 'week';
  const referenceDate = normalizeProfileStatsReferenceDate(period, committedProfileStatsStartDate);
  const year = Number(referenceDate.slice(0, 4));
  const month = Number(referenceDate.slice(5, 7));
  const isDatePeriod = period === 'day' || period === 'week';

  profileStatsReferenceLabel.textContent = {
    day: '日期',
    week: '周一',
    month: '月份',
    quarter: '季度',
    year: '年份'
  }[period];
  profileStatsDateControl.classList.toggle('hidden', !isDatePeriod);
  profileStatsMonth.classList.toggle('hidden', period !== 'month');
  profileStatsQuarterControl.classList.toggle('hidden', period !== 'quarter');
  profileStatsYear.classList.toggle('hidden', period !== 'year');

  profileStatsStartDate.min = period === 'week' ? '1949-01-03' : MIN_DATE_VALUE;
  profileStatsStartDate.step = period === 'week' ? '7' : '1';
  setDateInputValue(profileStatsStartDate, referenceDate);
  profileStatsMonth.value = referenceDate.slice(0, 7);
  profileStatsQuarterYear.value = String(year);
  profileStatsQuarter.value = String(Math.floor((month - 1) / 3) + 1);
  profileStatsYear.value = String(year);

  const previousButton = profileStatsDateControl.querySelector('[data-date-step="-1"]');
  const nextButton = profileStatsDateControl.querySelector('[data-date-step="1"]');
  if (previousButton) previousButton.setAttribute('aria-label', period === 'week' ? '前一周' : '前一天');
  if (nextButton) nextButton.setAttribute('aria-label', period === 'week' ? '后一周' : '后一天');

}

function renderProfilePlanAllocation(rangeDates, rangeTasks, minutesByType, totalMinutes) {
  renderProfileTimePie(minutesByType, totalMinutes);
  profileStatsDaily.innerHTML = '';

  const tasksByDate = new Map();
  rangeTasks.forEach((task) => {
    const date = normalizeDate(task.date);
    if (!tasksByDate.has(date)) tasksByDate.set(date, []);
    tasksByDate.get(date).push(task);
  });

  const buckets = profileTimeBuckets(rangeDates, tasksByDate);
  buckets.forEach((bucket) => {
    const minutesByType = sumTaskMinutesByType(bucket.tasks);
    const total = Object.values(minutesByType).reduce((sum, minutes) => sum + minutes, 0);
    const capacity = Math.max(bucket.dateCount * 24 * 60, 1);
    const row = document.createElement('div');
    row.className = 'stats-day-row';

    const label = document.createElement('span');
    label.className = 'stats-day-label';
    label.textContent = bucket.label;

    const track = document.createElement('div');
    track.className = 'stats-day-track';
    renderTaskAllocationTrack(track, bucket.tasks, capacity);

    const value = document.createElement('span');
    value.className = 'stats-day-value';
    value.textContent = total ? formatDurationHours(total) : '无安排';
    row.append(label, track, value);
    profileStatsDaily.appendChild(row);
  });
}

function renderTaskAllocationTrack(track, taskItems, capacityMinutes, options = {}) {
  const minutesByType = sumTaskMinutesByType(taskItems);
  const total = Object.values(minutesByType).reduce((sum, minutes) => sum + minutes, 0);
  const capacity = Math.max(Number(capacityMinutes) || 0, total, 1);
  const entries = taskSummaryCategories(minutesByType)
    .map((category) => ({ category, minutes: minutesByType[category.id] || 0 }))
    .filter((entry) => entry.minutes > 0);

  track.replaceChildren();
  track.classList.toggle('empty', total === 0);
  track.setAttribute('aria-label', entries.length
    ? entries.map(({ category, minutes }) => `${category.name}：${formatDurationHours(minutes)}`).join('，')
    : '暂无任务安排');

  const clearActiveSegment = () => {
    track.querySelectorAll('.stats-day-segment.is-active').forEach((segment) => {
      segment.classList.remove('is-active');
    });
  };
  entries.forEach(({ category, minutes }) => {
    const segment = document.createElement('span');
    const categorySummary = `${category.name}：${formatDurationHours(minutes)}`;
    const matchingTasks = options.includeTasks
      ? taskItems.filter((task) => taskSummaryType(task) === category.id && taskDurationMinutes(task) > 0)
      : [];
    const taskLines = matchingTasks.slice(0, 8).map((task) => {
      const title = clean(task.title) || '未命名任务';
      return `${title}　${task.startTime}–${task.endTime}`;
    });
    if (matchingTasks.length > taskLines.length) taskLines.push(`另有 ${matchingTasks.length - taskLines.length} 项`);
    const description = [categorySummary, ...taskLines].join('\n');
    segment.className = 'stats-day-segment';
    segment.style.background = category.color;
    segment.style.width = `${Math.min(100, (minutes / capacity) * 100)}%`;
    segment.title = description;
    segment.setAttribute('aria-label', [categorySummary, ...taskLines].join('；'));
    segment.tabIndex = 0;
    segment.addEventListener('pointerenter', () => {
      clearActiveSegment();
      segment.classList.add('is-active');
    });
    segment.addEventListener('focus', () => {
      clearActiveSegment();
      segment.classList.add('is-active');
    });
    segment.addEventListener('blur', clearActiveSegment);
    track.appendChild(segment);
  });
  track.addEventListener('pointerleave', clearActiveSegment);

  return total;
}

function renderProfileTimePie(minutesByType, totalMinutes) {
  profileStatsPie.innerHTML = '';
  const entries = taskSummaryCategories(minutesByType)
    .map((category) => ({ category, minutes: minutesByType[category.id] || 0 }))
    .filter((entry) => entry.minutes > 0);
  const chart = document.createElement('div');
  chart.className = 'stats-time-pie';
  chart.setAttribute('role', 'img');
  const center = document.createElement('div');
  center.className = 'stats-time-pie-center';
  const centerLabel = document.createElement('span');
  const centerValue = document.createElement('strong');
  const resetPieDetail = () => {
    centerLabel.textContent = '总计划';
    centerValue.textContent = totalMinutes ? formatDurationHours(totalMinutes) : '0小时';
  };
  resetPieDetail();

  if (totalMinutes > 0) {
    let offset = 0;
    const segments = entries.map((entry) => {
      const start = offset;
      offset += (entry.minutes / totalMinutes) * 100;
      return { ...entry, start, end: offset };
    });
    chart.setAttribute('aria-label', entries
      .map((entry) => `${entry.category.name}${formatPercent(entry.minutes, totalMinutes)}`)
      .join('，'));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('stats-time-pie-svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('aria-hidden', 'true');
    segments.forEach((entry) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.classList.add('stats-time-pie-segment');
      path.setAttribute('d', donutSegmentPath(entry.start * 3.6, entry.end * 3.6));
      path.setAttribute('fill', entry.category.color);
      path.setAttribute('stroke', entry.category.color);
      path.setAttribute('tabindex', '0');
      const detail = `${entry.category.name}：${formatPercent(entry.minutes, totalMinutes)} · ${formatDurationHours(entry.minutes)}`;
      path.setAttribute('aria-label', detail);
      const showDetail = () => {
        svg.querySelectorAll('.stats-time-pie-segment').forEach((item) => item.classList.toggle('is-active', item === path));
        centerLabel.textContent = `${entry.category.name} · ${formatPercent(entry.minutes, totalMinutes)}`;
        centerValue.textContent = formatDurationHours(entry.minutes);
      };
      const hideDetail = () => {
        path.classList.remove('is-active');
        resetPieDetail();
      };
      path.addEventListener('pointerenter', showDetail);
      path.addEventListener('pointerleave', hideDetail);
      path.addEventListener('focus', showDetail);
      path.addEventListener('blur', hideDetail);
      path.addEventListener('click', () => path.blur());
      svg.appendChild(path);
    });
    chart.appendChild(svg);
  } else {
    chart.classList.add('empty');
    chart.setAttribute('aria-label', '所选周期暂无任务安排');
  }

  center.append(centerLabel, centerValue);
  chart.appendChild(center);
  profileStatsPie.appendChild(chart);
}

function donutSegmentPath(startDegrees, endDegrees, outerRadius = 96, innerRadius = 56, center = 100) {
  const span = endDegrees - startDegrees;
  if (span >= 359.999) {
    return `M ${center} ${center - outerRadius} A ${outerRadius} ${outerRadius} 0 1 1 ${center - 0.01} ${center - outerRadius} Z`;
  }
  const point = (radius, degrees) => {
    const radians = (degrees - 90) * Math.PI / 180;
    return [center + radius * Math.cos(radians), center + radius * Math.sin(radians)];
  };
  const [outerStartX, outerStartY] = point(outerRadius, startDegrees);
  const [outerEndX, outerEndY] = point(outerRadius, endDegrees);
  const [innerEndX, innerEndY] = point(innerRadius, endDegrees);
  const [innerStartX, innerStartY] = point(innerRadius, startDegrees);
  const largeArc = span > 180 ? 1 : 0;
  return [
    `M ${outerStartX} ${outerStartY}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${outerEndX} ${outerEndY}`,
    `L ${innerEndX} ${innerEndY}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerStartX} ${innerStartY}`,
    'Z'
  ].join(' ');
}

function profileTimeBuckets(rangeDates, tasksByDate) {
  if (rangeDates.length <= 14) {
    return rangeDates.map((date) => ({
      key: date,
      label: `${date.slice(5).replace('-', '/')} ${weekdayFromDate(date)}`,
      dateCount: 1,
      tasks: tasksByDate.get(date) || []
    }));
  }

  if (rangeDates.length <= 92) {
    const buckets = [];
    for (let index = 0; index < rangeDates.length; index += 7) {
      const dates = rangeDates.slice(index, index + 7);
      buckets.push({
        key: dates[0],
        label: dates.length === 1
          ? dates[0].slice(5).replace('-', '/')
          : `${dates[0].slice(5).replace('-', '/')}–${dates[dates.length - 1].slice(5).replace('-', '/')}`,
        dateCount: dates.length,
        tasks: dates.flatMap((date) => tasksByDate.get(date) || [])
      });
    }
    return buckets;
  }

  const buckets = new Map();
  rangeDates.forEach((date) => {
    const month = date.slice(0, 7);
    if (!buckets.has(month)) {
      const [year, monthNumber] = month.split('-');
      buckets.set(month, {
        key: month,
        label: `${year}年${Number(monthNumber)}月`,
        dateCount: 0,
        tasks: []
      });
    }
    const bucket = buckets.get(month);
    bucket.dateCount += 1;
    bucket.tasks.push(...(tasksByDate.get(date) || []));
  });
  return Array.from(buckets.values());
}

function renderAll({ taskRenderOptions = {} } = {}) {
  populateJournalTagSelects();
  renderJournalTagSettings();
  renderTaskCategorySettings();
  renderTasks(taskRenderOptions);
  renderJournalList();
  renderSelectedJournal();
  renderProfileStats();
}

function showPage(page) {
  if (page !== 'records') JournalVoice.pauseAll();
  const nextPage = pages[page];
  if (!nextPage) return;
  const previousPage = Object.values(pages).find((section) => section.classList.contains('active'));
  if (previousPage !== nextPage) stopPageTransition();
  const shouldAnimate = previousPage && previousPage !== nextPage
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (shouldAnimate) {
    const mainRect = previousPage.parentElement.getBoundingClientRect();
    const previousRect = previousPage.getBoundingClientRect();
    previousPage.style.top = `${previousRect.top - mainRect.top}px`;
    previousPage.style.left = `${previousRect.left - mainRect.left}px`;
    previousPage.style.width = `${previousRect.width}px`;
    previousPage.style.height = `${previousRect.height}px`;
    previousPage.classList.add('is-leaving');
    previousPage.inert = true;
    pageTransitionOutgoing = previousPage;
  }
  if (page !== 'settings' && shortcutCaptureActive) cancelShortcutCapture();
  closeTaskTimePicker();
  navItems.forEach((navItem) => {
    navItem.classList.toggle('active', navItem.dataset.page === page);
  });
  Object.values(pages).forEach((section) => section.classList.remove('active'));
  nextPage.classList.add('active');
  pageTitle.textContent = pageTitleFor(page);
  DailyHome.dismissPopovers();
  if (page !== 'tasks') closeGoalDrawer();
  updateContextualNowButton();
  updateSettingsAsrDownloadProgress();
  if (page === 'tasks') updateTaskTemporalView();
  if (page === 'records') showRecordsView('editor');
  if (page === 'profile') renderProfileStats();
  if (page === 'settings') showSettingsPanel('task-categories');
  if (shouldAnimate) animatePageTransition(nextPage);
}

function stopPageTransition() {
  pageTransitionToken += 1;
  pageTransitionAnimations.forEach((animation) => animation.cancel());
  pageTransitionAnimations = [];
  if (pageTransitionOutgoing) {
    pageTransitionOutgoing.classList.remove('is-leaving');
    pageTransitionOutgoing.inert = false;
    pageTransitionOutgoing.style.removeProperty('top');
    pageTransitionOutgoing.style.removeProperty('left');
    pageTransitionOutgoing.style.removeProperty('width');
    pageTransitionOutgoing.style.removeProperty('height');
    pageTransitionOutgoing = null;
  }
}

function animatePageTransition(nextPage) {
  const token = pageTransitionToken;
  const timing = { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' };
  const outgoing = pageTransitionOutgoing.animate(
    [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-7px)' }],
    timing
  );
  const incoming = nextPage.animate(
    [{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }],
    timing
  );
  const title = pageTitle.animate(
    [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 180, easing: 'ease-out', fill: 'both' }
  );
  pageTransitionAnimations = [outgoing, incoming, title];
  Promise.allSettled(pageTransitionAnimations.map((animation) => animation.finished)).then(() => {
    if (token === pageTransitionToken) stopPageTransition();
  });
}

function showRecordsView(view) {
  JournalVoice.pauseAll();
  recordsView = view === 'list' ? 'list' : 'editor';
  if (recordsLayout) {
    recordsLayout.classList.toggle('is-list-view', recordsView === 'list');
    recordsLayout.classList.toggle('is-editor-view', recordsView !== 'list');
    recordsLayout.scrollTop = 0;
  }
  if (journalEditorPanel) journalEditorPanel.classList.toggle('hidden', recordsView === 'list');
  if (recordsListPanel) recordsListPanel.classList.toggle('hidden', recordsView !== 'list');
  if (recordsView === 'list') renderJournalList();
  DailyHome.syncHeader();
}

function showSettingsPanel(key) {
  settingsMenuButtons.forEach((button) => {
    const active = button.dataset.settingsPanel === key;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  settingsPanels.forEach((panel) => panel.classList.toggle('hidden', panel.dataset.settingsPanel !== key));
  document.querySelector('.settings-detail').scrollTop = 0;
  if (key === 'shortcuts') renderShortcutSettings();
  if (key === 'updates') void refreshUpdateStatus();
  if (key === 'daily-plan-generation') renderAutoPlanningSettings();
}

async function goToCurrentTask() {
  const now = await getEffectiveNow();
  currentEffectiveNow = now;
  const date = formatLocalDate(now);
  setDateInputValue(taskDateFilter, date);
  activePlanningDates.add(date);
  showPage('tasks');
  renderTasks({ scrollToCurrent: true, forceScroll: true });
}

function mergeTasks(currentTasks, importedTasks) {
  const taskMap = new Map(currentTasks.map((task) => [taskIdentity(task), task]));
  const orderCounters = new Map();
  const normalized = importedTasks.map((task, index) => {
    const date = normalizeDate(task.date);
    const categoryId = resolveTaskCategoryId(task.typeId, taskCategories(), task.type || inferTaskType(task.title));
    const category = taskCategoryById(categoryId);
    const order = Number.isFinite(Number(task.order))
      ? Number(task.order)
      : nextOrderForDate(date, orderCounters);

    return {
      id: task.id || `task-${Date.now()}-${index}`,
      title: clean(task.title),
      startTime: clean(task.startTime),
      endTime: clean(task.endTime),
      date,
      weekday: clean(task.weekday),
      location: clean(task.location),
      typeId: categoryId,
      type: category ? category.name : clean(task.type),
      planDetails: clean(task.planDetails),
      details: clean(task.details),
      status: clean(task.status) || '未评价',
      rawText: clean(task.rawText),
      sheetName: clean(task.sheetName),
      source: clean(task.source),
      splitParentId: clean(task.splitParentId),
      timeModel: clean(task.timeModel),
      statusPolicy: clean(task.statusPolicy),
      order,
      isDraft: Boolean(task.isDraft)
    };
  });

  normalized.forEach((task) => {
    taskMap.set(taskIdentity(task), task);
  });

  return Array.from(taskMap.values());
}

function analyzeTaskBatch(candidateTasks) {
  const candidatesByDate = new Map();
  (Array.isArray(candidateTasks) ? candidateTasks : []).forEach((task) => {
    const date = normalizeDate(task && task.date);
    if (!date) return;
    if (!candidatesByDate.has(date)) candidatesByDate.set(date, []);
    candidatesByDate.get(date).push(task);
  });

  const addedTasks = [];
  const duplicateTasks = [];
  const existingTaskIds = new Set();
  const existingByDate = new Map();
  for (const task of tasks) {
    const day = normalizeDate(task.date);
    if (!candidatesByDate.has(day) || !isRenderableTask(task)) continue;
    if (!existingByDate.has(day)) existingByDate.set(day, []);
    existingByDate.get(day).push(task);
  }
  candidatesByDate.forEach((dateCandidates, date) => {
    const existingOwnedTasks = existingByDate.get(date) || [];
    existingOwnedTasks.forEach((task) => existingTaskIds.add(task.id));
    const partition = partitionTemplateItemsForDate(existingOwnedTasks, dateCandidates, date);
    addedTasks.push(...partition.missingItems);
    duplicateTasks.push(...partition.duplicateItems);
  });

  let conflictingAddedTasks = [];
  if (addedTasks.length > 0) {
    const dates = Array.from(candidatesByDate.keys()).sort();
    const rangeStart = shiftDate(dates[0], -1);
    const rangeEnd = shiftDate(dates[dates.length - 1], 1);
    const relevantExistingTasks = tasks.filter((task) => {
      const date = normalizeDate(task.date);
      return isRenderableTask(task) && date && date >= rangeStart && date <= rangeEnd;
    });
    const conflictIds = findConflictingTaskIds([...relevantExistingTasks, ...addedTasks]);
    conflictingAddedTasks = addedTasks.filter((task) => conflictIds.has(task.id));
  }

  return {
    totalCount: Array.isArray(candidateTasks) ? candidateTasks.length : 0,
    existingTaskCount: existingTaskIds.size,
    addedTasks,
    duplicateTasks,
    conflictingAddedTasks
  };
}

function taskBatchConflictDetail(analysis) {
  const conflictCount = analysis.conflictingAddedTasks.length;
  return conflictCount > 0
    ? `实际新增的任务中有 ${conflictCount} 条存在时间冲突；添加后会在任务页标红，请继续调整。`
    : '实际新增的任务未发现时间冲突。';
}

function templateItemsForDate(date) {
  return normalizeTaskTemplateItems(sortTasksForDisplay(tasks.filter((task) =>
    isRenderableTask(task) && normalizeDate(task.date) === normalizeDate(date))));
}

function unmountEmbeddedCreateTaskCard() {
  if (!embeddedCreateTaskCard) return;
  const card = embeddedCreateTaskCard;
  const parent = createTaskCardParents.get(card);
  if (activeTaskTimePicker && card.contains(activeTaskTimePicker.anchor)) closeTaskTimePicker();

  if (card === dailyPlanModalCard) {
    if (dailyPlanVoiceRecording) void cancelDailyPlanVoiceInput();
    setDailyPlanVoicePageVisible(false);
    dailyPlanEmbedded = false;
    dailyPlanPurpose = 'tasks';
  } else if (card === templateLibrary) {
    selectedTaskTemplateId = '';
    editingTaskTemplateId = '';
  }

  card.classList.remove('create-task-embedded-card');
  if (parent) parent.appendChild(card);
  embeddedCreateTaskCard = null;
}

function mountCreateTaskCard(view, card) {
  if (!createTaskDetailPanel || !card) return false;
  unmountEmbeddedCreateTaskCard();
  if (!createTaskCardParents.has(card)) createTaskCardParents.set(card, card.parentElement);
  const panel = card === templateLibrary ? 'library' : view;
  createTaskWorkbenchCard.dataset.panel = panel;
  closeTemplateMenuModalButton.textContent = panel === 'templates' ? '返回' : '关闭';
  document.getElementById('templateMenuTitle').textContent = {
    library: '任务模板', templates: '新建模板', compose: '批量编排'
  }[panel];
  card.classList.add('create-task-embedded-card');
  createTaskDetailPanel.appendChild(card);
  embeddedCreateTaskCard = card;
  createTaskDetailPanel.scrollTop = 0;
  return true;
}

function openTemplateMenuModal(view) {
  document.querySelector('.shell').inert = true;
  templateMenuModal.classList.remove('hidden');
  if (view === 'templates') openTemplateLibrary();
  else openDailyPlanTableModal({ purpose: 'tasks', embedded: true });
}

// Keep the current draft in place until the local write succeeds.
async function commitPlanChanges(changes) {
  if (createTaskWorkbenchCard.inert) return false;
  createTaskWorkbenchCard.inert = true;
  try {
    await DayUi.commit(changes);
    return true;
  } catch {
    // saveState shows the storage error and DayUi.commit restores the previous state.
    return false;
  } finally {
    createTaskWorkbenchCard.inert = false;
  }
}

function closeTemplateMenuModal() {
  if (createTaskWorkbenchCard.inert) return;
  if (embeddedCreateTaskCard === dailyPlanModalCard && dailyPlanPurpose === 'template') return closeDailyPlanTableModal();
  const trigger = embeddedCreateTaskCard === templateLibrary ? reuseTemplateFromMenuButton : createTaskToolbarButton;
  unmountEmbeddedCreateTaskCard();
  templateMenuModal.classList.add('hidden');
  document.querySelector('.shell').inert = false;
  trigger.focus({ preventScroll: true });
}

function configuredAutoPlanning() {
  return normalizeAutoPlanning(
    profile && profile.autoPlanning,
    taskTemplates().map((template) => template.id)
  );
}

function renderAutoPlanningSettings() {
  if (!autoPlanningEnabled || !autoPlanningGenerationTime || !autoPlanningWeekdayGrid) return;
  const config = configuredAutoPlanning();
  const templates = taskTemplates();
  const weekdayNames = { 1: '周一', 2: '周二', 3: '周三', 4: '周四', 5: '周五', 6: '周六', 0: '周日' };
  autoPlanningEnabled.checked = config.enabled;
  autoPlanningGenerationTime.value = config.generationTime;
  autoPlanningWeekdayGrid.innerHTML = '';

  WEEKDAY_KEYS.forEach((key) => {
    const row = document.createElement('label');
    row.className = 'auto-planning-weekday-row';
    const label = document.createElement('span');
    label.textContent = weekdayNames[key];
    const select = document.createElement('select');
    select.dataset.weekday = key;
    select.setAttribute('aria-label', `${weekdayNames[key]}使用的安排模板`);
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = '不自动生成';
    select.appendChild(emptyOption);
    templates.forEach((template) => {
      const option = document.createElement('option');
      option.value = template.id;
      option.textContent = template.name;
      select.appendChild(option);
    });
    select.value = config.weekdayTemplateIds[key] || '';
    row.append(label, select);
    autoPlanningWeekdayGrid.appendChild(row);
  });
  renderAutoPlanningRunSummary(config);
}

function renderAutoPlanningRunSummary(config = configuredAutoPlanning(), now = currentEffectiveNow || new Date()) {
  if (!autoPlanningRunSummary) return;
  if (!config.enabled) {
    autoPlanningRunSummary.textContent = '当前未启用定时生成。';
    return;
  }

  const nextRun = nextGenerationAt(config, now);
  const nextText = nextRun
    ? `下次检查：${formatClockDate(nextRun)} ${formatClockTime(nextRun)}`
    : '下次检查时间尚未确定';
  const latest = Object.entries(config.generatedDates || {})
    .filter(([, record]) => record && record.generatedAt)
    .sort((first, second) => String(second[1].generatedAt).localeCompare(String(first[1].generatedAt)))[0];

  if (!latest) {
    autoPlanningRunSummary.textContent = `${nextText}；尚无生成记录。`;
    return;
  }

  const [date, record] = latest;
  if (record.templateId === 'existing-plan') {
    autoPlanningRunSummary.textContent = `${nextText}；${date} 曾因已有任务被旧规则跳过，保存设置后会安全补充。`;
    return;
  }
  if (record.templateId === 'cleared-by-user') {
    autoPlanningRunSummary.textContent = `${nextText}；${date} 已由你手动清空，不会再次自动填充。`;
    return;
  }

  const template = taskTemplates().find((item) => item.id === record.templateId);
  const templateName = template ? `“${template.name}”` : '对应模板';
  autoPlanningRunSummary.textContent = `${nextText}；最近处理 ${date} 的${templateName}：补充 ${record.addedCount || 0} 条，跳过 ${record.duplicateCount || 0} 条相同任务。`;
}

function setAutoPlanningStatus(message, isError = false) {
  if (!autoPlanningStatus) return;
  autoPlanningStatus.textContent = message;
  autoPlanningStatus.classList.toggle('hidden', !message);
  autoPlanningStatus.classList.toggle('is-error', Boolean(message && isError));
}

async function saveAutoPlanningSettings() {
  if (!autoPlanningEnabled || !autoPlanningGenerationTime || !autoPlanningWeekdayGrid) return;
  const previousProfile = profile;
  const current = configuredAutoPlanning();
  const weekdayTemplateIds = {};
  WEEKDAY_KEYS.forEach((key) => {
    weekdayTemplateIds[key] = clean(autoPlanningWeekdayGrid.querySelector(`select[data-weekday="${key}"]`)?.value);
  });
  const templates = taskTemplates().map((template) => ({
    ...template,
    weekdays: WEEKDAY_KEYS.filter((key) => weekdayTemplateIds[key] === template.id)
  }));
  profile = {
    ...normalizedProfile(),
    taskTemplates: templates,
    autoPlanning: normalizeAutoPlanning({
      ...current,
      enabled: autoPlanningEnabled.checked,
      generationTime: normalizeGenerationTime(autoPlanningGenerationTime.value),
      weekdayTemplateIds
    }, templates.map((template) => template.id))
  };
  saveAutoPlanningButton.disabled = true;
  setAutoPlanningStatus('正在保存…');
  try {
    await saveState();
    renderAutoPlanningSettings();
    const result = await maybeGenerateScheduledPlans(currentEffectiveNow || new Date(), { force: true });
    setAutoPlanningStatus(result.addedTasks > 0
      ? `设置已保存，并补充了 ${result.addedTasks} 条任务；${result.duplicateTasks} 条相同任务未重复添加。`
      : '每日计划生成设置已保存。');
  } catch (error) {
    profile = previousProfile;
    renderAutoPlanningSettings();
    setAutoPlanningStatus(`保存失败：${error.message || String(error)}`, true);
  } finally {
    saveAutoPlanningButton.disabled = false;
    restartAutoPlanningScheduler();
  }
}

async function maybeGenerateScheduledPlans(now, options = {}) {
  const result = { processedDates: 0, addedTasks: 0, duplicateTasks: 0 };
  const config = configuredAutoPlanning();
  if (!config.enabled || autoPlanningInFlight) return result;
  autoPlanningInFlight = true;

  try {
    const templates = taskTemplates();
    const generatedDates = { ...config.generatedDates };
    let profileChanged = false;

    datesDueForGeneration(config, now).forEach((date) => {
      const templateId = templateIdForDate(config, date);
      const template = templates.find((item) => item.id === templateId);
      if (!template) return;

      const previousRecord = generatedDates[date];
      if (previousRecord && (previousRecord.templateId === template.id || previousRecord.templateId === 'cleared-by-user')) return;

      const existingTasks = tasks.filter((task) => normalizeDate(task.date) === date && isRenderableTask(task));
      const { missingItems, duplicateItems } = partitionTemplateItemsForDate(existingTasks, template.items, date);

      const baseOrder = nextOrderForDate(date);
      const clones = missingItems.map((item, index) => ({
        id: `auto-plan-${date}-${template.id}-${index}-${now.getTime()}`,
        title: item.title,
        startTime: item.startTime,
        endTime: item.endTime,
        timeUnspecified: !item.startTime,
        date,
        weekday: weekdayFromDate(date),
        location: '',
        typeId: item.typeId,
        type: item.type,
        planDetails: item.planDetails || '',
        details: '',
        status: '未评价',
        statusPolicy: AUTO_AFTER_END_STATUS_POLICY,
        rawText: '',
        sheetName: '',
        source: 'auto-weekly-template',
        timeModel: START_DATE_TIME_MODEL,
        autoTemplateId: template.id,
        autoPlanDate: date,
        planBaseline: {
          title: item.title,
          startTime: item.startTime,
          endTime: item.endTime,
          typeId: item.typeId,
          planDetails: item.planDetails || ''
        },
        order: baseOrder + index * 10,
        isDraft: false
      }));
      tasks = [...tasks, ...clones];
      generatedDates[date] = {
        templateId: template.id,
        generatedAt: now.toISOString(),
        addedCount: clones.length,
        duplicateCount: duplicateItems.length,
        existingTaskCount: existingTasks.length
      };
      result.processedDates += 1;
      result.addedTasks += clones.length;
      result.duplicateTasks += duplicateItems.length;
      profileChanged = true;
    });

    if (!profileChanged) return result;
    profile = {
      ...normalizedProfile(),
      autoPlanning: {
        ...config,
        generatedDates: pruneGeneratedDates(generatedDates, formatLocalDate(now))
      }
    };
    await saveState();
    if (pages.tasks.classList.contains('active')) renderTasks();
    if (pages.profile.classList.contains('active')) renderProfileStats();
    renderAutoPlanningRunSummary(configuredAutoPlanning(), now);
    publishFloatingTask(now);
    return result;
  } catch (error) {
    if (options.force) throw error;
    setStatus(`自动生成安排失败：${error.message || String(error)}`, 'error', 6000);
    return result;
  } finally {
    autoPlanningInFlight = false;
  }
}

function restartAutoPlanningScheduler() {
  window.clearTimeout(autoPlanningTimer);
  autoPlanningTimer = null;
  const config = configuredAutoPlanning();
  if (!config.enabled) return;

  const now = new Date();
  const nextRun = nextGenerationAt(config, now);
  if (!nextRun) return;
  const delay = Math.min(2147483647, Math.max(1000, nextRun.getTime() - now.getTime() + 100));
  autoPlanningTimer = window.setTimeout(async () => {
    try {
      await maybeGenerateScheduledPlans(new Date());
    } finally {
      restartAutoPlanningScheduler();
    }
  }, delay);
}

function openSaveTaskTemplateModal() {
  pendingTaskTemplateItems = templateItemsForDate(ensureSelectedDate());
  const itemCount = pendingTaskTemplateItems.length;
  if (itemCount === 0) {
    pendingTaskTemplateItems = null;
    setStatus('当前日期没有可保存为模板的完整安排。', 'error', 4000);
    return false;
  }

  let previousSuggestion = '';
  taskTemplateName.value = '';
  function suggestName(picked) {
    const nextSuggestion = picked.length === 1 ? picked[0].title.slice(0, 40) : '';
    if (taskTemplateName.value === previousSuggestion) taskTemplateName.value = nextSuggestion;
    previousSuggestion = nextSuggestion;
    saveTaskTemplateForm.querySelector('[type=submit]').disabled = !picked.length;
  }
  if (itemCount === 1) {
    templateSaveChoices.replaceChildren(createTaskTemplatePreview(pendingTaskTemplateItems[0]));
    suggestName(pendingTaskTemplateItems);
  } else {
    renderTemplateChecklist(templateSaveChoices, pendingTaskTemplateItems, false, suggestName);
  }
  clearTaskTemplateSaveError();
  document.querySelector('.shell').inert = true;
  saveTaskTemplateModal.classList.remove('hidden');
  requestAnimationFrame(() => taskTemplateName.focus());
  return true;
}

function closeSaveTaskTemplateModal() {
  if (createTaskWorkbenchCard.inert) return;
  saveTaskTemplateModal.classList.add('hidden');
  clearTaskTemplateSaveError();
  templateSaveChoices.onchange = null;
  templateSaveChoices.replaceChildren();
  pendingTaskTemplateItems = null;
  document.querySelector('.shell').inert = false;
  saveDaySelection.focus({ preventScroll: true });
}

function clearTaskTemplateSaveError() {
  if (!taskTemplateSaveError) return;
  taskTemplateSaveError.textContent = '';
  taskTemplateSaveError.classList.add('hidden');
}

function showTaskTemplateSaveError(message) {
  taskTemplateSaveError.textContent = message;
  taskTemplateSaveError.classList.remove('hidden');
}

async function saveCurrentDayAsTemplate(event) {
  event.preventDefault();
  if (createTaskWorkbenchCard.inert) return;
  const name = clean(taskTemplateName.value);
  const items = pendingTaskTemplateItems?.length === 1
    ? pendingTaskTemplateItems : checkedTemplateItems(templateSaveChoices, pendingTaskTemplateItems || []);
  if (!name) {
    showTaskTemplateSaveError('请输入模板名称。');
    taskTemplateName.focus();
    return;
  }
  if (items.length === 0) {
    showTaskTemplateSaveError('请勾选要保存的任务。');
    return;
  }
  if (await saveTemplate(name, items)) closeSaveTaskTemplateModal();
}

async function saveTemplate(name, items) {
  const template = { id: 'task-template-' + DayUi.uid(), name, createdAt: new Date().toISOString(), weekdays: [], items };
  const nextProfile = { ...normalizedProfile(), taskTemplates: [...taskTemplates(), template] };
  if (!await commitPlanChanges({ profile: nextProfile })) return false;
  setStatus('已保存模板「' + name + '」。', '', 4000);
  return true;
}

function openTemplateLibrary() {
  selectedTaskTemplateId = '';
  editingTaskTemplateId = '';
  mountCreateTaskCard('templates', templateLibrary);
  renderTaskTemplateList();
  (taskTemplateList.querySelector('.task-template-row') || createTaskTemplateButton).focus();
}

function renderTaskTemplateList() {
  const templates = taskTemplates();
  taskTemplateList.innerHTML = '';
  taskTemplateEmpty.classList.toggle('hidden', templates.length > 0);
  document.getElementById('libraryEditHint').classList.toggle('hidden', !editingTaskTemplateId);

  templates.forEach((template, index) => {
    const item = document.createElement('article');
    item.className = 'task-template-item';
    const selected = template.id === selectedTaskTemplateId;
    const editing = template.id === editingTaskTemplateId;
    item.classList.toggle('is-selected', selected);

    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'task-template-row';
    row.setAttribute('aria-expanded', String(selected));
    row.title = selected ? '收起模板' : '预览模板';

    const selection = document.createElement('span');
    selection.className = 'task-template-selection';
    selection.setAttribute('aria-hidden', 'true');

    const name = document.createElement('strong');
    name.textContent = template.name;

    const kind = document.createElement('span');
    kind.className = 'task-template-kind';
    kind.textContent = template.weekdays.length ? formatTemplateWeekdays(template.weekdays) : '通用模板';
    if (template.weekdays.length) kind.classList.add('task-template-kind-cycle');

    const count = document.createElement('span');
    count.className = 'task-template-count';
    count.textContent = `${template.items.length} 条安排`;

    row.append(selection, name, kind, count);
    row.addEventListener('click', () => {
      selectedTaskTemplateId = selected ? '' : template.id;
      editingTaskTemplateId = '';
      renderTaskTemplateList();
      const activeRow = taskTemplateList.children[index];
      activeRow?.querySelector('.task-template-row')?.focus({ preventScroll: true });
      activeRow?.scrollIntoView({ block: selected ? 'nearest' : 'start', behavior: 'instant' });
    });

    const rowLayout = document.createElement('div');
    rowLayout.className = 'task-template-row-layout';
    rowLayout.append(row);
    if (selected) {
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'task-template-edit-button';
      editButton.classList.toggle('is-editing', editing);
      editButton.textContent = editing ? '完成编辑' : '修改模板';
      editButton.addEventListener('click', () => {
        editingTaskTemplateId = editing ? '' : template.id;
        renderTaskTemplateList();
        taskTemplateList.querySelector('.is-selected .task-template-edit-button')?.focus({ preventScroll: true });
      });
      rowLayout.append(editButton);
    }
    if (editing) {
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'task-template-delete-button';
      deleteButton.textContent = '删除模板…';
      deleteButton.addEventListener('click', async () => {
        deleteButton.disabled = true;
        try { await deleteTaskTemplate(template.id); }
        finally { if (deleteButton.isConnected) deleteButton.disabled = false; }
      });
      rowLayout.append(deleteButton);
    }
    item.appendChild(rowLayout);

    if (selected) {
      const details = document.createElement('div');
      details.className = 'task-template-details';
      if (editing) {
        details.classList.add('is-editing');
        details.appendChild(createTaskTemplateEditorHeading());
        template.items.forEach((task, index) => {
          details.appendChild(createTaskTemplateEditor(template.id, task, index));
        });
      } else {
        template.items.forEach((task) => details.append(createTaskTemplatePreview(task)));
      }
      item.appendChild(details);
    }
    taskTemplateList.appendChild(item);
  });
}

async function deleteTaskTemplate(templateId) {
  const templates = taskTemplates();
  const template = templates.find((item) => item.id === templateId);
  if (!template) return;
  if (!await DailyHome.ask('删除模板「' + template.name + '」？',
    '已安排的任务会保留。删除模板后无法撤销。', '删除模板', true)) return;

  const nextTemplates = templates.filter((item) => item.id !== templateId);
  const baseProfile = normalizedProfile();
  const nextProfile = {
    ...baseProfile,
    taskTemplates: nextTemplates,
    autoPlanning: normalizeAutoPlanning(baseProfile.autoPlanning, nextTemplates.map((item) => item.id))
  };
  if (!await commitPlanChanges({ profile: nextProfile })) return;
  if (selectedTaskTemplateId === templateId) selectedTaskTemplateId = '';
  if (editingTaskTemplateId === templateId) editingTaskTemplateId = '';
  renderTaskTemplateList();
  setStatus(`已删除安排模板“${template.name}”。`, '', 4000);
}

function createTaskTemplateEditorHeading() {
  const heading = document.createElement('div');
  heading.className = 'task-template-editor-heading';
  ['时间段（选填）', '任务内容', '任务分类', ''].forEach((text) => {
    const label = document.createElement('span');
    label.textContent = text;
    heading.appendChild(label);
  });
  return heading;
}

function createTaskTemplateEditor(templateId, task, itemIndex) {
  const row = document.createElement('div');
  row.className = 'task-template-editor-row';

  const time = document.createElement('button');
  time.type = 'button';
  time.className = 'task-template-time-button';
  time.textContent = templateTimeLabel(task);
  time.setAttribute('aria-haspopup', 'dialog');
  time.title = '修改时段或改为未定时间';
  time.addEventListener('click', () => editTemplateTime(templateId, itemIndex, time));

  const title = document.createElement('input');
  title.type = 'text';
  title.className = 'task-template-title-input';
  title.value = task.title;
  title.autocomplete = 'off';
  title.setAttribute('aria-label', '任务内容');
  let committedTitle = task.title;
  const commitTitle = async () => {
    const nextTitle = clean(title.value);
    if (!nextTitle) {
      title.value = committedTitle;
      setStatus('模板中的任务内容不能为空。', 'error', 4000);
      return;
    }
    title.value = nextTitle;
    if (nextTitle === committedTitle) return;
    title.disabled = true;
    const saved = await updateTaskTemplateItem(templateId, itemIndex, { title: nextTitle });
    title.disabled = false;
    if (saved) committedTitle = nextTitle;
    else title.value = committedTitle;
  };
  title.addEventListener('blur', () => void commitTitle());
  title.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      title.blur();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      title.value = committedTitle;
      title.blur();
    }
  });

  const category = createTypeSelect(task.typeId || task.type);
  category.classList.add('task-template-category-select');
  let committedCategoryId = category.value;
  const commitCategory = async () => {
    const nextCategoryId = category.value;
    if (!nextCategoryId || nextCategoryId === committedCategoryId) return;
    category.disabled = true;
    const saved = await updateTaskTemplateItem(templateId, itemIndex, { typeId: nextCategoryId });
    category.disabled = false;
    if (saved) {
      committedCategoryId = nextCategoryId;
    } else {
      category.value = committedCategoryId;
      category.dataset.taskCategoryId = committedCategoryId;
      styleTaskCategoryControl(category, taskCategoryById(committedCategoryId));
    }
  };
  category.addEventListener('blur', () => void commitCategory());
  category.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      category.blur();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      category.value = committedCategoryId;
      category.blur();
    }
  });

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'task-template-task-delete-button';
  deleteButton.textContent = '×';
  deleteButton.title = `删除任务“${task.title}”`;
  deleteButton.setAttribute('aria-label', deleteButton.title);
  deleteButton.addEventListener('click', async () => {
    deleteButton.disabled = true;
    try { await deleteTaskTemplateItem(templateId, itemIndex); }
    finally { deleteButton.disabled = false; }
  });

  row.append(time, title, category, deleteButton);
  return row;
}

function templateTimeLabel(task) {
  if (!task.startTime && !task.endTime) return '未定时间';
  return task.startTime + ' – ' + (taskCrossesMidnight(task) ? '次日 ' : '') + task.endTime;
}

function editTemplateTime(templateId, index, trigger) {
  const task = taskTemplates().find((item) => item.id === templateId)?.items[index];
  if (!task) return;
  const { panel, input, field, row, button } = DayUi;
  const { d, main, footer } = panel('templateTimeDialog', '修改模板时段', task.title);
  const start = input('time', task.startTime);
  const end = input('time', task.endTime);
  main.append(row(field('开始时间', start), field('结束时间', end)));
  footer.append(button('不定时间', () => { start.value = end.value = ''; }),
    button('取消', () => d.close()),
    button('保存时段', async () => {
      const patch = { startTime: start.value, endTime: end.value };
      if (!start.checkValidity() || !end.checkValidity() || Boolean(start.value) !== Boolean(end.value)) {
        throw new Error('请填完起止时间，也可以都留空。');
      }
      if (start.value && start.value === end.value && start.value !== '00:00') {
        throw new Error('请选择不同的起止时间，全天可填 00:00 至 00:00。');
      }
      if (!await updateTaskTemplateItem(templateId, index, patch)) return;
      trigger.textContent = templateTimeLabel(patch);
      d.close();
    }, 'day-primary'));
  start.focus();
}

async function updateTaskTemplateItem(templateId, itemIndex, patch) {
  const templates = taskTemplates();
  const template = templates.find((item) => item.id === templateId);
  if (!template || !template.items[itemIndex]) return false;

  const categories = taskCategories();
  const nextItems = template.items.map((item, index) => {
    if (index !== itemIndex) return item;
    const nextItem = { ...item, ...patch };
    if (patch.typeId) {
      const selectedCategory = taskCategoryById(patch.typeId, categories);
      nextItem.typeId = selectedCategory ? selectedCategory.id : item.typeId;
      nextItem.type = selectedCategory ? selectedCategory.name : item.type;
    }
    return nextItem;
  });
  return persistTaskTemplateItems(templateId, nextItems);
}

async function deleteTaskTemplateItem(templateId, itemIndex) {
  const template = taskTemplates().find((item) => item.id === templateId);
  if (!template || !template.items[itemIndex]) return;
  const deletedTask = template.items[itemIndex];
  const nextItems = template.items.filter((_, index) => index !== itemIndex);

  if (nextItems.length === 0) {
    await deleteTaskTemplate(templateId);
    return;
  }

  const confirmed = await DailyHome.ask('从模板中移除「' + deletedTask.title + '」？',
    '这会修改模板「' + template.name + '」，已安排的任务会保留。', '从模板移除', true);
  if (!confirmed) return;
  const saved = await persistTaskTemplateItems(templateId, nextItems);
  if (!saved) return;
  renderTaskTemplateList();
  setStatus(`已从模板中删除任务“${deletedTask.title}”。`, '', 4000);
}

async function persistTaskTemplateItems(templateId, items) {
  const templates = taskTemplates();
  const templateIndex = templates.findIndex((item) => item.id === templateId);
  if (templateIndex < 0) return false;
  const previousProfile = profile;
  const nextTemplates = templates.map((template, index) => (
    index === templateIndex ? { ...template, items } : template
  ));
  const baseProfile = normalizedProfile();
  const normalizedNextTemplates = normalizeTaskTemplates(nextTemplates, taskCategories());
  profile = {
    ...baseProfile,
    taskTemplates: normalizedNextTemplates,
    autoPlanning: normalizeAutoPlanning(baseProfile.autoPlanning, normalizedNextTemplates.map((template) => template.id))
  };
  try {
    await saveState();
    return true;
  } catch (error) {
    profile = previousProfile;
    setStatus(`保存模板修改失败：${error.message || String(error)}`, 'error', 5000);
    return false;
  }
}

function checkedTemplateItems(container, items) {
  return Array.from(container.querySelectorAll('input[data-item-index]:checked'),
    (box) => items[Number(box.dataset.itemIndex)]).filter(Boolean);
}

// The importer only reads templates. A selection lives for the duration of this form.
function createTemplatePicker(container, action, initialDate = '') {
  const { el, field, choose, input } = DayUi;
  const templates = taskTemplates();
  const select = choose(templates.map((item) => [item.id, item.name]), templates[0]?.id);
  const date = initialDate ? input('date', initialDate) : null;
  const controls = el('div', 'template-picker-fields');
  const list = el('div', 'template-checklist');
  controls.append(field('任务模板', select));
  if (date) {
    date.required = true;
    controls.append(field('安排日期', date));
  }
  const empty = el('p', 'task-template-empty', '还没有模板。可以在任务列表下方把常用任务存为模板。');
  container.replaceChildren(controls, list, empty);
  controls.hidden = !templates.length;
  empty.hidden = Boolean(templates.length);
  action.hidden = !templates.length;
  let selected = null;
  const refresh = () => {
    const template = templates.find((item) => item.id === select.value);
    if (!template) return;
    renderTemplateChecklist(list, template.items, true, (items) => {
      selected = items.length ? { ...template, items } : null;
      action.disabled = !selected;
      action.textContent = date ? (selected ? '导入 ' + items.length + ' 项' : '导入任务') : '填入编排表';
    });
    list.scrollTop = 0;
  };
  select.addEventListener('change', refresh);
  refresh();
  return { selection: () => selected, date };
}

function renderTemplateChecklist(container, items, defaultChecked, onChange) {
  const bar = document.createElement('div');
  bar.className = 'template-check-head';
  const label = document.createElement('label');
  const all = document.createElement('input');
  all.type = 'checkbox';
  label.append(all, '全选');
  label.hidden = items.length < 2;
  const summary = document.createElement('span');
  summary.setAttribute('aria-live', 'polite');
  bar.append(label, summary);
  container.replaceChildren(bar);
  const boxes = items.map((task, index) => {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = defaultChecked;
    box.dataset.itemIndex = index;
    container.append(createTaskTemplatePreview(task, box));
    return box;
  });
  function sync() {
    const picked = checkedTemplateItems(container, items);
    all.checked = picked.length === items.length;
    all.indeterminate = picked.length > 0 && !all.checked;
    summary.textContent = '已选 ' + picked.length + ' / ' + items.length + ' 项';
    onChange(picked);
  }
  container.onchange = (event) => {
    if (event.target === all) boxes.forEach((box) => { box.checked = all.checked; });
    sync();
  };
  sync();
}

function createTaskTemplatePreview(task, box) {
  const row = document.createElement(box ? 'label' : 'div');
  row.className = 'task-template-preview';

  const time = document.createElement('span');
  time.className = 'task-template-time';
  const crossesMidnight = taskCrossesMidnight(task);
  time.textContent = templateTimeLabel(task);
  if (crossesMidnight) time.classList.add('is-next-day');

  const title = document.createElement('span');
  title.className = 'task-template-title';
  title.textContent = task.title;
  title.title = [task.title, task.planDetails].filter(Boolean).join(' · ');

  const type = document.createElement('span');
  const category = taskCategoryForTask(task);
  type.className = 'task-template-type';
  type.textContent = category ? category.name : '未分配';
  if (category) type.dataset.taskCategoryId = category.id;
  styleTaskCategoryControl(type, category);
  if (box) row.append(box);
  row.append(time, title, type);
  return row;
}

async function addTemplateTasks(template, targetDate) {
  const baseOrder = nextOrderForDate(targetDate);
  const timestamp = Date.now();
  const candidateTasks = template.items.map((task, index) => ({
    id: `template-reuse-${timestamp}-${index}`,
    title: task.title,
    startTime: task.startTime,
    endTime: task.endTime,
    timeUnspecified: !task.startTime,
    date: targetDate,
    weekday: weekdayFromDate(targetDate),
    location: '',
    typeId: task.typeId,
    type: task.type,
    planDetails: task.planDetails || '',
    details: '',
    status: '未评价',
    rawText: '',
    sheetName: '',
    source: 'task-template',
    splitParentId: '',
    timeModel: START_DATE_TIME_MODEL,
    statusPolicy: AUTO_AFTER_END_STATUS_POLICY,
    order: baseOrder + index * 10,
    isDraft: false
  }));
  const analysis = analyzeTaskBatch(candidateTasks);

  if (!analysis.addedTasks.length) {
    throw new Error('所选任务已在这一天的安排中。');
  }
  if (analysis.conflictingAddedTasks.length) {
    const hint = '将新增 ' + analysis.addedTasks.length + ' 项，其中 ' + analysis.conflictingAddedTasks.length
      + ' 项时间重叠。已有安排会保留，重复的任务会跳过。';
    if (!await DailyHome.ask('仍要添加到 ' + targetDate + '？', hint, '确认添加')) return;
  }

  await DayUi.commit({ tasks: tasks.concat(analysis.addedTasks) });
  activePlanningDates.add(targetDate);
  setDateInputValue(taskDateFilter, targetDate);
  renderTasks({ scrollToCurrent: targetDate === formatLocalDate(currentEffectiveNow) });
  const conflictText = analysis.conflictingAddedTasks.length > 0
    ? `，其中 ${analysis.conflictingAddedTasks.length} 条存在时间冲突`
    : '';
  const skipped = analysis.duplicateTasks.length ? `，跳过 ${analysis.duplicateTasks.length} 条重复任务` : '';
  setStatus(`已用「${template.name}」为 ${targetDate} 新增 ${analysis.addedTasks.length} 条安排${skipped}${conflictText}。`, '', 5000);
  return true;
}

function openBatchTemplatePicker() {
  const { d, main, footer } = DayUi.panel('batchTemplatePicker', '导入模板');
  const apply = DayUi.button('填入编排表', () => {
    const template = picker.selection();
    if (!template) return;
    fillDailyPlanFromTemplate(template);
    d.close();
  }, 'day-primary');
  const picker = createTemplatePicker(main, apply);
  footer.append(DayUi.button('取消', () => d.close()), apply);
}

function fillDailyPlanFromTemplate(template) {
  removeUnusedPlanRows();

  template.items.forEach((task) => {
    addDailyPlanRow('', {
      startTime: task.startTime,
      endTime: task.endTime,
      title: task.title,
      planDetails: task.planDetails || '',
      typeId: task.typeId,
      type: task.type
    });
  });

  clearDailyPlanValidationMessage();
  setDailyPlanImportNotice('已填入「' + template.name + '」的 ' + template.items.length + ' 项，核对后再保存。');
}

function newTaskCategory(date) {
  const categories = taskCategories().filter((item) => item.active);
  return taskCategoryById(dailyMoods()[date], categories)
    || taskCategoryById('category-life', categories) || defaultTaskCategory();
}

function createBlankTask(date) {
  const category = newTaskCategory(date);
  return {
    id: 'manual-' + DayUi.uid(),
    title: '',
    startTime: '',
    endTime: '',
    date,
    weekday: '',
    location: '',
    typeId: category ? category.id : '',
    type: category ? category.name : '',
    planDetails: '',
    details: '',
    status: '未评价',
    rawText: '',
    sheetName: '',
    source: 'manual',
    timeModel: START_DATE_TIME_MODEL,
    statusPolicy: AUTO_AFTER_END_STATUS_POLICY,
    order: nextOrderForDate(date),
    isDraft: true
  };
}

function removeGeneratedScheduleTasks(taskItems) {
  return taskItems.filter((task) => {
    if (task.source === 'schedule-template') return false;
    return task.sheetName !== '手动课表';
  });
}

async function clearTasksForSelectedDate() {
  const date = ensureSelectedDate();
  const dateTasks = tasks.filter((task) => isRenderableTask(task) && normalizeDate(task.date) === date);
  if (dateTasks.length === 0) {
    setStatus(`${date} 没有可清空的任务。`, '', 3500);
    return;
  }

  const ownedTaskIds = new Set(dateTasks.map((task) => clean(task.id)).filter(Boolean));
  const deletedTasks = tasks.filter((task) => (
    normalizeDate(task.date) === date || ownedTaskIds.has(clean(task.splitParentId))
  ));
  const extra = deletedTasks.length - dateTasks.length;
  const confirmed = await DailyHome.ask('清空 ' + date + ' 的 ' + dateTasks.length + ' 项任务？',
    (extra ? '另有 ' + extra + ' 个关联分段会一起移除。' : '') + '生活记录和从昨天延续的安排会保留。清空后可以撤销。',
    '确认清空任务', true);
  if (!confirmed) return;
  if (deletedTasks.some((task) => !tasks.includes(task))) {
    setStatus('任务已有变化，请重新核对后再清空。', '', 4000);
    return;
  }
  const deleted = new Set(deletedTasks);
  const nextTasks = tasks.filter((task) => !deleted.has(task));
  const autoPlanning = configuredAutoPlanning();
  const nextProfile = {
    ...normalizedProfile(),
    autoPlanning: {
      ...autoPlanning,
      generatedDates: {
        ...autoPlanning.generatedDates,
        [date]: {
          templateId: 'cleared-by-user',
          generatedAt: new Date().toISOString()
        }
      }
    }
  };

  try {
    await DayUi.commit({ tasks: nextTasks, profile: nextProfile });
  } catch { return; }
  recordTaskDeletion(deletedTasks);
  activePlanningDates.add(date);
  renderTasks();
  showDeletionUndo('已清空 ' + date + ' 的 ' + dateTasks.length + ' 项任务');
}

function displayTaskTime(task, field) {
  const value = task && task[field];
  if (timeToMinutes(value) === null) return '--:--';
  const time = normalizeTime(value);
  if (task && task._viewCarryover) return field === 'startTime' ? `昨日 ${time}` : time;
  if (field === 'endTime' && taskCrossesMidnight(task)) return `次日 ${time}`;
  return time;
}

function taskCrossesMidnight(task) {
  const start = timeToMinutes(task && task.startTime);
  const end = timeToMinutes(task && task.endTime);
  if (start === null || end === null || isAllDayRange(task.startTime, task.endTime)) return false;
  return end < start;
}

function openTaskTimePicker(anchor, taskId, field, value, label, options = {}) {
  if (activeTaskTimePicker) {
    const sameAnchor = activeTaskTimePicker.anchor === anchor;
    void confirmTaskTimePicker();
    if (sameAnchor) return;
  }
  const normalized = timeToMinutes(value) === null ? '00:00' : normalizeTime(value);
  activeTaskTimePicker = {
    anchor,
    taskId,
    field,
    onConfirm: typeof options.onConfirm === 'function' ? options.onConfirm : null
  };
  taskTimePickerTitle.textContent = label;
  taskTimePickerHour.value = normalized.slice(0, 2);
  taskTimePickerMinute.value = normalized.slice(3, 5);
  taskTimePicker.classList.remove('hidden');
  positionTaskTimePicker();
  window.requestAnimationFrame(() => {
    if (!activeTaskTimePicker || activeTaskTimePicker.anchor !== anchor) return;
    taskTimePickerHour.focus();
    taskTimePickerHour.select();
  });
}

function positionTaskTimePicker() {
  if (!activeTaskTimePicker || taskTimePicker.classList.contains('hidden')) return;
  const anchorRect = activeTaskTimePicker.anchor.getBoundingClientRect();
  const pickerRect = taskTimePicker.getBoundingClientRect();
  const margin = 10;
  const maxLeft = Math.max(margin, window.innerWidth - pickerRect.width - margin);
  const left = Math.min(maxLeft, Math.max(margin, anchorRect.left + anchorRect.width / 2 - pickerRect.width / 2));
  const below = anchorRect.bottom + 8;
  const top = below + pickerRect.height <= window.innerHeight - margin
    ? below
    : Math.max(margin, anchorRect.top - pickerRect.height - 8);
  taskTimePicker.style.left = `${Math.round(left)}px`;
  taskTimePicker.style.top = `${Math.round(top)}px`;
}

function taskTimePickerInput(unit) {
  return unit === 'hour' ? taskTimePickerHour : taskTimePickerMinute;
}

function taskTimePickerUnitMax(unit) {
  return unit === 'hour' ? 23 : 59;
}

function sanitizeTaskTimePickerUnit(input, max) {
  const digits = input.value.replace(/\D/g, '').slice(0, 2);
  if (!digits) {
    input.value = '';
    return;
  }
  input.value = String(Math.min(max, Number(digits)));
}

function stepTaskTimePickerUnit(unit, amount) {
  const input = taskTimePickerInput(unit);
  const max = taskTimePickerUnitMax(unit);
  const current = Number(input.value || 0);
  const next = (current + amount + max + 1) % (max + 1);
  input.value = String(next).padStart(2, '0');
  input.focus();
  input.select();
}

function normalizeTaskTimePickerUnit(input, max) {
  sanitizeTaskTimePickerUnit(input, max);
  input.value = String(Math.min(max, Number(input.value || 0))).padStart(2, '0');
}

async function confirmTaskTimePicker() {
  if (!activeTaskTimePicker) return;
  normalizeTaskTimePickerUnit(taskTimePickerHour, 23);
  normalizeTaskTimePickerUnit(taskTimePickerMinute, 59);
  const value = `${taskTimePickerHour.value}:${taskTimePickerMinute.value}`;
  const { onConfirm } = activeTaskTimePicker;
  closeTaskTimePicker();
  if (onConfirm) await onConfirm(value);
}

function closeTaskTimePicker() {
  taskTimePicker.classList.add('hidden');
  activeTaskTimePicker = null;
}

function handleTaskTimePickerKeydown(event) {
  const unit = event.currentTarget === taskTimePickerHour ? 'hour' : 'minute';
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    stepTaskTimePickerUnit(unit, event.key === 'ArrowUp' ? 1 : -1);
  } else if (event.key === 'Enter') {
    event.preventDefault();
    void confirmTaskTimePicker();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    closeTaskTimePicker();
  }
}

function handleTaskTimePickerWheel(event) {
  event.preventDefault();
  const unit = event.currentTarget === taskTimePickerHour ? 'hour' : 'minute';
  stepTaskTimePickerUnit(unit, event.deltaY < 0 ? 1 : -1);
}

function createTypeSelect(value) {
  const categories = taskCategories();
  const selectedId = resolveTaskCategoryId(value, categories, value);
  const selectedCategory = taskCategoryById(selectedId, categories);
  const select = document.createElement('select');
  select.className = 'task-type-select';
  select.setAttribute('aria-label', '任务分类');

  categories.filter((category) => category.active || category.id === selectedId).forEach((category) => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = category.active ? category.name : `${category.name}（已停用）`;
    option.style.backgroundColor = category.color;
    option.style.color = categoryOptionTextColor(category.color);
    select.appendChild(option);
  });

  select.value = selectedCategory ? selectedCategory.id : (select.options[0]?.value || '');
  select.dataset.taskCategoryId = select.value;
  styleTaskCategoryControl(select, taskCategoryById(select.value, categories));
  select.addEventListener('change', () => {
    select.dataset.taskCategoryId = select.value;
    styleTaskCategoryControl(select, taskCategoryById(select.value, categories));
  });
  return select;
}

function styleTaskCategoryControl(control, category) {
  const color = category ? category.color : '#8b96a3';
  const tint = colorWithAlpha(color, 0.2);
  control.style.setProperty('--task-category-color', color);
  control.style.setProperty('--task-category-tint', tint);
  control.style.borderColor = color;
  control.style.backgroundColor = tint;
  if (control.classList.contains('task-card-type-select')) {
    control.title = category ? category.name : '任务分类';
    control.setAttribute('aria-label', `任务分类：${category ? category.name : '未分类'}`);
  }
}

function colorWithAlpha(color, alpha) {
  const match = clean(color).match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!match) return 'rgba(139, 150, 163, 0.1)';
  return `rgba(${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}, ${alpha})`;
}

function categoryOptionTextColor(color) {
  const match = clean(color).match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!match) return '#ffffff';
  const [red, green, blue] = [match[1], match[2], match[3]].map((part) => parseInt(part, 16));
  const luminance = (red * 299 + green * 587 + blue * 114) / 1000;
  return luminance > 160 ? '#24303a' : '#ffffff';
}

function normalizeTaskStatus(value) {
  const status = clean(value);
  return ['已完成', '部分完成', '未完成'].includes(status) ? status : '未评价';
}

function effectiveTaskStatus(task, now = currentEffectiveNow || new Date()) {
  return inferredTaskStatus(task, now);
}

function blurOnEnter(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    event.currentTarget.blur();
  }
}

function renderTasksPreservingScroll() {
  const scrollTop = taskList ? taskList.scrollTop : 0;
  renderTasks({ scrollToCurrent: false, forceScroll: false });
  if (taskList) taskList.scrollTop = scrollTop;
}

function normalizeTaskDayBoundaries() {
  const before = taskNormalizationSignature(tasks);
  const restoredTasks = restoreSplitTaskParents(tasks);
  const orderCounters = new Map();
  tasks = restoredTasks
    .filter((task) => normalizeDate(task.date))
    .sort((a, b) => {
      const dateCompare = normalizeDate(a.date).localeCompare(normalizeDate(b.date));
      return dateCompare || compareTasksByOrderThenTime(a, b);
    })
    .flatMap((task) => normalizeTaskIntoDayPieces(task, normalizeDate(task.date), orderCounters));
  return { changed: before !== taskNormalizationSignature(tasks) };
}

function restoreSplitTaskParents(taskItems) {
  const baseTasks = taskItems
    .filter((task) => !clean(task.splitParentId))
    .map((task) => ({ ...task, splitParentId: '' }));
  const byId = new Map(baseTasks.map((task) => [task.id, task]));

  taskItems.forEach((task) => {
    const parentId = clean(task.splitParentId);
    if (!parentId) return;
    const parent = byId.get(parentId);
    if (parent && parent.endTime === '00:00' && task.startTime === '00:00') {
      parent.endTime = task.endTime;
      return;
    }
    baseTasks.push({ ...task, splitParentId: '' });
  });

  return baseTasks;
}

function compareTasksByOrderThenTime(a, b) {
  const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : Number.MAX_SAFE_INTEGER;
  const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : Number.MAX_SAFE_INTEGER;
  if (orderA !== orderB) return orderA - orderB;
  return normalizeTime(a.startTime).localeCompare(normalizeTime(b.startTime));
}

function normalizeTaskIntoDayPieces(task, date, orderCounters) {
  if (isContinuousTaskModel(task)) {
    return [normalizeTaskPiece(task, normalizeDate(date), task.startTime, task.endTime, '', orderCounters)];
  }
  const start = timeToMinutes(task.startTime);
  const end = timeToMinutes(task.endTime);
  const normalizedDate = normalizeDate(date);
  if (start === null || end === null || end === 0 || start <= end) {
    return [normalizeTaskPiece(task, normalizedDate, task.startTime, task.endTime, '', orderCounters)];
  }

  const nextDate = shiftDate(normalizedDate, 1);
  return [
    normalizeTaskPiece(task, normalizedDate, task.startTime, '00:00', '', orderCounters),
    normalizeTaskPiece(task, nextDate, '00:00', task.endTime, task.id, orderCounters)
  ];
}

function normalizeTaskPiece(task, date, startTime, endTime, splitParentId, orderCounters) {
  return {
    ...task,
    id: splitParentId ? `split-${task.id}-${date}` : task.id,
    date,
    weekday: weekdayFromDate(date),
    startTime,
    endTime,
    splitParentId,
    order: nextNormalizedOrder(date, orderCounters),
    isDraft: !clean(task.title) || !clean(startTime) || !clean(endTime)
  };
}

function nextNormalizedOrder(date, counters) {
  const key = normalizeDate(date) || '__all__';
  const next = (counters.get(key) || 0) + 10;
  counters.set(key, next);
  return next;
}

function taskNormalizationSignature(taskItems) {
  return JSON.stringify(taskItems.map((task) => ({
    id: clean(task.id),
    date: normalizeDate(task.date),
    startTime: clean(task.startTime),
    endTime: clean(task.endTime),
    order: Number(task.order) || 0,
    splitParentId: clean(task.splitParentId)
  })).sort((a, b) => a.id.localeCompare(b.id)));
}

async function deleteTask(taskId) {
  const deletedTasks = tasks.filter((task) => task.id === taskId || clean(task.splitParentId) === taskId);
  if (deletedTasks.length === 0) return;

  try {
    await DayUi.commit({ tasks: tasks.filter((task) => task.id !== taskId && clean(task.splitParentId) !== taskId) });
  } catch { return false; }
  recordTaskDeletion(deletedTasks);
  renderTasks();
  showDeletionUndo('任务已删除');
  return true;
}

function showDeletionUndo(message) {
  publishFloatingTask();
  const entry = taskUndoStack.at(-1);
  setStatus(message, '', 7500);
  const undo = DayUi.button('撤销删除 Ctrl+Z', async () => {
    if (taskUndoStack.at(-1) === entry) await undoTaskDeletion();
  }, 'status-history');
  statusBox.querySelector('.status-box-message')?.append(' ', undo);
}

function recordTaskHistory(entry) {
  taskUndoStack.push(entry);
  if (taskUndoStack.length > TASK_HISTORY_LIMIT) taskUndoStack.shift();
  taskRedoStack.length = 0;
}

function recordTaskDeletion(deletedTasks) {
  recordTaskHistory({
    tasks: deletedTasks.map((task) => ({ ...task })),
    taskIds: deletedTasks.map((task) => task.id)
  });
}

async function applyScheduleChange(shifts, mode) {
  const undo = mode === 'undo';
  const updated = RizhiTaskPlanning.applyMove(tasks, shifts, undo);
  const target = undo ? shifts[0].before : shifts[0].after;
  const previous = tasks;
  tasks = updated;
  try {
    await saveState();
  } catch (error) {
    if (tasks === updated) tasks = previous;
    throw error;
  }
  if (mode === 'move') recordTaskHistory({ shifts });
  if (taskReviewTaskIds.length) exitTaskStatusReview();
  setDateInputValue(taskDateFilter, target.date);
  renderTasks();
  publishFloatingTask(currentEffectiveNow || new Date());
  const targetCard = Array.from(taskList.children).find((card) => card.dataset.taskId === shifts[0].id);
  targetCard?.scrollIntoView({ block: 'nearest' });
  const verb = undo ? '已撤销改期' : mode === 'redo' ? '已重做改期' : '已改期';
  setStatus(`${verb} · ${shifts.length} 项 · ${target.date} ${target.startTime} 起`, '', 6500);
  const reverse = document.createElement('button');
  reverse.type = 'button';
  reverse.className = 'status-history';
  reverse.textContent = undo ? '重做 Ctrl+Y' : '撤销 Ctrl+Z';
  reverse.addEventListener('click', () => void changeTaskHistory(undo));
  statusBox.querySelector('.status-box-message')?.append(' ', reverse);
}

function handleTaskHistoryShortcut(event) {
  if (event.defaultPrevented || !pages.tasks.classList.contains('active') || document.querySelector('dialog[open], .modal:not(.hidden)')) return;
  if ((!event.ctrlKey && !event.metaKey) || event.altKey || isTextEditingElement(event.target)) return;

  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) {
    event.preventDefault();
    void undoTaskDeletion();
  } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
    event.preventDefault();
    void redoTaskDeletion();
  }
}

function handleTaskHistoryUndo() {
  if (isTextEditingElement(document.activeElement)) {
    document.execCommand('undo');
    return;
  }
  void undoTaskDeletion();
}

function handleTaskHistoryRedo() {
  if (isTextEditingElement(document.activeElement)) {
    document.execCommand('redo');
    return;
  }
  void redoTaskDeletion();
}

function isTextEditingElement(element) {
  return element instanceof HTMLInputElement
    || element instanceof HTMLTextAreaElement
    || Boolean(element && element.isContentEditable);
}

async function undoTaskDeletion() { return changeTaskHistory(false); }
async function redoTaskDeletion() { return changeTaskHistory(true); }

async function changeTaskHistory(redo) {
  if (!pages.tasks.classList.contains('active') || document.querySelector('dialog[open], .modal:not(.hidden)')) return;
  const from = redo ? taskRedoStack : taskUndoStack;
  const to = redo ? taskUndoStack : taskRedoStack;
  if (taskHistoryOperationInProgress || !from.length) return;
  taskHistoryOperationInProgress = true;
  const entry = from.at(-1);
  try {
    if (entry.shifts) {
      await applyScheduleChange(entry.shifts, redo ? 'redo' : 'undo');
    } else {
      const ids = new Set(entry.taskIds);
      const existing = new Set(tasks.map((task) => task.id));
      const restored = entry.tasks.filter((task) => !existing.has(task.id));
      if (redo && tasks.some((task) => ids.has(task.id) && !entry.tasks.includes(task))) {
        throw new Error('恢复的任务已经编辑过，请在编辑页确认后再删除。');
      }
      const updated = redo ? tasks.filter((task) => !ids.has(task.id)) : [...tasks, ...restored];
      await DayUi.commit({ tasks: updated });
      renderTasks();
      publishFloatingTask();
      setStatus(redo ? '已重新删除任务。' : `已恢复 ${restored.length} 条任务。`, '', 5000);
    }
    to.push(from.pop());
  } catch (error) {
    setStatus(error.message, 'error', 5000);
  } finally {
    taskHistoryOperationInProgress = false;
  }
}

function handleTaskDragStart(event, taskId) {
  draggedTaskId = taskId;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', taskId);
}

function handleTaskDragEnd() {
  draggedTaskId = '';
  document.querySelectorAll('.task-card.drag-target').forEach((card) => card.classList.remove('drag-target'));
}

function handleTaskDragOver(event) {
  if (!draggedTaskId) return;
  event.preventDefault();
  event.currentTarget.classList.add('drag-target');
}

async function handleTaskDrop(event) {
  event.preventDefault();
  const targetId = event.currentTarget.dataset.taskId;
  event.currentTarget.classList.remove('drag-target');

  if (!draggedTaskId || !targetId || draggedTaskId === targetId) return;

  const selectedDate = clean(taskDateFilter.value);
  const visibleIds = sortTasksForDisplay(tasks.filter((task) => isRenderableTask(task) && normalizeDate(task.date) === selectedDate))
    .map((task) => task.id);
  const fromIndex = visibleIds.indexOf(draggedTaskId);
  const toIndex = visibleIds.indexOf(targetId);

  if (fromIndex < 0 || toIndex < 0) return;

  visibleIds.splice(fromIndex, 1);
  visibleIds.splice(toIndex, 0, draggedTaskId);
  const order = new Map(visibleIds.map((id, index) => [id, (index + 1) * 10]));
  draggedTaskId = '';
  try {
    await DayUi.commit({ tasks: tasks.map((task) => order.has(task.id) ? { ...task, order: order.get(task.id) } : task) });
  } catch { return; }
  renderTasksPreservingScroll();
}

function sortTasksForDisplay(taskItems) {
  return [...taskItems].sort((a, b) => {
    const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : Number.MAX_SAFE_INTEGER;
    const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return normalizeTime(a.startTime).localeCompare(normalizeTime(b.startTime));
  });
}

function updateTaskTemporalView(options = {}) {
  if (!pages.tasks.classList.contains('active') || taskWorkspace.classList.contains('hidden')) return;

  const selectedDate = normalizeDate(taskDateFilter.value);
  const now = currentEffectiveNow;
  const today = formatLocalDate(now);
  const isToday = selectedDate === today;
  const byId = new Map(tasks.map((task) => [task.id, task]));
  let currentTaskId = '';

  taskList.querySelectorAll('.task-card').forEach((card) => {
    const task = byId.get(card.dataset.taskId);
    if (!task) return;
    const stage = classifyTaskStage(task, now);
    for (const value of ['past', 'current', 'future']) card.classList.toggle('task-' + value, value === stage);
    const badge = card.querySelector('.task-stage');
    if (badge) badge.textContent = card.classList.contains('task-time-conflict') ? '时间冲突'
      : stage === 'current' ? '进行中' : !stage ? '待定时间'
        : card.dataset.viewCarryover === 'true' ? '承接昨日'
          : stage === 'past' ? '已结束' : isToday ? '待开始' : weekdayFromDate(task.date);
    DailyHome.updateStatus(card, task, effectiveTaskStatus(task, now));
    if (stage === 'current' && !currentTaskId) currentTaskId = task.id;
  });

  if (!options.scrollToCurrent || !currentTaskId || draggedTaskId) {
    highlightedTaskId = currentTaskId;
    return;
  }

  if (!options.forceScroll && highlightedTaskId === currentTaskId) return;

  const currentCard = Array.from(taskList.querySelectorAll('.task-card'))
    .find((card) => card.dataset.taskId === currentTaskId);
  if (currentCard) {
    const top = Math.max(0, currentCard.offsetTop - taskList.offsetTop);
    taskList.scrollTo({ top, behavior: options.forceScroll ? 'auto' : 'smooth' });
  }

  highlightedTaskId = currentTaskId;
}

function classifyTaskStage(task, now) {
  return classifyTaskAtInstant(task, now);
}

function taskDurationMinutes(task) {
  const start = timeToMinutes(task.startTime);
  const end = timeToMinutes(task.endTime);
  if (start === null || end === null) return 0;
  if (isAllDayRange(task.startTime, task.endTime)) return 24 * 60;
  if (start === end) return 0;
  return end > start ? end - start : (24 * 60 - start) + end;
}

function taskSummaryType(task) {
  const category = taskCategoryForTask(task);
  return category ? category.id : UNASSIGNED_CATEGORY_ID;
}

function sumTaskMinutesByType(taskItems) {
  return taskItems.reduce((summary, task) => {
    const minutes = taskDurationMinutes(task);
    if (minutes <= 0) return summary;
    const type = taskSummaryType(task);
    summary[type] = (summary[type] || 0) + minutes;
    return summary;
  }, Object.fromEntries(taskSummaryCategories().map((category) => [category.id, 0])));
}

function taskSummaryCategories(minutesByType = {}) {
  const categories = taskCategories().filter((category) => category.active || (minutesByType[category.id] || 0) > 0);
  return [
    ...categories,
    { id: UNASSIGNED_CATEGORY_ID, name: '未分配', color: '#8b96a3', cycleEnabled: false, focusMinutes: 50, breakMinutes: 10, active: true }
  ];
}

function formatDurationHours(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0小时';
  const hours = minutes / 60;
  const rounded = Math.round(hours * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}小时`;
}

function formatPercent(value, total) {
  if (!total) return '0%';
  return `${Math.round((value / total) * 100)}%`;
}

function dateRangeForProfileStats(rangeType, baseDate) {
  const parsedBase = parseLocalDate(normalizeDate(baseDate));
  const base = parsedBase || new Date();
  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const end = new Date(start);

  if (rangeType === 'day') {
    return { start: formatLocalDate(start), end: formatLocalDate(end) };
  }

  if (rangeType === 'week') {
    const mondayOffset = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - mondayOffset);
    end.setTime(start.getTime());
    end.setDate(start.getDate() + 6);
    return { start: formatLocalDate(start), end: formatLocalDate(end) };
  }

  if (rangeType === 'month') {
    start.setDate(1);
    end.setFullYear(start.getFullYear(), start.getMonth() + 1, 0);
    return { start: formatLocalDate(start), end: formatLocalDate(end) };
  }

  if (rangeType === 'quarter') {
    const quarterStartMonth = Math.floor(start.getMonth() / 3) * 3;
    start.setMonth(quarterStartMonth, 1);
    end.setFullYear(start.getFullYear(), quarterStartMonth + 3, 0);
    return { start: formatLocalDate(start), end: formatLocalDate(end) };
  }

  start.setMonth(0, 1);
  end.setFullYear(start.getFullYear(), 11, 31);
  return { start: formatLocalDate(start), end: formatLocalDate(end) };
}

function findConflictingTaskIds(taskItems) {
  const conflicted = new Set();
  const ranges = taskItems.map((task) => ({ task, interval: taskInterval(task) }))
    .filter((item) => item.interval).sort((a, b) => a.interval.start - b.interval.start);
  // Every overlapping interval either overlaps the longest-running predecessor
  // or was itself already marked when it became the longest-running one.
  let furthest;
  for (const item of ranges) {
    if (furthest && item.interval.start < furthest.interval.end) {
      if (item.task.id) conflicted.add(item.task.id);
      if (furthest.task.id) conflicted.add(furthest.task.id);
    }
    if (!furthest || item.interval.end > furthest.interval.end) furthest = item;
  }

  return conflicted;
}

function findConflictingRangeIndexes(items) {
  const conflicted = new Set();
  const ranges = items.map((item, index) => ({
    index,
    intervals: item.startTime || item.endTime
      ? rangeToStartDayInterval(item.startTime, item.endTime)
      : inputRangeToStartDayInterval(item.timeRange)
  })).filter((item) => item.intervals.length > 0);

  for (let firstIndex = 0; firstIndex < ranges.length; firstIndex += 1) {
    for (let secondIndex = firstIndex + 1; secondIndex < ranges.length; secondIndex += 1) {
      if (!rangesOverlap(ranges[firstIndex].intervals, ranges[secondIndex].intervals)) continue;
      conflicted.add(ranges[firstIndex].index);
      conflicted.add(ranges[secondIndex].index);
    }
  }

  return conflicted;
}

function nextOrderForDate(date, counters = null) {
  const normalizedDate = normalizeDate(date);
  const counterKey = normalizedDate || '__all__';

  if (counters && counters.has(counterKey)) {
    const next = counters.get(counterKey) + 10;
    counters.set(counterKey, next);
    return next;
  }

  const maxOrder = tasks
    .filter((task) => normalizeDate(task.date) === normalizedDate)
    .reduce((max, task) => Math.max(max, Number(task.order) || 0), 0);
  const next = maxOrder + 10;

  if (counters) counters.set(counterKey, next);
  return next;
}

function ensureSelectedDate() {
  if (!taskDateFilter.value) {
    setDateInputValue(taskDateFilter, formatLocalDate(new Date()));
  }

  return clean(taskDateFilter.value);
}

function mergeJournals(currentJournals, importedJournals) {
  const journalMap = new Map(currentJournals.map((journal) => [journalIdentity(journal), journal]));

  importedJournals.forEach((journal) => {
    const key = journalIdentity(journal);
    const tagIds = journalTagIds(journal);
    const media = Array.isArray(journal.media)
      ? normalizeJournalMedia(journal.media)
      : normalizeJournalMedia(journalMap.get(key) && journalMap.get(key).media);
    if (!key || (!journal.content && !RizhiDayTools.moments(journal).length && tagIds.length === 0 && media.length === 0)) return;

    journalMap.set(key, {
      ...journal,
      id: journal.id || `journal-${Date.now()}`,
      date: journalPrimaryDate(journal),
      dateRangeStart: normalizeDate(journal.dateRangeStart),
      dateRangeEnd: normalizeDate(journal.dateRangeEnd),
      sheetName: clean(journal.sheetName),
      content: clean(journal.content),
      tagIds,
      media,
      source: clean(journal.source) || 'manual',
      updatedAt: journal.updatedAt || (currentJournals.length ? new Date().toISOString() : undefined)
    });
  });

  return Array.from(journalMap.values()).sort(compareJournals);
}

function normalizeJournalCollection(items) {
  return removeEmptyJournalEntries(mergeJournals([], items));
}

function normalizeJournalMedia(media) {
  if (!Array.isArray(media)) return [];
  return media.map((item) => {
    if (!item || typeof item !== 'object') return null;
    const kind = ['image', 'video', 'live', 'audio'].includes(item.kind) ? item.kind : 'image';
    const sourcePath = clean(item.sourcePath);
    const previewPath = clean(item.previewPath) || sourcePath;
    if (!sourcePath && !previewPath) return null;
    return {
      id: clean(item.id) || `media-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      kind,
      originalName: clean(item.originalName) || '未命名附件',
      contentType: clean(item.contentType),
      size: Number(item.size) || 0,
      uploadedAt: clean(item.uploadedAt),
      annotation: clean(item.annotation),
      mediaRoot: clean(item.mediaRoot),
      sourcePath,
      previewPath,
      thumbnailPath: clean(item.thumbnailPath),
      motionSourcePath: clean(item.motionSourcePath),
      motionPreviewPath: clean(item.motionPreviewPath)
    };
  }).filter(Boolean);
}

function journalHasCustomContent(journal) {
  return Boolean(
    clean(journal && journal.content)
    || RizhiDayTools.moments(journal).length
    || journalTagIds(journal).length
    || normalizeJournalMedia(journal && journal.media).length
  );
}

function removeEmptyJournalEntries(items) {
  return (Array.isArray(items) ? items : []).filter(journalHasCustomContent);
}

async function saveSelectedJournal() {
  if (journalDateChangePending || journalSaving) return false;
  if (!hasUnsavedJournalChanges()) return true;
  const date = committedDateInputValue(journalDate) || normalizeDate(journalDate.value);

  return saveJournalForDate(date);
}

function journalRemovalAction(existing) {
  if (!existing || clean(journalContent.value)) return '';
  if (clean(existing.content)) return '清空正文';
  if (journalTagIds(existing).length && !selectedJournalTagIds(journalTag).length
    && !existing.media?.length && !RizhiDayTools.moments(existing).length) return '移除记录';
  return '';
}

async function saveJournalForDate(date) {
  if (journalSaving) return false;
  journalSaving = true;
  saveJournalButton.disabled = true;
  try {
    const action = journalRemovalAction(findJournalForDate(date, date));
    if (action === '清空正文' && !await DailyHome.ask('清空这一天的正文？',
      date + ' 的文字将被清空，随手记、录音和其他附件会保留。', '确认清空', true)) return false;
    if (action === '移除记录' && !await DailyHome.ask('移除这一天的记录？',
      date + ' 只留下了日子印记。取消全部印记后，这一天会从过往记录中消失。', '确认移除', true)) return false;
    return await persistJournal(date);
  } finally {
    journalSaving = false;
    if (!journalDateChangePending) updateJournalDirtyState();
  }
}

async function persistJournal(date) {
  const content = clean(journalContent.value);
  const tagIds = selectedJournalTagIds(journalTag);
  const existingJournal = findJournalForDate(date, date);
  const media = normalizeJournalMedia(existingJournal && existingJournal.media);

  if (!date) {
    journalSaveState.textContent = '请先选择日期';
    return false;
  }

  const previous = journals;
  const otherDates = journals.filter((item) => journalIdentity(item) !== date);
  journals = mergeJournals(otherDates, [{
    ...(existingJournal && journalIdentity(existingJournal) === date ? existingJournal : {}),
    id: existingJournal && journalIdentity(existingJournal) === date ? existingJournal.id : `journal-${date}`,
    date,
    sheetName: '',
    content,
    tagIds,
    media,
    source: 'manual',
    updatedAt: new Date().toISOString()
  }]);

  journals = removeEmptyJournalEntries(journals);

  const pending = journals;
  try {
    await saveState();
  } catch {
    if (journals === pending) journals = previous;
    journalSaveState.textContent = '保存失败';
    window.whbr.setJournalDirty(true);
    return false;
  }
  renderJournalList();
  Life.renderDay();
  journalSaveState.textContent = content || tagIds.length || media.length || RizhiDayTools.moments(existingJournal).length ? '已保存' : '已清空';
  return true;
}

function hasUnsavedJournalChanges(dateOverride = '') {
  if (!journalContent || !journalDate) return false;
  const date = normalizeDate(dateOverride || committedDateInputValue(journalDate) || journalDate.value);
  const content = clean(journalContent.value);
  const tagIds = selectedJournalTagIds(journalTag);

  if (!date) return Boolean(content || tagIds.length);

  const journal = findJournalForDate(date, date);
  const savedContent = journal ? clean(journal.content) : '';
  const savedTagIds = journal ? journalTagIds(journal) : [];
  return content !== savedContent || tagIds.join('|') !== savedTagIds.join('|');
}

async function handleJournalDateCommit(nextDate, previousDate) {
  if (!previousDate || !hasUnsavedJournalChanges(previousDate)) {
    renderSelectedJournal();
    return;
  }

  journalDateChangePending = true;
  try {
    const choice = await openJournalUnsavedModal(previousDate);
    if (choice === 'cancel') {
      setDateInputValue(journalDate, previousDate);
      return;
    }

    if (choice === 'save') {
      const saved = await saveJournalForDate(previousDate);
      if (!saved) {
        setDateInputValue(journalDate, previousDate);
        return;
      }
    }

    setDateInputValue(journalDate, nextDate);
    renderSelectedJournal();
  } finally {
    journalDateChangePending = false;
    DailyHome.syncHeader();
    updateJournalDirtyState();
  }
}

function updateJournalDirtyState() {
  if (!journalSaveState) return;
  const dirty = hasUnsavedJournalChanges();
  window.whbr.setJournalDirty(dirty || JournalVoice.busy());
  const date = committedDateInputValue(journalDate);
  const existing = findJournalForDate(date, date);
  const clearing = dirty && journalRemovalAction(existing);
  saveJournalButton.disabled = !dirty || journalSaving || journalDateChangePending;
  saveJournalButton.textContent = clearing ? clearing + '…' : '保存记录';
  saveJournalButton.classList.toggle('warn-action', Boolean(clearing));
  if (dirty && journalSaveState.textContent !== '保存失败') journalSaveState.textContent = '尚未保存';
  else if (!dirty && ['尚未保存', '保存失败'].includes(journalSaveState.textContent)) journalSaveState.textContent = existing ? '已保存' : '';
}

async function confirmLeaveRecordsPageIfNeeded(targetPage) {
  if (targetPage === 'records') return true;
  if (!pages.records.classList.contains('active')) return true;
  if (!hasUnsavedJournalChanges()) return true;

  const choice = await openJournalUnsavedModal();
  if (choice === 'cancel') return false;
  if (choice === 'discard') {
    renderSelectedJournal();
    return true;
  }

  return saveSelectedJournal();
}

function openJournalUnsavedModal(date = committedDateInputValue(journalDate)) {
  if (pendingJournalUnsavedResolver) return Promise.resolve('cancel');
  document.getElementById('journalUnsavedHint').textContent = '离开前，要保存 ' + date + ' 的更改吗？';
  journalUnsavedModal.classList.remove('hidden');
  journalUnsavedModal.showModal();
  cancelJournalNavigationButton.focus();
  return new Promise((resolve) => {
    pendingJournalUnsavedResolver = resolve;
  });
}

function resolveJournalUnsavedChoice(choice) {
  if (!pendingJournalUnsavedResolver) return;
  journalUnsavedModal.close();
  journalUnsavedModal.classList.add('hidden');
  const resolver = pendingJournalUnsavedResolver;
  pendingJournalUnsavedResolver = null;
  resolver(choice);
}

async function openMediaUploadModal() {
  const date = committedDateInputValue(journalDate) || normalizeDate(journalDate.value);
  if (!date) {
    await window.whbr.showMessageBox({ type: 'warning', title: '请选择日期', message: '请先选择要归档照片的记录日期。' });
    return;
  }

  pendingMediaItems = [];
  if (mediaUploadPreviewList) mediaUploadPreviewList.replaceChildren();
  if (mediaUploadStatus) mediaUploadStatus.textContent = '正在创建临时手机上传通道…';
  if (mediaNetworkDebug) mediaNetworkDebug.textContent = '正在创建并检测本机上传服务…';
  if (confirmMediaUploadButton) confirmMediaUploadButton.disabled = true;
  mediaUploadModal.classList.remove('hidden');

  const result = await window.whbr.media.startUploadSession(date);
  if (mediaUploadModal.classList.contains('hidden')) {
    if (result.ok) await window.whbr.media.cancelUpload(result.sessionId);
    return;
  }
  if (!result.ok) {
    if (mediaUploadStatus) mediaUploadStatus.textContent = result.error && result.error.message ? result.error.message : '无法创建上传通道。';
    return;
  }

  activeMediaUploadSession = {
    id: result.sessionId,
    uploadUrl: result.uploadUrl,
    date,
    diagnostics: result.diagnostics || null,
    networkEvents: Array.isArray(result.networkEvents) ? result.networkEvents : []
  };
  mediaUploadQr.src = result.qrDataUrl;
  mediaUploadQr.hidden = false;
  if (mediaUploadHint) mediaUploadHint.textContent = 'Android 或 iPhone 连接同一局域网后扫码。15 分钟内可用多台手机上传，全部传完后再保存。';
  if (mediaUploadStatus) mediaUploadStatus.textContent = '等待手机上传…';
  renderMediaNetworkDebug();
}

async function closeMediaUploadModal(saved = false) {
  if (activeMediaUploadSession?.saving) return;
  if (!saved && pendingMediaItems.some(item => !item.removed)
    && !await DailyHome.ask('放弃这次上传？', '已接收的内容还没有加入日记。关闭后需重新上传，手机上的原件不受影响。', '放弃上传', true)) return;
  const sessionId = activeMediaUploadSession && activeMediaUploadSession.id;
  activeMediaUploadSession = null;
  pendingMediaItems = [];
  mediaUploadPreviewList.replaceChildren();
  if (mediaUploadModal) mediaUploadModal.classList.add('hidden');
  if (mediaUploadQr) mediaUploadQr.removeAttribute('src');
  if (sessionId) await window.whbr.media.cancelUpload(sessionId);
}

function handleMobileMediaUploaded(payload) {
  if (!activeMediaUploadSession || payload.sessionId !== activeMediaUploadSession.id) return;
  const received = Array.isArray(payload.items) ? payload.items : [];
  received.forEach((item) => {
    if (!pendingMediaItems.some((current) => current.id === item.id)) pendingMediaItems.push({ ...item, removed: false });
  });
  renderPendingMediaItems(true);
  renderMediaNetworkDebug();
}

function handleMediaNetworkEvent(payload) {
  if (!activeMediaUploadSession || payload.sessionId !== activeMediaUploadSession.id) return;
  if (payload.event) activeMediaUploadSession.networkEvents.push(payload.event);
  if (activeMediaUploadSession.networkEvents.length > 30) activeMediaUploadSession.networkEvents.shift();
  renderMediaNetworkDebug();
}

function renderMediaNetworkDebug() {
  if (!mediaNetworkDebug) return;
  const session = activeMediaUploadSession;
  if (!session) {
    mediaNetworkDebug.textContent = '上传通道尚未创建。请关闭窗口后重新点击“上传照片”。';
    return;
  }
  const diagnostics = session.diagnostics || {};
  const events = Array.isArray(session.networkEvents) ? session.networkEvents : [];
  const isPhoneAddress = (address) => address && address !== '127.0.0.1' && address !== '::1' && !address.startsWith('::ffff:127.');
  const phoneConnected = events.some((event) => event.type === 'page-served' && isPhoneAddress(event.remoteAddress));
  const phoneRequested = events.some((event) => event.type === 'http-request' && isPhoneAddress(event.remoteAddress));
  const receivedContent = pendingMediaItems.filter((item) => !item.removed).length;
  const loopbackReady = diagnostics.loopback && diagnostics.loopback.ok;

  if (!loopbackReady) {
    mediaNetworkDebug.textContent = '电脑端上传服务没有通过自检，二维码暂时无法使用。请关闭此窗口后重新生成二维码；若仍失败，请检查防火墙是否阻止了日织。';
  } else if (receivedContent > 0) {
    mediaNetworkDebug.textContent = `连接正常：已从手机收到 ${receivedContent} 个内容。请在右侧填写注释后点击“确认并保存”。`;
  } else if (phoneConnected) {
    mediaNetworkDebug.textContent = '连接正常：手机已成功打开上传页面。现在可在手机上选择内容并点击“上传到电脑”。';
  } else if (phoneRequested) {
    mediaNetworkDebug.textContent = '手机正在连接电脑，请稍候；若页面长期无法打开，请确认两台设备在同一 Wi‑Fi，且没有开启会隔离局域网设备的 VPN 或访客网络。';
  } else {
    mediaNetworkDebug.textContent = '电脑端上传通道已准备好，正在等待手机扫码连接。若扫码后无法打开页面，请确认手机和电脑连接同一 Wi‑Fi，并关闭会阻断局域网访问的 VPN。';
  }
}

function handleMediaUploadExpired(payload) {
  if (payload.sessionId !== activeMediaUploadSession?.id) return;
  mediaUploadQr.hidden = true;
  mediaUploadHint.textContent = '二维码已过期，已经接收的内容仍可保存。';
}

function renderPendingMediaItems(append = false) {
  MediaOrganizer.render(mediaUploadPreviewList, pendingMediaItems, true, append);
  const count = pendingMediaItems.filter(item => !item.removed).length;
  mediaUploadStatus.textContent = '已选 ' + count + ' 项，可调整顺序、文件名和备注。';
  confirmMediaUploadButton.disabled = !count || !!activeMediaUploadSession?.saving;
}

async function confirmMediaUpload() {
  const session = activeMediaUploadSession;
  if (!session || session.saving || !pendingMediaItems.some(item => !item.removed)) return;
  session.saving = true;
  confirmMediaUploadButton.disabled = closeMediaUploadModalButton.disabled = cancelMediaUploadButton.disabled = true;
  mediaUploadPreviewList.inert = true;
  mediaUploadStatus.textContent = '正在保存到 ' + session.date + '…';
  try {
    const entries = pendingMediaItems.map(({id, name, annotation, removed}) => ({id, name, annotation, removed}));
    const result = await window.whbr.media.confirmUpload(session.id, session.date, entries);
    if (!result.ok) throw new Error(result.error?.message || '保存失败，请重试。');
    const existing = journals.find(entry => journalIdentity(entry) === session.date);
    const entry = { id: 'journal-' + session.date, date: session.date, content: '', tagIds: [], ...existing,
      media: [...(existing?.media || []), ...normalizeJournalMedia(result.media)], updatedAt: new Date().toISOString() };
    await DayUi.commit({ journals: journals.filter(j => j !== existing).concat(entry).sort(compareJournals) });
    renderJournalList();
    Life.renderDay();
    updateJournalDirtyState();
    session.saving = false;
    await closeMediaUploadModal(true);
    setStatus('已保存 ' + result.media.length + ' 项到相册。', '', 3200);
  } catch (error) {
    mediaUploadStatus.textContent = error.message;
  } finally {
    session.saving = false;
    mediaUploadPreviewList.inert = false;
    closeMediaUploadModalButton.disabled = cancelMediaUploadButton.disabled = false;
    confirmMediaUploadButton.disabled = !pendingMediaItems.some(item => !item.removed);
  }
}

function mediaKindLabel(kind) {
  if (kind === 'video') return '视频（已生成兼容播放版本）';
  if (kind === 'live') return '实况照片';
  return '图片';
}

function removePendingMediaItem(mediaId) {
  const item = pendingMediaItems.find((current) => current.id === mediaId);
  if (!item) return;
  item.removed = true;
  renderPendingMediaItems();
  if (confirmMediaUploadButton) confirmMediaUploadButton.disabled = pendingMediaItems.every((current) => current.removed);
}

function createMediaThumbElement(media, options = {}) {
  const interactive = options.interactive !== false;
  const element = interactive ? document.createElement('button') : document.createElement('div');
  element.className = interactive ? 'media-thumbnail-button' : 'media-thumbnail';
  if (interactive) {
    element.type = 'button';
    element.title = `查看 ${media.originalName || '附件'}`;
    element.addEventListener('click', () => void openMediaViewModal(media, { pending: Boolean(options.pending) }));
  }
  const image = document.createElement('img');
  image.alt = media.originalName || mediaKindLabel(media.kind);
  image.className = 'media-thumbnail-image';
  const badge = document.createElement('span');
  badge.className = 'media-kind-badge';
  badge.textContent = media.kind === 'video' ? '▶' : media.kind === 'live' ? 'LIVE' : '图片';
  element.append(image, badge);
  const directUrl = media.thumbnailUrl || '';
  if (directUrl) image.src = directUrl;
  else if (media.thumbnailPath) void setMediaImageSource(image, media.thumbnailPath, media.mediaRoot);
  else element.classList.add('media-thumbnail-fallback');
  return element;
}

async function setMediaImageSource(image, relativePath, mediaRoot = '') {
  const url = await mediaFileUrl(relativePath, mediaRoot);
  if (url) image.src = url;
}

async function mediaFileUrl(relativePath, mediaRoot = '') {
  if (!relativePath) return '';
  const cacheKey = `${mediaRoot}|${relativePath}`;
  if (mediaUrlCache.has(cacheKey)) return mediaUrlCache.get(cacheKey);
  const result = await window.whbr.media.getFileUrl(relativePath, mediaRoot);
  const url = result && result.ok ? result.url : '';
  mediaUrlCache.set(cacheKey, url);
  return url;
}

async function openMediaViewModal(media, options = {}) {
  const isPending = Boolean(options.pending);
  mediaViewTitle.textContent = media.originalName || mediaKindLabel(media.kind);
  mediaViewContent.replaceChildren();
  if (!isPending && media.kind === 'live' && window.whbr && window.whbr.media && window.whbr.media.repairLive) {
    const repair = await window.whbr.media.repairLive(media);
    if (repair && repair.ok && repair.repaired) mediaUrlCache.clear();
  }
  const previewUrl = media.previewUrl || await mediaFileUrl(media.previewPath || media.sourcePath, media.mediaRoot);
  const motionSourceUrl = await mediaFileUrl(media.motionSourcePath, media.mediaRoot);
  const motionPreviewUrl = media.motionPreviewUrl || await mediaFileUrl(media.motionPreviewPath, media.mediaRoot);
  if (media.kind === 'video') {
    const video = document.createElement('video');
    video.className = 'media-view-video';
    video.controls = true;
    video.preload = 'metadata';
    video.src = previewUrl;
    mediaViewContent.appendChild(video);
  } else if (media.kind === 'live') {
    const instruction = document.createElement('p');
    instruction.className = 'media-live-instruction';
    instruction.textContent = '按住或点击图片可播放完整实况动态；播放结束后会回到静态照片。';
    const liveStage = document.createElement('div');
    liveStage.className = 'live-media-stage';
    const photo = document.createElement('img');
    photo.src = previewUrl;
    photo.alt = media.originalName || '实况照片';
    const motion = document.createElement('video');
    const primaryMotionUrl = motionSourceUrl || motionPreviewUrl;
    const compatibilityMotionUrl = motionSourceUrl && motionPreviewUrl && motionSourceUrl !== motionPreviewUrl
      ? motionPreviewUrl
      : '';
    let usingCompatibilityPreview = false;
    motion.src = primaryMotionUrl;
    motion.muted = true;
    motion.loop = false;
    motion.preload = 'auto';
    motion.playsInline = true;
    const resetMotion = () => {
      motion.classList.remove('is-playing');
      motion.pause();
      motion.currentTime = 0;
    };
    const startMotion = () => {
      motion.currentTime = 0;
      motion.classList.add('is-playing');
      void motion.play().catch(resetMotion);
    };
    const useCompatibilityPreview = () => {
      if (!compatibilityMotionUrl || usingCompatibilityPreview) {
        resetMotion();
        return;
      }
      usingCompatibilityPreview = true;
      const shouldContinuePlaying = motion.classList.contains('is-playing');
      motion.src = compatibilityMotionUrl;
      motion.load();
      if (shouldContinuePlaying) motion.addEventListener('canplay', startMotion, { once: true });
    };
    motion.addEventListener('ended', resetMotion);
    motion.addEventListener('error', useCompatibilityPreview);
    liveStage.addEventListener('pointerdown', startMotion);
    liveStage.addEventListener('click', (event) => {
      if (event.detail === 0) startMotion();
    });
    liveStage.append(photo, motion);
    mediaViewContent.append(instruction, liveStage);
  } else {
    const image = document.createElement('img');
    image.className = 'media-view-image';
    image.src = previewUrl;
    image.alt = media.originalName || '图片附件';
    mediaViewContent.appendChild(image);
  }
  if (isPending) {
    const pendingActions = document.createElement('div');
    pendingActions.className = 'media-view-pending-actions';
    const hint = document.createElement('span');
    hint.textContent = '这是待保存内容；确认前仍可移除。';
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'danger-button';
    removeButton.textContent = '移除这项内容';
    removeButton.addEventListener('click', () => {
      removePendingMediaItem(media.id);
      void closeMediaViewModal();
    });
    pendingActions.append(hint, removeButton);
    mediaViewContent.appendChild(pendingActions);
    mediaViewModal.classList.remove('hidden');
    return;
  }
  const annotationField = document.createElement('label');
  annotationField.className = 'media-annotation-field';
  const annotationLabel = document.createElement('span');
  annotationLabel.textContent = '文字注释';
  const annotation = document.createElement('textarea');
  annotation.className = 'media-view-annotation';
  annotation.maxLength = 1000;
  annotation.placeholder = '为这项内容添加文字注释';
  annotation.value = media.annotation || '';
  const annotationStatus = document.createElement('small');
  annotationStatus.className = 'media-annotation-save-state';
  const annotationHeader = document.createElement('div');
  annotationHeader.className = 'media-annotation-header';
  let savedAnnotation = annotation.value;
  const commitAnnotation = () => saveMediaAnnotation(media, annotation, annotationStatus, () => savedAnnotation, (value) => {
    savedAnnotation = value;
    activeMediaAnnotationDirty = false;
  });
  activeMediaAnnotationCommit = commitAnnotation;
  activeMediaAnnotationDirty = false;
  annotation.addEventListener('focus', () => {
    activeMediaAnnotationEditor = annotation;
  });
  annotation.addEventListener('blur', () => {
    if (activeMediaAnnotationEditor === annotation) activeMediaAnnotationEditor = null;
    void commitAnnotation();
  });
  annotation.addEventListener('input', () => {
    activeMediaAnnotationDirty = annotation.value.trim().slice(0, 1000) !== savedAnnotation;
    annotationStatus.textContent = activeMediaAnnotationDirty ? '未保存' : '已更新';
  });
  annotationHeader.append(annotationLabel, annotationStatus);
  annotationField.append(annotationHeader, annotation);
  mediaViewContent.appendChild(annotationField);
  mediaViewModal.classList.remove('hidden');
}

async function saveMediaAnnotation(media, input, status, getSavedAnnotation, setSavedAnnotation) {
  const annotation = input.value.trim().slice(0, 1000);
  if (annotation === getSavedAnnotation()) return;

  input.disabled = true;
  status.textContent = '正在保存…';
  try {
    const updated = await updateMediaAnnotation(media.id, annotation);
    if (!updated) throw new Error('没有找到对应附件。');
    media.annotation = annotation;
    setSavedAnnotation(annotation);
    status.textContent = '已更新';
  } catch (error) {
    status.textContent = `保存失败：${error.message || '未知错误'}`;
  } finally {
    input.disabled = false;
  }
}

async function updateMediaAnnotation(mediaId, annotation) {
  let updated = false;
  journals = journals.map((journal) => {
    const currentMedia = normalizeJournalMedia(journal.media);
    let journalUpdated = false;
    const nextMedia = currentMedia.map((item) => {
      if (item.id !== mediaId) return item;
      updated = true;
      journalUpdated = true;
      return { ...item, annotation };
    });
    return journalUpdated ? { ...journal, media: nextMedia } : journal;
  });
  if (!updated) return false;
  await saveState();
  return true;
}

async function closeMediaViewModal() {
  if (!mediaViewModal) return false;
  if (activeMediaAnnotationDirty) {
    const response = await window.whbr.showMessageBox({
      type: 'question',
      title: '保存文字注释？',
      message: '文字注释有尚未保存的修改。',
      buttons: ['保存并关闭', '不保存', '取消'],
      defaultId: 0,
      cancelId: 2
    });
    if (!response || response.response === 2) return false;
    if (response.response === 0 && activeMediaAnnotationCommit) await activeMediaAnnotationCommit();
  }
  if (activeMediaAnnotationEditor) activeMediaAnnotationEditor.blur();
  activeMediaAnnotationEditor = null;
  activeMediaAnnotationCommit = null;
  activeMediaAnnotationDirty = false;
  mediaViewModal.classList.add('hidden');
  mediaViewContent.replaceChildren();
  return true;
}

function renderSelectedJournal() {
  journalLastCursorPosition = null;
  document.getElementById('journalVoiceStatus').textContent = '';
  const date = clean(journalDate.value);
  const journal = findJournalForDate(normalizeDate(date), date);
  journalContent.value = journal ? journal.content : '';
  setSelectedJournalTagIds(journalTag, journal ? journalTagIds(journal) : []);
  renderTagPicker(journalTag, journalTagPaletteButton, journalTagPalette);
  journalSaveState.textContent = journal ? '已保存' : '';
  Life.renderDay();
  updateJournalDirtyState();
  DailyHome.syncHeader();
}

function preserveRecordsScroll(callback) {
  const scroller = recordsLayout;
  const anchor = journalList || document.querySelector('.records-list-panel');
  const previousScrollTop = scroller ? scroller.scrollTop : 0;
  const previousAnchorTop = anchor ? anchor.getBoundingClientRect().top : 0;
  const activeElement = document.activeElement;

  callback();

  if (!scroller || !anchor) return;

  const restore = () => {
    const nextAnchorTop = anchor.getBoundingClientRect().top;
    scroller.scrollTop = previousScrollTop + (nextAnchorTop - previousAnchorTop);
    if (activeElement && typeof activeElement.focus === 'function') {
      activeElement.focus({ preventScroll: true });
    }
  };

  restore();
  requestAnimationFrame(restore);
}

function renderJournalListPreservingScroll() {
  preserveRecordsScroll(() => renderJournalList());
}

function refreshJournalFilterViewPreservingScroll() {
  preserveRecordsScroll(() => {
    updateJournalFilterControls();
    renderJournalList();
  });
}

function renderJournalList() {
  ensureJournalViewDate();
  journalList.innerHTML = '';
  recordsListPanel.classList.toggle('no-records', !journals.length);

  const visibleJournals = filteredJournalsForList();

  if (visibleJournals.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = journals.length === 0
    ? '还没有记录。想写的时候，点右上角「返回写记录」。'
      : '没有符合当前筛选条件的记录。';
    journalList.appendChild(empty);
    return;
  }

  visibleJournals.forEach((journal) => {
    const item = document.createElement('button');
    item.className = 'journal-item';
    item.type = 'button';
    item.title = '查看 ' + journalDisplayDate(journal) + ' 的记录';
    item.addEventListener('click', () => {
      openJournalEntry(journal);
    });

    const title = document.createElement('strong');
    title.className = 'journal-item-title';
    title.innerHTML = '';
    const dateText = document.createElement('span');
    dateText.className = 'journal-item-date';
    dateText.textContent = journalDisplayDate(journal);
    title.appendChild(dateText);
    const tagBadges = createJournalTagBadges(journalTagIds(journal));
    if (tagBadges) title.appendChild(tagBadges);
    const preview = document.createElement('span');
    preview.className = 'journal-item-preview';
    const mediaCount = normalizeJournalMedia(journal.media).length;
    preview.textContent = journal.content || Life.momentText(journal) || (journal.media?.some(m => m.kind === 'audio')
      ? '日记录音' : mediaCount ? `已添加 ${mediaCount} 个照片或视频附件。` : '日子印记');
    item.append(title, preview);
    journalList.appendChild(item);
  });
}

function filteredJournalsForList() {
  let visibleJournals = journals;

  if (appliedJournalSearch) {
    const searchTerm = appliedJournalSearch.toLocaleLowerCase();
    visibleJournals = visibleJournals.filter((journal) => journalSearchText(journal).toLocaleLowerCase().includes(searchTerm));
  }

  if (journalFilterMode === 'date') {
    const selectedDate = normalizeDate(journalViewDate ? journalViewDate.value : '');
    if (!selectedDate) return [];
    visibleJournals = visibleJournals.filter((journal) => journalPrimaryDate(journal) === selectedDate);
  }

  if (journalFilterMode === 'tag') {
    if (appliedJournalTagFilters.length === 0) return visibleJournals;
    visibleJournals = visibleJournals.filter((journal) => {
      const ids = new Set(journalTagIds(journal));
      return appliedJournalTagFilters.every((tagId) => ids.has(tagId));
    });
  }

  return visibleJournals;
}

function commitJournalSearch() {
  const searchTerm = clean(journalSearchInput ? journalSearchInput.value : '');
  if (searchTerm === appliedJournalSearch) return;
  appliedJournalSearch = searchTerm;
  renderJournalListPreservingScroll();
}

function journalSearchText(journal) {
  const tags = journalTagIds(journal).map(journalTagById).filter(Boolean);
  return [
    journalDisplayDate(journal),
    journal.content,
    Life.momentText(journal),
    ...tags.flatMap((tag) => [tag.shortName, tag.fullName])
  ].filter(Boolean).join(' ');
}

function updateJournalFilterControls() {
  journalFilterModeButtons.forEach((button) => {
    const active = button.dataset.journalFilterMode === journalFilterMode;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  if (journalTagFilter) journalTagFilter.disabled = journalFilterMode !== 'tag';
  if (journalTagFilterPaletteButton) journalTagFilterPaletteButton.disabled = journalFilterMode !== 'tag';
  if (journalTagFilterField) journalTagFilterField.classList.toggle('hidden', journalFilterMode !== 'tag');
  if (journalViewDateField) journalViewDateField.classList.toggle('hidden', journalFilterMode !== 'date');
  if (journalFilterMode !== 'tag') closeAllTagPalettes();
}

function setJournalFilterMode(mode) {
  journalFilterMode = ['date', 'tag'].includes(mode) ? mode : 'all';
  if (journalFilterMode === 'tag') appliedJournalTagFilters = selectedJournalTagIds(journalTagFilter);

  refreshJournalFilterViewPreservingScroll();
}

function createJournalTagBadges(tagIds) {
  const tags = normalizeJournalTagIds(tagIds).map(journalTagById).filter(Boolean);
  if (tags.length === 0) return null;
  const group = document.createElement('span');
  group.className = 'journal-tag-badges';
  group.setAttribute('aria-label', tags.map((tag) => tag.shortName).join('、'));
  tags.forEach((tag) => {
    const badge = document.createElement('span');
    badge.className = 'journal-tag-badge';
    badge.style.background = tag.color;
    badge.title = `${tag.shortName}：${tag.fullName}`;
    group.appendChild(badge);
  });
  return group;
}

function ensureJournalViewDate() {
  if (journalViewDate.value) return;
  setDateInputValue(journalViewDate, latestJournalDate() || formatLocalDate(currentEffectiveNow || new Date()));
}

function openJournalEntry(journal) {
  const targetDate = journalPrimaryDate(journal);
  renderJournalView(journal, targetDate, journalDisplayDate(journal));
}

function renderJournalView(journal, targetDate, fallbackTitle) {
  const normalizedDate = normalizeDate(targetDate);
  const dayTasks = sortTasksForDisplay(tasks.filter((task) => normalizeDate(task.date) === normalizedDate));
  const title = fallbackTitle || (journal ? journalDisplayDate(journal) : normalizedDate || '未标记日期');
  journalViewTitle.innerHTML = '';
  journalViewTitle.append(document.createTextNode(title));
  const tagBadges = journal ? createJournalTagBadges(journalTagIds(journal)) : null;
  if (tagBadges) journalViewTitle.appendChild(tagBadges);
  journalViewContent.innerHTML = '';
  const layout = document.createElement('div');
  layout.className = 'journal-view-layout';
  const mainPanel = document.createElement('div');
  mainPanel.className = 'journal-view-main';
  const mediaPanel = document.createElement('aside');
  mediaPanel.className = 'journal-view-media';
  layout.append(mainPanel, mediaPanel);
  journalViewContent.appendChild(layout);

  const journalSection = document.createElement('section');
  const journalHeading = document.createElement('h3');
  journalHeading.textContent = '生活记录';
  const journalText = document.createElement('p');
  const journalContentText = [Life.momentText(journal), journal?.content].filter(Boolean).join('\n\n');
  journalText.textContent = journalContentText;
  journalSection.append(journalHeading, journalText);
  const journalGoalSection = createJournalGoalSummary(normalizedDate);
  if (journalGoalSection) journalSection.appendChild(journalGoalSection);
  mainPanel.appendChild(journalSection);

  const taskSection = document.createElement('details');
  taskSection.className = 'day-fold';
  const taskHeading = document.createElement('summary');
  taskHeading.textContent = '任务与备注';
  taskSection.appendChild(taskHeading);

  const tasksWithFeedback = dayTasks.filter((task) => clean(task.details) || ['未完成', '部分完成'].includes(normalizeTaskStatus(task.status)));
  if (tasksWithFeedback.length > 0) {
    tasksWithFeedback.forEach((task) => {
      const item = document.createElement('div');
      item.className = 'journal-task-detail';
      const title = document.createElement('strong');
      title.textContent = `${task.startTime || '--:--'} - ${task.endTime || '--:--'} ${task.title || '未命名安排'}`;
      item.append(title, createJournalTaskField('完成情况', taskStatusLabel(task.status)));
      if (clean(task.details)) item.appendChild(createJournalTaskField('任务备注', task.details));
      taskSection.appendChild(item);
    });
  }

  if (tasksWithFeedback.length > 0) mainPanel.appendChild(taskSection);

  const media = normalizeJournalMedia(journal && journal.media);
  if (media.length > 0) {
    const mediaSection = document.createElement('section');
    mediaSection.className = 'journal-media-section';
    const mediaHeading = document.createElement('h3');
    const hasVoice = media.some(m => m.kind === 'audio');
    mediaHeading.textContent = hasVoice ? '录音与附件' : '照片与视频';
    const mediaActions = document.createElement('div');
    mediaActions.className = 'journal-media-actions';
    const managing = journalMediaManageIdentity === journalIdentity(journal);
    const mediaHint = document.createElement('p');
    mediaHint.className = 'journal-media-selection-hint';
    mediaHint.textContent = managing ? '选择要删除的附件，然后确认删除或取消。' : hasVoice ? '' : '点击缩略图可放大查看或播放。';
    const manageButton = document.createElement('button');
    manageButton.type = 'button';
    manageButton.className = 'secondary-button';
    manageButton.textContent = managing ? '取消管理' : hasVoice ? '管理附件' : '管理照片与视频';
    manageButton.addEventListener('click', () => {
      journalMediaManageIdentity = managing ? '' : journalIdentity(journal);
      renderJournalView(journal, targetDate, fallbackTitle);
    });
    const deleteSelectedButton = document.createElement('button');
    deleteSelectedButton.type = 'button';
    deleteSelectedButton.className = 'danger-button journal-media-delete-button';
    deleteSelectedButton.textContent = '删除所选附件';
    deleteSelectedButton.disabled = true;
    const gallery = document.createElement('div');
    gallery.className = 'journal-media-gallery';
    const selectedIds = new Set();
    const updateDeleteButton = () => {
      deleteSelectedButton.disabled = selectedIds.size === 0;
      deleteSelectedButton.textContent = selectedIds.size ? `删除所选附件（${selectedIds.size}）` : '删除所选附件';
    };
    media.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'journal-media-selection';
      if (managing) {
        const selectionLabel = document.createElement('label');
        selectionLabel.className = 'journal-media-selection-check';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) selectedIds.add(item.id);
          else selectedIds.delete(item.id);
          updateDeleteButton();
        });
        const selectionText = document.createElement('span');
        selectionText.textContent = '选择';
        selectionLabel.append(checkbox, selectionText);
        card.append(selectionLabel);
      }
      if (item.kind === 'audio') {
        card.classList.add('voice-card');
        card.append(JournalVoice.player(item));
      } else {
        card.appendChild(createMediaThumbElement(item));
        const caption = DayUi.el('span', 'album-caption', item.annotation || item.originalName);
        caption.title = [item.originalName, item.annotation].filter(Boolean).join(' · ');
        card.append(caption);
      }
      gallery.appendChild(card);
    });
    deleteSelectedButton.addEventListener('click', () => void deleteJournalMediaItems(
      journal,
      normalizedDate,
      fallbackTitle,
      media,
      selectedIds,
      deleteSelectedButton
    ));
    mediaActions.append(mediaHint);
    if (!managing && media.some(item => item.kind !== 'audio')) {
      const organize = DayUi.button('整理相册', () => MediaOrganizer.manage(journal));
      organize.id = 'organizeAlbumButton';
      mediaActions.append(organize);
      manageButton.textContent = '选择删除…';
    }
    mediaActions.append(manageButton);
    if (managing) mediaActions.appendChild(deleteSelectedButton);
    mediaSection.append(mediaHeading, mediaActions, gallery);
    mediaPanel.appendChild(mediaSection);
  }
  journalViewModal.classList.remove('hidden');
}

function createJournalGoalSummary(date) {
  const datedGoals = goalsForProfile().filter((goal) => goal.date === normalizeDate(date));
  if (datedGoals.length === 0) return null;
  const section = document.createElement('section');
  section.className = 'journal-goal-summary';
  const heading = document.createElement('h4');
  heading.textContent = '事项';
  const list = document.createElement('div');
  list.className = 'journal-goal-summary-list';
  datedGoals.forEach((goal) => {
    const item = document.createElement('article');
    item.className = 'journal-goal-summary-item';
    const title = document.createElement('strong');
    title.textContent = goal.title;
    item.appendChild(title);
    const arrangements = goalEffortItems(goal.efforts);
    if (arrangements.length > 0) {
      const arrangementList = document.createElement('ol');
      arrangements.forEach((arrangement) => {
        const row = document.createElement('li');
        row.textContent = arrangement;
        arrangementList.appendChild(row);
      });
      item.appendChild(arrangementList);
    }
    list.appendChild(item);
  });
  section.append(heading, list);
  return section;
}

function createJournalTaskField(label, value) {
  const field = document.createElement('div');
  field.className = 'journal-task-field';
  const labelElement = document.createElement('span');
  labelElement.textContent = label;
  const valueElement = document.createElement('p');
  valueElement.textContent = value;
  field.append(labelElement, valueElement);
  return field;
}

function findJournalForDate(normalizedDate, rawDate) {
  if (!normalizedDate && !rawDate) return null;
  return journals.find((item) => journalPrimaryDate(item) === normalizedDate)
    || journals.find((item) => journalIncludesDate(item, normalizedDate))
    || journals.find((item) => clean(item.sheetName) === clean(rawDate))
    || null;
}

function closeJournalViewModal() {
  JournalVoice.pauseAll();
  journalViewModal.classList.add('hidden');
}

function formatMeta(task) {
  const parts = [task.location].filter(Boolean);
  return parts.join(' · ');
}

function normalizeTaskType(value, title = '') {
  const categories = taskCategories();
  const direct = taskCategoryFromInput(value, categories);
  if (direct) return direct.name;
  const inferredId = resolveTaskCategoryId('', categories, inferTaskType(title || value));
  return taskCategoryById(inferredId, categories)?.name || defaultTaskCategory(categories)?.name || '';
}

function inferTaskType(title) {
  const text = clean(title);
  if (/课|课程|讲座|lecture|class|seminar/i.test(text)) return '课程';
  if (/学|阅读|复习|预习|论文|实验|背|题|考试|study|read/i.test(text)) return '学习';
  if (/洗漱|早餐|午饭|晚饭|午餐|晚餐|午休|休息|运动|娱乐|睡|通勤|散步|生活/i.test(text)) return '生活';
  return '工作';
}

function journalIdentity(journal) {
  return journalPrimaryDate(journal);
}

function compareJournals(a, b) {
  const aEnd = journalSortEnd(a);
  const bEnd = journalSortEnd(b);
  if (aEnd !== bEnd) return bEnd.localeCompare(aEnd);

  const aStart = journalSortStart(a);
  const bStart = journalSortStart(b);
  return bStart.localeCompare(aStart);
}

function journalSortStart(journal) {
  return journalDateRange(journal).start || '0000-00-00';
}

function journalSortEnd(journal) {
  return journalDateRange(journal).end || '0000-00-00';
}

function journalDisplayDate(journal) {
  const { start, end } = journalDateRange(journal);
  if (start && end && start !== end) return `${start} 至 ${end}`;
  return start || clean(journal.sheetName) || '未标记日期';
}

function journalIncludesDate(journal, date) {
  if (!date) return false;
  const { start, end } = journalDateRange(journal);
  if (!start && !end) return false;
  return date >= (start || end) && date <= (end || start);
}

function journalPrimaryDate(journal) {
  return journalDateRange(journal).start || normalizeDate(journal.date) || '';
}

function journalDateRange(journal) {
  const rangeStart = normalizeDate(journal.dateRangeStart);
  const rangeEnd = normalizeDate(journal.dateRangeEnd);
  const date = normalizeDate(journal.date);

  return {
    start: rangeStart || date,
    end: rangeEnd || rangeStart || date
  };
}

function normalizeWeekday(value) {
  const text = clean(value);
  if (!text) return '';
  if (/周一|星期一|mon/i.test(text)) return '周一';
  if (/周二|星期二|tue/i.test(text)) return '周二';
  if (/周三|星期三|wed/i.test(text)) return '周三';
  if (/周四|星期四|thu/i.test(text)) return '周四';
  if (/周五|星期五|fri/i.test(text)) return '周五';
  if (/周六|星期六|sat/i.test(text)) return '周六';
  if (/周日|周天|星期日|星期天|sun/i.test(text)) return '周日';
  return '';
}

function taskIdentity(task) {
  if (clean(task.id).startsWith('manual-') || task.isDraft) {
    return clean(task.id);
  }

  return [
    normalizeDate(task.date),
    clean(task.sheetName),
    normalizeTime(task.startTime),
    normalizeTime(task.endTime),
    clean(task.title),
    clean(task.location)
  ].join('|');
}

function isRenderableTask(task) {
  // Imported titles may consist entirely of digits, emoji or punctuation.
  // Every dated entry must be accessible, including legacy entries without a time.
  return Boolean(task && normalizeDate(task.date));
}

function taskStatusLabel(status) {
  const normalized = normalizeTaskStatus(status);
  if (normalized === '已完成') return '完成';
  if (normalized === '部分完成') return '部分完成';
  if (normalized === '未完成') return '未完成';
  return '未确认';
}

function pageTitleFor(page) {
  if (page === 'tasks') return '任务安排';
  if (page === 'records') return '记录生活';
  if (page === 'settings') return '设置';
  return '统计';
}

function defaultProfile() {
  return {
    journalTags: defaultJournalTags(),
    taskCategories: cloneDefaultTaskCategories(),
    taskTemplates: [],
    dailyMoods: {},
    goals: [],
    autoPlanning: normalizeAutoPlanning({}, []),
    shortcuts: { ...DEFAULT_SHORTCUTS },
    defaultsVersion: '0.3.0'
  };
}

function normalizedProfile() {
  const {
    timeMode,
    customClockBaseTimestamp,
    customClockStartedAt,
    dayBoundaryTime,
    ...systemTimeProfile
  } = profile || {};
  const categories = normalizeRawTaskCategories(systemTimeProfile.taskCategories);
  const templates = normalizeTaskTemplates(systemTimeProfile.taskTemplates, categories);
  const dailyMoods = normalizeDailyMoods(systemTimeProfile.dailyMoods, categories);
  const goals = normalizeGoals(systemTimeProfile.goals);
  const autoPlanning = normalizeAutoPlanning(systemTimeProfile.autoPlanning, templates.map((template) => template.id));
  const synchronizedTemplates = templates.map((template) => {
    const configuredWeekdays = WEEKDAY_KEYS.filter((key) => autoPlanning.weekdayTemplateIds[key] === template.id);
    return configuredWeekdays.length > 0 ? { ...template, weekdays: configuredWeekdays } : template;
  });

  return {
    ...defaultProfile(),
    ...systemTimeProfile,
    journalTags: normalizeJournalTags(systemTimeProfile.journalTags),
    shortcuts: normalizeShortcutSettings(systemTimeProfile.shortcuts),
    taskCategories: categories,
    taskTemplates: synchronizedTemplates,
    dailyMoods,
    goals,
    autoPlanning
  };
}

function normalizeDailyMoods(value, categories = taskCategories()) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const categoryIds = new Set(categories.map((category) => category.id));
  return Object.entries(value).reduce((result, [date, categoryId]) => {
    const normalizedDate = normalizeDate(date);
    const normalizedCategoryId = clean(categoryId);
    if (isSelectableDate(normalizedDate) && categoryIds.has(normalizedCategoryId)) {
      result[normalizedDate] = normalizedCategoryId;
    }
    return result;
  }, {});
}

function normalizeGoals(value) {
  if (!Array.isArray(value)) return [];
  const seenIds = new Set();
  return value.map((goal, index) => {
    const date = normalizeDate(goal && goal.date);
    const title = clean(goal && goal.title).slice(0, 100);
    const efforts = clean(goal && goal.efforts).slice(0, 1000);
    if ((date && !isSelectableDate(date)) || !title) return null;
    let id = clean(goal && goal.id) || `goal-import-${index}`;
    while (seenIds.has(id)) id = `${id}-${index}`;
    seenIds.add(id);
    return { id, date, title, efforts };
  }).filter(Boolean).sort((left, right) => {
    if (left.date && right.date) return left.date.localeCompare(right.date) || left.title.localeCompare(right.title);
    if (left.date) return -1;
    if (right.date) return 1;
    return left.title.localeCompare(right.title);
  });
}

function normalizeTaskTemplateItems(value, categories = taskCategories()) {
  if (!Array.isArray(value)) return [];
  return value.map((task) => {
    const title = clean(task && task.title);
    const startTime = clean(task?.startTime);
    const endTime = clean(task?.endTime);
    const untimed = !startTime && !endTime;
    if (!title || (!untimed && (timeToMinutes(startTime) === null || timeToMinutes(endTime) === null))) return null;
    const typeId = resolveTaskCategoryId(task && task.typeId, categories, task && task.type);
    const category = categories.find((item) => item.id === typeId);
    return {
      startTime: untimed ? '' : normalizeTime(startTime),
      endTime: untimed ? '' : normalizeTime(endTime),
      title,
      planDetails: clean(task && task.planDetails),
      typeId,
      type: category ? category.name : clean(task && task.type)
    };
  }).filter(Boolean);
}

function normalizeTemplateWeekdays(value) {
  if (!Array.isArray(value)) return [];
  const requested = new Set(value.map((item) => String(item)).filter((item) => WEEKDAY_KEYS.includes(item)));
  return WEEKDAY_KEYS.filter((key) => requested.has(key));
}

function formatTemplateWeekdays(value) {
  const weekdays = normalizeTemplateWeekdays(value);
  if (weekdays.length === 0) return '不限星期';
  if (weekdays.join(',') === '1,2,3,4,5') return '周一至周五';
  if (weekdays.join(',') === '6,0') return '周末';
  if (weekdays.length === 7) return '每天';
  const names = { 1: '周一', 2: '周二', 3: '周三', 4: '周四', 5: '周五', 6: '周六', 0: '周日' };
  return weekdays.map((weekday) => names[weekday]).join('、');
}

function normalizeTaskTemplates(value, categories = taskCategories()) {
  if (!Array.isArray(value)) return [];
  const seenIds = new Set();
  return value.map((template, templateIndex) => {
    if (!template || typeof template !== 'object') return null;
    const name = clean(template.name).slice(0, 40);
    const items = normalizeTaskTemplateItems(template.items, categories);
    if (!name || items.length === 0) return null;

    const requestedId = clean(template.id);
    let id = requestedId || `task-template-${templateIndex + 1}`;
    let suffix = 2;
    while (seenIds.has(id)) {
      id = `${requestedId || `task-template-${templateIndex + 1}`}-${suffix}`;
      suffix += 1;
    }
    seenIds.add(id);
    return {
      id,
      name,
      createdAt: clean(template.createdAt),
      weekdays: normalizeTemplateWeekdays(template.weekdays),
      items
    };
  }).filter(Boolean);
}

function taskTemplates() {
  return normalizeTaskTemplates(profile && profile.taskTemplates, taskCategories());
}

function taskCategories() {
  return normalizeRawTaskCategories(profile && profile.taskCategories);
}

function taskCategoryById(categoryId, categories = taskCategories()) {
  return categories.find((category) => category.id === clean(categoryId)) || null;
}

function taskCategoryFromInput(value, categories = taskCategories()) {
  const text = clean(value);
  if (!text) return null;
  return categories.find((category) => category.id === text)
    || categories.find((category) => category.name.toLocaleLowerCase('zh-CN') === text.toLocaleLowerCase('zh-CN'))
    || taskCategoryById(legacyTaskTypeToCategoryId(text), categories);
}

function taskCategoryForTask(task, categories = taskCategories()) {
  const categoryId = resolveTaskCategoryId(task && task.typeId, categories, task && task.type);
  return taskCategoryById(categoryId, categories) || categories[0] || null;
}

function defaultTaskCategory(categories = taskCategories()) {
  return categories.find((category) => category.active) || categories[0] || null;
}

function courseTaskCategory(categories = taskCategories()) {
  return categories.find((category) => category.active && category.id === 'category-course')
    || categories.find((category) => category.id === 'category-course')
    || categories.find((category) => category.active && category.name === '课程')
    || categories.find((category) => category.active && category.cycleEnabled)
    || defaultTaskCategory(categories);
}

function taskCategoryUsage(categoryId) {
  const taskCount = tasks.filter((task) => taskCategoryForTask(task)?.id === categoryId).length;
  const templateCount = taskTemplates().reduce((count, template) => (
    count + template.items.filter((item) => taskCategoryForTask(item)?.id === categoryId).length
  ), 0);
  return { taskCount, templateCount, total: taskCount + templateCount };
}

function defaultJournalTags() {
  return DEFAULT_JOURNAL_TAGS.map((tag) => ({ ...tag }));
}

function normalizeJournalTags(tags) {
  const shouldUseDefault = !Array.isArray(tags);
  const sourceTags = shouldUseDefault ? defaultJournalTags() : tags;
  const seen = new Set();
  const normalized = sourceTags.map((tag, index) => {
    const id = clean(tag && tag.id) || `tag-${Date.now()}-${index}`;
    if (seen.has(id)) return null;
    seen.add(id);
    return {
      id,
      color: normalizeColor(tag && tag.color),
      shortName: clean(tag && tag.shortName).slice(0, 8) || `标签${index + 1}`,
      fullName: clean(tag && tag.fullName) || '未填写含义'
    };
  }).filter(Boolean);

  return normalized.length > 0 || !shouldUseDefault ? normalized : defaultJournalTags();
}

function normalizeColor(value) {
  const color = clean(value);
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#64748b';
}

function journalTags() {
  return normalizeJournalTags(profile && profile.journalTags);
}

function journalTagById(tagId) {
  return journalTags().find((tag) => tag.id === clean(tagId)) || null;
}

function normalizeJournalTagIds(value) {
  const selectedIds = new Set(normalizeRawJournalTagIds(value));
  return journalTags().map((tag) => tag.id).filter((tagId) => selectedIds.has(tagId));
}

function journalTagIds(journal) {
  if (!journal) return [];
  const legacyTagId = clean(journal.tagId) || legacyRatingToTagId(journal.rating);
  return normalizeJournalTagIds([
    ...(Array.isArray(journal.tagIds) ? journal.tagIds : []),
    legacyTagId
  ]);
}

function selectedJournalTagIds(select) {
  if (!select) return [];
  return normalizeJournalTagIds(Array.from(select.selectedOptions || [], (option) => option.value));
}

function setSelectedJournalTagIds(select, tagIds) {
  if (!select) return;
  const selected = new Set(normalizeJournalTagIds(tagIds));
  Array.from(select.options).forEach((option) => {
    option.selected = selected.has(option.value);
  });
}

function buildTagOptionText(tag) {
  return tag ? `${tag.shortName}：${tag.fullName}` : '无标签';
}

function populateJournalTagSelects() {
  const currentEditorValues = selectedJournalTagIds(journalTag);
  const currentFilterValues = selectedJournalTagIds(journalTagFilter).length
    ? selectedJournalTagIds(journalTagFilter)
    : appliedJournalTagFilters;
  [journalTag, journalTagFilter].forEach((select) => {
    if (!select) return;
    select.innerHTML = '';
    journalTags().forEach((tag) => {
      const option = document.createElement('option');
      option.value = tag.id;
      option.textContent = buildTagOptionText(tag);
      select.appendChild(option);
    });
  });
  setSelectedJournalTagIds(journalTag, currentEditorValues);
  setSelectedJournalTagIds(journalTagFilter, currentFilterValues);
  renderTagPicker(journalTag, journalTagPaletteButton, journalTagPalette);
  renderTagPicker(journalTagFilter, journalTagFilterPaletteButton, journalTagFilterPalette);
}

function renderTagPicker(select, button, palette) {
  if (!select || !button || !palette) return;
  const selectedIds = selectedJournalTagIds(select);
  const selectedTags = selectedIds.map(journalTagById).filter(Boolean);
  button.classList.toggle('empty', selectedTags.length === 0);
  button.replaceChildren();
  const filtering = select === journalTagFilter;
  const names = selectedTags.map((tag) => tag.shortName).join(' · ');
  const several = selectedTags.length > 1;
  if (selectedTags.length && (!filtering || !several)) {
    for (const tag of selectedTags.slice(0, 3)) {
      const swatch = document.createElement('span');
      swatch.className = 'tag-picker-swatch';
      swatch.style.background = tag.color;
      button.appendChild(swatch);
    }
  }
  const name = document.createElement('span');
  name.textContent = filtering
    ? (several ? '已选 ' + selectedTags.length + ' 个' : names || '选择印记')
    : names || '＋ 日子印记';
  button.append(name);
  button.setAttribute('aria-label', (filtering ? '筛选过往记录' : '选择日子印记') + (names ? '，已选 ' + names : ''));
  button.title = selectedTags.length
    ? selectedTags.map((tag) => tag.shortName + ' · ' + tag.fullName).join('\n')
    : filtering ? '按印记筛选过往记录' : '给这一天选印记，保存记录后生效';

  palette.innerHTML = '';
  const emptyButton = createTagPaletteItem(null, select, button, palette);
  palette.appendChild(emptyButton);
  journalTags().forEach((item) => {
    palette.appendChild(createTagPaletteItem(item, select, button, palette));
  });
}

function createTagPaletteItem(tag, select, button, palette) {
  const selectedIds = new Set(selectedJournalTagIds(select));
  const item = document.createElement('button');
  item.type = 'button';
  item.className = 'tag-palette-item';
  item.classList.toggle('empty', !tag);
  item.classList.toggle('selected', Boolean(tag && selectedIds.has(tag.id)));
  const resetLabel = select === journalTagFilter ? '清除筛选' : '取消选择';
  item.title = tag ? `${tag.shortName}：${tag.fullName}` : resetLabel;
  item.disabled = !tag && !selectedIds.size;
  item.setAttribute('aria-label', item.title);
  item.setAttribute('aria-pressed', String(Boolean(tag && selectedIds.has(tag.id))));
  const swatch = document.createElement('span');
  swatch.className = 'tag-palette-swatch';
  if (tag) swatch.style.background = tag.color;
  else swatch.textContent = '×';
  const label = document.createElement('span');
  label.className = 'tag-palette-label';
  label.textContent = tag ? tag.shortName : resetLabel;
  if (tag && select === journalTag && tag.fullName !== tag.shortName) {
    const meaning = document.createElement('small');
    meaning.textContent = tag.fullName;
    label.append(meaning);
  }
  const check = document.createElement('span');
  check.className = 'tag-palette-check';
  check.textContent = tag && selectedIds.has(tag.id) ? '✓' : '';
  item.append(swatch, label, check);
  item.addEventListener('click', (event) => {
    event.stopPropagation();
    const keyboard = event.detail === 0;
    const position = keyboard ? Array.from(palette.children).indexOf(item) : -1;
    if (!tag) {
      setSelectedJournalTagIds(select, []);
    } else {
      const option = Array.from(select.options).find((candidate) => candidate.value === tag.id);
      if (option) option.selected = !option.selected;
    }
    select.dispatchEvent(new Event('change', { bubbles: true }));
    if (keyboard) (palette.children[position]?.disabled ? button : palette.children[position])?.focus();
  });
  return item;
}

function toggleTagPalette(palette) {
  if (!palette) return;
  const shouldOpen = palette.classList.contains('hidden');
  closeAllTagPalettes();
  palette.classList.toggle('hidden', !shouldOpen);
  const button = palette === journalTagPalette ? journalTagPaletteButton : journalTagFilterPaletteButton;
  if (button) button.setAttribute('aria-expanded', String(shouldOpen));
}

function closeAllTagPalettes() {
  [journalTagPalette, journalTagFilterPalette].forEach((palette) => {
    if (palette) palette.classList.add('hidden');
  });
  [journalTagPaletteButton, journalTagFilterPaletteButton].forEach((button) => {
    if (button) button.setAttribute('aria-expanded', 'false');
  });
}

function closeTagPalettesOnOutsideClick(event) {
  if (event.target.closest('.tag-select-control')) return;
  closeAllTagPalettes();
}

let expandedCategory = '';
function renderTaskCategorySettings() {
  if (!taskCategorySettingsList) return;
  const categories = taskCategories();
  taskCategorySettingsList.innerHTML = '';

  categories.forEach((category, index) => {
    const item = document.createElement('div');
    item.className = 'task-category-settings-item';
    item.dataset.categoryId = category.id;

    const header = document.createElement('div');
    header.className = 'task-category-settings-header';

    const color = document.createElement('input');
    color.type = 'color';
    color.value = category.color;
    color.setAttribute('aria-label', `${category.name}的颜色`);
    color.addEventListener('input', () => previewTaskCategoryColor(category.id, color.value));
    color.addEventListener('change', () => void persistTaskCategoryColor(category.id, color.value));

    const name = document.createElement('input');
    name.type = 'text';
    name.maxLength = 20;
    name.value = category.name;
    name.setAttribute('aria-label', '分类名称');
    name.addEventListener('blur', () => void updateTaskCategory(category.id, 'name', name.value));
    name.addEventListener('keydown', blurOnEnter);

    const identity = document.createElement('div');
    identity.className = 'task-category-identity';

    const activeLabel = document.createElement('label');
    activeLabel.className = 'task-category-active-toggle';
    const active = document.createElement('input');
    active.type = 'checkbox';
    active.checked = category.active;
    active.setAttribute('aria-label', `启用${category.name}`);
    active.addEventListener('change', () => void updateTaskCategory(category.id, 'active', active.checked));
    const activeText = document.createElement('span');
    activeText.textContent = category.active ? '启用' : '停用';
    activeLabel.append(active, activeText);

    const usageText = document.createElement('span');
    usageText.className = 'task-category-usage';
    const usage = taskCategoryUsage(category.id);
    usageText.textContent = usage.total ? `${usage.taskCount} 个任务 · ${usage.templateCount} 个模板项` : '尚未使用';
    identity.append(name, usageText);

    const order = document.createElement('div');
    order.className = 'task-category-order-actions';
    const up = createTaskCategoryOrderButton('↑', '上移分类', index === 0, () => moveTaskCategory(category.id, -1));
    const down = createTaskCategoryOrderButton('↓', '下移分类', index === categories.length - 1, () => moveTaskCategory(category.id, 1));
    order.append(up, down);

    const actions = document.createElement('div');
    actions.className = 'task-category-header-actions';
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'task-category-delete-button';
    deleteButton.textContent = '删除';
    deleteButton.title = `删除分类“${category.name}”`;
    deleteButton.setAttribute('aria-label', deleteButton.title);
    deleteButton.disabled = categories.length <= 1;
    deleteButton.addEventListener('click', () => requestTaskCategoryDelete(category.id));
    const cycle = DayUi.el('button', 'cycle-expand', category.cycleEnabled
      ? category.focusMinutes + ' / ' + category.breakMinutes + ' 分' : '专注周期');
    cycle.type = 'button';
    cycle.setAttribute('aria-expanded', String(expandedCategory === category.id));
    cycle.onclick = () => {
      expandedCategory = expandedCategory === category.id ? '' : category.id;
      for (const card of taskCategorySettingsList.children) {
        const open = card.dataset.categoryId === expandedCategory;
        card.querySelector('.cycle-expand').setAttribute('aria-expanded', String(open));
        card.querySelector('.task-category-cycle-row').hidden = !open;
      }
    };
    actions.append(cycle, activeLabel, order, deleteButton);
    header.append(color, identity, actions);
    item.appendChild(header);

    const cycleRow = document.createElement('div');
    cycleRow.className = 'task-category-cycle-row';
    cycleRow.hidden = expandedCategory !== category.id;
    const cycleToggle = document.createElement('label');
    cycleToggle.className = 'task-category-cycle-toggle';
    const cycleCheckbox = document.createElement('input');
    cycleCheckbox.type = 'checkbox';
    cycleCheckbox.checked = category.cycleEnabled;
    cycleCheckbox.addEventListener('change', () => void updateTaskCategory(category.id, 'cycleEnabled', cycleCheckbox.checked));
    const cycleLabel = document.createElement('span');
    cycleLabel.textContent = '启用周期';
    cycleToggle.append(cycleCheckbox, cycleLabel);
    cycleRow.appendChild(cycleToggle);

    if (category.cycleEnabled) {
      cycleRow.append(
        createTaskCategoryMinutesField('专注', category.focusMinutes, (value) => updateTaskCategory(category.id, 'focusMinutes', value)),
        createTaskCategoryMinutesField('休息', category.breakMinutes, (value) => updateTaskCategory(category.id, 'breakMinutes', value))
      );
    } else {
      const hint = document.createElement('span');
      hint.className = 'task-category-cycle-hint';
      hint.textContent = '任务进行时只显示剩余时间';
      cycleRow.appendChild(hint);
    }
    item.appendChild(cycleRow);

    if (pendingTaskCategoryDeleteId === category.id && usage.total > 0) {
      item.appendChild(createTaskCategoryReassignPanel(category, categories, usage));
    }
    taskCategorySettingsList.appendChild(item);
  });
}

function createTaskCategoryMinutesField(label, value, onCommit) {
  const field = document.createElement('label');
  field.className = 'task-category-minutes-field';
  const text = document.createElement('span');
  text.textContent = `${label}（分钟）`;
  const input = document.createElement('input');
  input.type = 'number';
  input.min = '1';
  input.max = '1440';
  input.step = '1';
  input.value = String(value);
  input.addEventListener('blur', () => void onCommit(input.value));
  input.addEventListener('keydown', blurOnEnter);
  field.append(text, input);
  return field;
}

function previewTaskCategoryColor(categoryId, value) {
  const categories = taskCategories();
  const category = taskCategoryById(categoryId, categories);
  if (!category) return;
  category.color = normalizeColor(value);
  profile = { ...normalizedProfile(), taskCategories: categories };
  document.querySelectorAll('[data-task-category-id]').forEach((control) => {
    if (control.dataset.taskCategoryId === categoryId) styleTaskCategoryControl(control, category);
  });
  renderProfileStats();
  publishFloatingTask();
  window.clearTimeout(taskCategoryColorSaveTimers.get(categoryId));
  taskCategoryColorSaveTimers.set(categoryId, window.setTimeout(async () => {
    taskCategoryColorSaveTimers.delete(categoryId);
    await saveState();
  }, 250));
}

async function persistTaskCategoryColor(categoryId, value) {
  previewTaskCategoryColor(categoryId, value);
  window.clearTimeout(taskCategoryColorSaveTimers.get(categoryId));
  taskCategoryColorSaveTimers.delete(categoryId);
  await saveState();
  renderTasksPreservingScroll();
  renderTaskTemplateList();
  renderProfileStats();
}

function createTaskCategoryOrderButton(text, label, disabled, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'task-category-order-button';
  button.textContent = text;
  button.title = label;
  button.setAttribute('aria-label', label);
  button.disabled = disabled;
  button.addEventListener('click', () => void onClick());
  return button;
}

function createTaskCategoryReassignPanel(category, categories, usage) {
  const panel = document.createElement('div');
  panel.className = 'task-category-reassign-panel';
  const message = document.createElement('p');
  message.textContent = `“${category.name}”仍用于 ${usage.taskCount} 个任务和 ${usage.templateCount} 个模板项。删除前请选择迁移目标。`;
  const select = document.createElement('select');
  select.setAttribute('aria-label', '迁移目标分类');
  categories.filter((item) => item.id !== category.id).forEach((item) => select.add(new Option(item.name, item.id)));
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'secondary-button';
  cancel.textContent = '取消';
  cancel.addEventListener('click', () => {
    pendingTaskCategoryDeleteId = '';
    renderTaskCategorySettings();
  });
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.className = 'danger-button';
  confirm.textContent = '迁移并删除';
  confirm.addEventListener('click', () => void deleteTaskCategory(category.id, select.value));
  panel.append(message, select, cancel, confirm);
  return panel;
}

function setTaskCategorySettingsStatus(message = '', error = false) {
  if (!taskCategorySettingsStatus) return;
  taskCategorySettingsStatus.textContent = message;
  taskCategorySettingsStatus.classList.toggle('hidden', !message);
  taskCategorySettingsStatus.classList.toggle('is-error', error);
}

async function updateTaskCategory(categoryId, field, value) {
  const categories = taskCategories();
  const category = taskCategoryById(categoryId, categories);
  if (!category) return;
  setTaskCategorySettingsStatus();

  if (field === 'name') {
    const nextName = clean(value).slice(0, 20);
    const duplicate = categories.some((item) => item.id !== categoryId && item.name.toLocaleLowerCase('zh-CN') === nextName.toLocaleLowerCase('zh-CN'));
    if (!nextName || duplicate) {
      setTaskCategorySettingsStatus(!nextName ? '分类名称不能为空。' : '分类名称不能重复。', true);
      renderTaskCategorySettings();
      return;
    }
    category.name = nextName;
  } else if (field === 'color') {
    category.color = normalizeColor(value);
  } else if (field === 'cycleEnabled') {
    category.cycleEnabled = Boolean(value);
  } else if (field === 'focusMinutes') {
    category.focusMinutes = boundedIntegerSetting(value, 50, 1, 1440);
  } else if (field === 'breakMinutes') {
    category.breakMinutes = boundedIntegerSetting(value, 10, 1, 1440);
  } else if (field === 'active') {
    if (!value && categories.filter((item) => item.active).length <= 1) {
      setTaskCategorySettingsStatus('至少需要保留一个启用的任务分类。', true);
      renderTaskCategorySettings();
      return;
    }
    category.active = Boolean(value);
  }

  syncTaskCategoryNames(categories);
  profile = { ...normalizedProfile(), taskCategories: categories, taskTemplates: profile.taskTemplates };
  await saveState();
  renderTaskCategorySettings();
  renderTasksPreservingScroll();
  renderProfileStats();
}

async function addTaskCategory() {
  const categories = taskCategories();
  categories.push({
    id: `category-custom-${Date.now()}`,
    name: `分类${categories.length + 1}`,
    color: '#64748b',
    cycleEnabled: false,
    focusMinutes: 50,
    breakMinutes: 10,
    active: true
  });
  profile = { ...normalizedProfile(), taskCategories: categories };
  await saveState();
  setTaskCategorySettingsStatus('已新增分类，可直接修改名称、颜色和周期设置。');
  renderTaskCategorySettings();
}

async function moveTaskCategory(categoryId, offset) {
  if (taskCategoryReorderInProgress) return;
  const categories = taskCategories();
  const index = categories.findIndex((category) => category.id === categoryId);
  const targetIndex = index + offset;
  if (index < 0 || targetIndex < 0 || targetIndex >= categories.length) return;
  const moving = Array.from(taskCategorySettingsList?.children || [])
    .find((item) => item.dataset.categoryId === categoryId);
  const neighbor = Array.from(taskCategorySettingsList?.children || [])
    .find((item) => item.dataset.categoryId === categories[targetIndex].id);
  const beforeMoving = moving?.getBoundingClientRect();
  const beforeNeighbor = neighbor?.getBoundingClientRect();

  taskCategoryReorderInProgress = true;
  updateTaskCategoryOrderButtons();
  [categories[index], categories[targetIndex]] = [categories[targetIndex], categories[index]];
  profile = { ...normalizedProfile(), taskCategories: categories };
  if (moving && neighbor) {
    if (offset < 0) neighbor.before(moving);
    else neighbor.after(moving);
  }

  const animations = [];
  if (moving && neighbor && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const [item, before] of [[moving, beforeMoving], [neighbor, beforeNeighbor]]) {
      const distance = before.top - item.getBoundingClientRect().top;
      if (!distance) continue;
      if (item === moving) item.classList.add('is-reordering');
      animations.push(item.animate(
        [{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      ).finished.catch(() => {}));
    }
  }

  try {
    await Promise.all([saveState(), ...animations]);
    renderTasksPreservingScroll();
    renderProfileStats();
  } finally {
    moving?.classList.remove('is-reordering');
    taskCategoryReorderInProgress = false;
    updateTaskCategoryOrderButtons();
  }
}

function updateTaskCategoryOrderButtons() {
  if (!taskCategorySettingsList) return;
  const items = Array.from(taskCategorySettingsList.querySelectorAll('.task-category-settings-item'));
  items.forEach((item, index) => {
    const [up, down] = item.querySelectorAll('.task-category-order-button');
    if (up) up.disabled = taskCategoryReorderInProgress || index === 0;
    if (down) down.disabled = taskCategoryReorderInProgress || index === items.length - 1;
  });
}

async function requestTaskCategoryDelete(categoryId) {
  const categories = taskCategories();
  if (categories.length <= 1) {
    setTaskCategorySettingsStatus('至少需要保留一个任务分类。', true);
    return;
  }
  const usage = taskCategoryUsage(categoryId);
  if (usage.total > 0) {
    pendingTaskCategoryDeleteId = pendingTaskCategoryDeleteId === categoryId ? '' : categoryId;
    renderTaskCategorySettings();
    return;
  }
  const category = taskCategoryById(categoryId, categories);
  if (category && await DailyHome.ask('删除分类「' + category.name + '」？',
    '当前没有任务或模板使用该分类。想暂时隐藏它，也可以取消勾选「启用」。', '确认删除', true)) {
    await deleteTaskCategory(categoryId, '');
  }
}

async function deleteTaskCategory(categoryId, replacementId) {
  const categories = taskCategories();
  const removed = taskCategoryById(categoryId, categories);
  const replacement = taskCategoryById(replacementId, categories);
  if (!removed || categories.length <= 1) return;
  const usage = taskCategoryUsage(categoryId);
  if (usage.total > 0 && !replacement) {
    setTaskCategorySettingsStatus('请选择迁移目标分类。', true);
    return;
  }

  if (replacement) {
    tasks.forEach((task) => {
      if (resolveTaskCategoryId(task.typeId, categories, task.type) !== categoryId) return;
      task.typeId = replacement.id;
      task.type = replacement.name;
    });
    const templates = taskTemplates().map((template) => ({
      ...template,
      items: template.items.map((item) => resolveTaskCategoryId(item.typeId, categories, item.type) === categoryId
        ? { ...item, typeId: replacement.id, type: replacement.name }
        : item)
    }));
    profile = { ...normalizedProfile(), taskTemplates: templates };
  }

  const nextCategories = categories.filter((category) => category.id !== categoryId);
  profile = { ...normalizedProfile(), taskCategories: nextCategories, taskTemplates: profile.taskTemplates };
  pendingTaskCategoryDeleteId = '';
  await saveState();
  setTaskCategorySettingsStatus(`已删除分类“${removed.name}”。`);
  renderAll();
}

function syncTaskCategoryNames(categories = taskCategories()) {
  tasks.forEach((task) => {
    const category = taskCategoryForTask(task, categories);
    if (!category) return;
    task.typeId = category.id;
    task.type = category.name;
  });
  if (!profile || !Array.isArray(profile.taskTemplates)) return;
  profile.taskTemplates = normalizeTaskTemplates(profile.taskTemplates, categories).map((template) => ({
    ...template,
    items: template.items.map((item) => {
      const category = taskCategoryForTask(item, categories);
      return category ? { ...item, typeId: category.id, type: category.name } : item;
    })
  }));
}

function renderJournalTagSettings() {
  if (!journalTagSettingsList) return;
  journalTagSettingsList.innerHTML = '';

  journalTags().forEach((tag) => {
    const row = document.createElement('div');
    row.className = 'tag-settings-row';
    row.dataset.tagId = tag.id;

    const color = document.createElement('input');
    color.type = 'color';
    color.value = tag.color;
    color.setAttribute('aria-label', '标签颜色');
    color.addEventListener('input', () => updateJournalTag(tag.id, 'color', color.value));

    const shortName = document.createElement('input');
    shortName.type = 'text';
    shortName.maxLength = 8;
    shortName.value = tag.shortName;
    shortName.placeholder = '简称';
    shortName.addEventListener('blur', () => updateJournalTag(tag.id, 'shortName', shortName.value));
    shortName.addEventListener('keydown', blurOnEnter);

    const fullName = document.createElement('input');
    fullName.type = 'text';
    fullName.value = tag.fullName;
    fullName.placeholder = '全称 / 含义';
    fullName.addEventListener('blur', () => updateJournalTag(tag.id, 'fullName', fullName.value));
    fullName.addEventListener('keydown', blurOnEnter);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-table-row';
    deleteButton.type = 'button';
    deleteButton.textContent = '删除';
    deleteButton.setAttribute('aria-label', '删除日子印记 ' + tag.shortName);
    deleteButton.addEventListener('click', () => deleteJournalTag(tag.id));

    row.append(color, shortName, fullName, deleteButton);
    journalTagSettingsList.appendChild(row);
  });
}

async function updateJournalTag(tagId, field, value) {
  const tags = journalTags();
  const target = tags.find((tag) => tag.id === tagId);
  if (!target) return;
  if (field === 'color') target.color = normalizeColor(value);
  if (field === 'shortName') target.shortName = clean(value).slice(0, 8) || target.shortName;
  if (field === 'fullName') target.fullName = clean(value) || target.fullName;
  profile = { ...normalizedProfile(), journalTags: tags };
  await saveState();
  populateJournalTagSelects();
  renderJournalList();
}

async function addJournalTag() {
  const tags = journalTags();
  tags.push({
    id: `tag-${Date.now()}`,
    color: '#64748b',
    shortName: `标签${tags.length + 1}`,
    fullName: '新的标签含义'
  });
  profile = { ...normalizedProfile(), journalTags: tags };
  await saveState();
  renderJournalTagSettings();
  populateJournalTagSelects();
}

async function deleteJournalTag(tagId) {
  const tag = journalTagById(tagId);
  if (!tag) return;
  const affected = journals.filter((journal) => journalTagIds(journal).includes(tagId));
  const onlyTag = affected.filter((j) => !clean(j.content) && !RizhiDayTools.moments(j).length
    && !j.media?.length && journalTagIds(j).length === 1);
  const hint = '将从 ' + affected.length + ' 条记录中移除此印记。正文、随手记和附件会保留。'
    + (onlyTag.length ? '其中 ' + onlyTag.length + ' 条只有这个印记，移除后会从过往记录中消失。' : '');
  if (!await DailyHome.ask('删除日子印记「' + tag.shortName + '」？', hint, '确认删除印记', true)) return;
  const tags = journalTags().filter((tag) => tag.id !== tagId);
  const changed = journals.flatMap((journal) => {
    const ids = journalTagIds(journal);
    if (!ids.includes(tagId)) return [journal];
    const next = { ...journal, tagIds: ids.filter((id) => id !== tagId) };
    delete next.tagId;
    delete next.rating;
    return journalHasCustomContent(next) ? [next] : [];
  });
  try { await DayUi.commit({ profile: { ...normalizedProfile(), journalTags: tags }, journals: changed }); }
  catch { return; }
  appliedJournalTagFilters = appliedJournalTagFilters.filter((currentTagId) => currentTagId !== tagId);
  renderJournalTagSettings();
  populateJournalTagSelects();
  renderJournalList();
  renderSelectedJournal();
}

async function getEffectiveNow() {
  const result = await window.whbr.getSystemTime();
  return new Date(result.timestamp);
}

function numericSetting(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function boundedIntegerSetting(value, fallback, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

async function initializeAppData() {
  try {
    const result = await window.whbr.loadData();
    tasks = result.data.tasks || [];
    profile = {
      ...defaultProfile(),
      ...(result.data.profile || {})
    };
    const migratedProfile = migrateProfileDefaults(profile);
    profile = migratedProfile.profile;
    const migratedTaskCategories = normalizeTaskCategoryAssignments();
    journals = normalizeJournalCollection(result.data.journals || []);
    storagePaths = result.paths || storagePaths;
    setDateInputValue(journalViewDate, latestJournalDate() || journalDate.value || formatLocalDate(new Date()));
    renderShortcutSettings();
    await migrateLegacyLocalStorageIfNeeded();
    if (migratedProfile.changed || migratedTaskCategories.changed) await saveState();
    updateStoragePathView();
    renderAll({
      taskRenderOptions: pages.tasks.classList.contains('active')
        ? { scrollToCurrent: true, forceScroll: true }
        : {}
    });
    updateJournalFilterControls();
    return true;
  } catch (error) {
    reportStorageError(error, true);
    return false;
  }
}

function migrateProfileDefaults(profileData) {
  const migrated = { ...profileData };
  let changed = false;
  const normalizedShortcuts = normalizeShortcutSettings(migrated.shortcuts);
  if (JSON.stringify(migrated.shortcuts || {}) !== JSON.stringify(normalizedShortcuts)) {
    migrated.shortcuts = normalizedShortcuts;
    changed = true;
  }
  const normalizedTags = normalizeJournalTags(migrated.journalTags);
  if (JSON.stringify(migrated.journalTags || []) !== JSON.stringify(normalizedTags)) {
    migrated.journalTags = normalizedTags;
    changed = true;
  }
  const legacyClassMinutes = Number(migrated.classDuration) === 45 ? 50 : numericSetting(migrated.classDuration, 50);
  const legacyFocusMinutes = Number(migrated.workFocusLength || migrated.focusLength) === 45
    ? 50
    : numericSetting(migrated.workFocusLength || migrated.focusLength, 50);
  const categorySource = Array.isArray(migrated.taskCategories)
    ? migrated.taskCategories.map((category) => {
      if (!category || typeof category !== 'object') return category;
      const wasCourseCycle = category.behavior === 'course';
      const wasFocusCycle = category.behavior === 'focus';
      return {
        ...category,
        cycleEnabled: typeof category.cycleEnabled === 'boolean'
          ? category.cycleEnabled
          : wasCourseCycle || wasFocusCycle,
        focusMinutes: category.focusMinutes || (wasCourseCycle
          ? legacyClassMinutes
          : legacyFocusMinutes),
        breakMinutes: category.breakMinutes || (wasCourseCycle
          ? numericSetting(migrated.classBreakLength, 10)
          : numericSetting(migrated.workBreakLength, 10))
      };
    })
    : migrated.taskCategories;
  const normalizedCategories = normalizeRawTaskCategories(categorySource);
  if (JSON.stringify(migrated.taskCategories || []) !== JSON.stringify(normalizedCategories)) {
    migrated.taskCategories = normalizedCategories;
    changed = true;
  }
  const normalizedTemplates = normalizeTaskTemplates(migrated.taskTemplates, normalizedCategories);
  if (JSON.stringify(migrated.taskTemplates || []) !== JSON.stringify(normalizedTemplates)) {
    migrated.taskTemplates = normalizedTemplates;
    changed = true;
  }
  const normalizedDailyMoods = normalizeDailyMoods(migrated.dailyMoods, normalizedCategories);
  if (JSON.stringify(migrated.dailyMoods || {}) !== JSON.stringify(normalizedDailyMoods)) {
    migrated.dailyMoods = normalizedDailyMoods;
    changed = true;
  }
  const normalizedGoals = normalizeGoals(migrated.goals);
  if (JSON.stringify(migrated.goals || []) !== JSON.stringify(normalizedGoals)) {
    migrated.goals = normalizedGoals;
    changed = true;
  }
  const normalizedAutoPlanning = normalizeAutoPlanning(
    migrated.autoPlanning,
    normalizedTemplates.map((template) => template.id)
  );
  if (JSON.stringify(migrated.autoPlanning || {}) !== JSON.stringify(normalizedAutoPlanning)) {
    migrated.autoPlanning = normalizedAutoPlanning;
    changed = true;
  }
  ['focusLength', 'breakReminder', 'classDuration', 'classBreakLength', 'workFocusLength', 'workBreakLength', 'dayBoundaryTime'].forEach((field) => {
    if (!Object.prototype.hasOwnProperty.call(migrated, field)) return;
    delete migrated[field];
    changed = true;
  });
  if (migrated.defaultsVersion !== '0.3.0') {
    migrated.defaultsVersion = '0.3.0';
    changed = true;
  }
  return { profile: migrated, changed };
}

function normalizeTaskCategoryAssignments() {
  const categories = taskCategories();
  let changed = false;
  tasks.forEach((task) => {
    const categoryId = resolveTaskCategoryId(task.typeId, categories, task.type || inferTaskType(task.title));
    const category = taskCategoryById(categoryId, categories);
    if (!category) return;
    if (task.typeId !== category.id || task.type !== category.name) changed = true;
    task.typeId = category.id;
    task.type = category.name;
  });
  return { changed };
}

function latestJournalDate() {
  return journals
    .map((journal) => journalSortEnd(journal))
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date !== '0000-00-00')
    .sort()
    .at(-1) || '';
}

async function migrateLegacyLocalStorageIfNeeded() {
  if (localStorage.getItem('rizhi.legacyDataChecked') === '1') return;
  const legacyTasks = loadLegacyArray('whbr.tasks');
  const legacyJournals = loadLegacyArray('whbr.journals');

  if (tasks.length === 0 && legacyTasks.length > 0) {
    tasks = mergeTasks(tasks, legacyTasks);
  }

  if (journals.length === 0 && legacyJournals.length > 0) {
    journals = mergeJournals(journals, legacyJournals);
  }

  if (legacyTasks.length > 0 || legacyJournals.length > 0) {
    await saveState();
    // Keep the old values for recovery. Do not reimport them after an intentional reset.
    localStorage.setItem('rizhi.legacyDataChecked', '1');
  }
}

function loadLegacyArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return [];
  }
}

function reportStorageError(error, startup = false) {
  const dialog = document.querySelector('#storageIssue');
  document.querySelector('#storageIssueTitle').textContent = startup ? '未能安全读取数据' : '本次修改未保存';
  document.querySelector('#storageIssueMessage').textContent = String(error.message || error).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
  document.querySelector('#storageIssueHint').textContent = startup
    ? '自动生成和编辑已暂停。请先检查存储位置，保留原文件及副本，解决问题后重新读取。'
    : '请先复制需要保留的修改。检查磁盘和数据目录，再重试保存。';
  dialog.oncancel = (event) => { if (startup) event.preventDefault(); };
  const action = document.querySelector('#storageIssueAction');
  action.textContent = startup ? '重新读取' : '返回检查';
  action.onclick = () => startup ? window.location.reload() : dialog.close();
  if (!dialog.open) dialog.showModal();
}

async function saveState(next = { tasks, journals, profile }) {
  floatingCandidates = null;
  try {
    const result = await window.whbr.saveData(next);
    storagePaths = result.paths || storagePaths;
    updateStoragePathView();
  } catch (error) {
    reportStorageError(error);
    throw error;
  }
}

async function chooseStorageRoot() {
  if (asrModelDownloadInFlight || (latestAsrModelStatus && latestAsrModelStatus.state === 'downloading')) {
    setStatus('模型正在下载，请完成后再更改存放位置。', 'error', 4000);
    return;
  }

  changeStorageRootButton.disabled = true;
  changeStorageRootButton.textContent = '迁移中…';
  setStatus('可选择上层文件夹、rizhi 文件夹或 memory 文件夹；软件会比较新旧内容。', '');
  try {
    const result = await window.whbr.chooseStorageRoot({ tasks, journals, profile });
    if (result.canceled) return;
    applyStorageMigrationResult(result);
    if (result.modelStatus) updateAsrModelStatus(result.modelStatus);
    showStorageRootMigrationStatus(result);
  } catch (error) {
    setStatus(`未能更改存放位置，${error.message || String(error)}`, 'error', 7000);
    await refreshAsrModelStatus();
  } finally {
    changeStorageRootButton.disabled = false;
    changeStorageRootButton.textContent = '更改';
  }
}

async function openDataPath() {
  const result = await window.whbr.openDataPath();
  if (result && result.error) {
    setStatus(`打开文件夹失败：${result.error}`, 'error', 3000);
  }
}

async function exportMonthPdf() {
  const month = String(exportMonthInput && exportMonthInput.value || '');
  if (!/^\d{4}-\d{2}$/.test(month)) {
    setStatus('请先选择要导出的月份。', 'error', 3000);
    return;
  }
  exportMonthPdfButton.disabled = true;
  exportMonthPdfButton.textContent = '导出中…';
  try {
    const result = await window.whbr.exportMonthPdf(month);
    if (!result || !result.ok) throw new Error(result && result.error ? result.error : '导出失败。');
    setStatus(`已导出 ${month} 的 PDF：${result.path}`, '', 6000);
  } catch (error) {
    setStatus(`导出 PDF 失败：${error.message || String(error)}`, 'error', 6000);
  } finally {
    exportMonthPdfButton.disabled = false;
    exportMonthPdfButton.textContent = '导出 PDF';
  }
}

async function deleteJournalMediaItems(journal, targetDate, fallbackTitle, media, selectedIds, deleteButton) {
  const selectedMedia = media.filter((item) => selectedIds.has(item.id));
  if (selectedMedia.length === 0) return;

  const response = await window.whbr.showMessageBox({
    type: 'warning',
    title: '删除所选附件',
    message: `确认删除所选的 ${selectedMedia.length} 个附件吗？`,
    detail: '附件将移到媒体目录的 .rizhi-recycle 中，保留当天的文字。',
    buttons: ['删除附件', '取消'],
    defaultId: 1,
    cancelId: 1
  });
  if (!response || response.response !== 0) return;

  deleteButton.disabled = true;
  const selectedIdSet = new Set(selectedMedia.map((item) => item.id));
  const identity = journalIdentity(journal);
  let updatedJournal = null;
  const changed = journals.map((item) => {
    if (journalIdentity(item) !== identity) return item;
    updatedJournal = { ...item, media: normalizeJournalMedia(item.media).filter((mediaItem) => !selectedIdSet.has(mediaItem.id)) };
    return updatedJournal;
  });
  if (!updatedJournal) return;
  try {
    await commitReset(tasks, removeEmptyJournalEntries(changed), true);
  } catch (error) {
    reportStorageError(error);
    return;
  } finally {
    deleteButton.disabled = false;
  }
  updatedJournal = journals.find((item) => journalIdentity(item) === identity) || null;
  Life.renderDay();
  mediaUrlCache.clear();
  renderJournalList();
  journalMediaManageIdentity = '';
  if (updatedJournal) renderJournalView(updatedJournal, targetDate, fallbackTitle);
  else closeJournalViewModal();
  setStatus(`已从记录移除 ${selectedMedia.length} 个附件。`, '', 4000);
}

function applyStorageMigrationResult(result) {
  if (result && result.data) {
    taskUndoStack.length = taskRedoStack.length = 0;
    tasks = Array.isArray(result.data.tasks) ? result.data.tasks : tasks;
    journals = normalizeJournalCollection(result.data.journals || journals);
    profile = {
      ...defaultProfile(),
      ...(result.data.profile || profile)
    };
  }
  storagePaths = result && result.paths ? result.paths : storagePaths;
  mediaUrlCache.clear();
  updateStoragePathView();
}

function showStorageRootMigrationStatus(result) {
  if (result && result.migration && result.migration.skipped) {
    setStatus('本地内容存放位置未改变。', '', 3000);
    return;
  }
  const warnings = result && result.migration && Array.isArray(result.migration.cleanupWarnings)
    ? result.migration.cleanupWarnings
    : [];
  const conflicts = result && result.migration && Array.isArray(result.migration.conflicts)
    ? result.migration.conflicts
    : [];
  if (warnings.length > 0) {
    setStatus('内容已迁移，但有部分文件需要核对；旧目录已保留。', 'error', 7000);
    return;
  }
  if (conflicts.length > 0) {
    setStatus(`已补充缺失内容；${conflicts.length} 项冲突保留新地址版本，旧目录已保留供核对。`, 'error', 9000);
    return;
  }
  setStatus('已补充缺失内容；新地址原有数据未被覆盖，旧目录保留作备份。', '', 6000);
}

async function openMediaDirectory() {
  const result = await window.whbr.media.openDirectory();
  if (result && result.paths) {
    storagePaths = result.paths;
    updateStoragePathView();
  }
  if (result && result.error) setStatus(`打开媒体文件夹失败：${result.error}`, 'error', 3000);
}

function updateDeletePeriodFields() {
  const multipleDates = Boolean(deleteMultipleDates && deleteMultipleDates.checked);
  deleteEndDateField.classList.toggle('hidden', !multipleDates);
  deleteStartDateLabel.textContent = multipleDates ? '起始日期' : '删除日期';
  openDeletePeriodButton.textContent = multipleDates ? '删除选定时期数据' : '删除选定日期数据';
  if (multipleDates && !deleteEndDate.value) setDateInputValue(deleteEndDate, deleteStartDate.value || formatLocalDate(new Date()));
}

function getSelectedDeletionPeriod() {
  const start = normalizeDate(deleteStartDate.value);
  const end = deleteMultipleDates && deleteMultipleDates.checked
    ? normalizeDate(deleteEndDate.value)
    : start;
  if (!start || !end) return null;
  if (start > end) return { error: '结束日期不能早于起始日期。' };
  return { start, end, multipleDates: Boolean(deleteMultipleDates && deleteMultipleDates.checked) };
}

function formatDeletionPeriod(period) {
  return period.multipleDates ? `${period.start} 至 ${period.end}` : period.start;
}

function openDeletePeriodModal() {
  const period = getSelectedDeletionPeriod();
  if (!period) {
    setStatus('请选择有效的删除日期。', 'error', 4000);
    return;
  }
  if (period.error) {
    setStatus(period.error, 'error', 4000);
    return;
  }

  deleteMode = 'period';
  const periodLabel = formatDeletionPeriod(period);
  resetTitle.textContent = period.multipleDates ? '删除选定时期数据' : '删除选定日期数据';
  resetDescription.textContent = `请选择要删除的 ${periodLabel} 数据；仅会删除您勾选的内容。`;
  resetConfirmText.textContent = `我确认按以上选择删除 ${periodLabel} 的数据`;
  confirmResetButton.textContent = '确认删除';
  openConfirmModal();
}

function openResetModal() {
  deleteMode = 'all';
  resetTitle.textContent = '重置全部数据';
  resetDescription.textContent = '请选择需要清空的全部本地内容；未勾选的内容会保留。';
  resetConfirmText.textContent = '我确认按以上选择重置全部数据';
  confirmResetButton.textContent = '确认重置';
  openConfirmModal();
}

function openConfirmModal() {
  resetConfirmCheck.checked = false;
  renderResetDeleteOptions();
  renderResetPaths();
  updateResetConfirmButton();
  resetModal.classList.remove('hidden');
}

function closeResetModal() {
  resetModal.classList.add('hidden');
}

async function commitReset(nextTasks, nextJournals, clearMedia) {
  const result = await window.whbr.resetData({ tasks: nextTasks, journals: nextJournals, profile }, { clearMedia });
  tasks = nextTasks;
  journals = nextJournals;
  storagePaths = result.paths || storagePaths;
  if (result.retainedFiles?.length) {
    await window.whbr.showMessageBox({
      type: 'warning', message: `有 ${result.retainedFiles.length} 个附件保留在原位置，请手动核对。`
    });
  }
}

async function confirmReset() {
  const selected = getSelectedResetContents();
  if (!resetConfirmCheck.checked || !selected.length || confirmResetButton.disabled) return;
  const period = deleteMode === 'period' ? getSelectedDeletionPeriod() : null;
  if (deleteMode === 'period' && (!period || period.error)) return;
  const inRange = (start, end = start) => !period || (start <= period.end && end >= period.start);
  const nextTasks = selected.includes('tasks') ? tasks.filter((task) => !inRange(normalizeDate(task.date))) : tasks;
  const nextJournals = removeEmptyJournalEntries(journals.map((journal) => {
    const start = normalizeDate(journal.dateRangeStart || journal.date);
    if (!inRange(start, normalizeDate(journal.dateRangeEnd || start))) return journal;
    const media = selected.includes('media') ? [] : journal.media;
    if (!selected.includes('journals')) return { ...journal, media };
    const { id, date, dateRangeStart, dateRangeEnd } = journal;
    return { id, date, dateRangeStart, dateRangeEnd, media, content: '', tagIds: [] };
  }));
  confirmResetButton.disabled = true;
  try {
    await commitReset(nextTasks, nextJournals, selected.includes('media'));
    if (selected.includes('tasks')) {
      taskUndoStack.length = taskRedoStack.length = 0;
      for (const date of activePlanningDates) if (inRange(date)) activePlanningDates.delete(date);
    }
    mediaUrlCache.clear();
    updateStoragePathView();
    renderAll();
    closeResetModal();
    setStatus('已按勾选范围移除内容。', '', 4000);
  } catch (error) {
    reportStorageError(error);
  } finally {
    updateResetConfirmButton();
  }
}

function getResetDeleteOptionDefinitions() {
  return [
    ['tasks', '任务安排', deleteMode === 'period' ? '删除选定日期或时期内的任务安排。' : '删除所有日期的任务安排。'],
    ['journals', '生活记录与随手记', deleteMode === 'period' ? '移除选定范围内的日记、印记和随手记。' : '移除所有日期的日记、印记和随手记。'],
    ['media', '录音、照片和视频附件', deleteMode === 'period' ? '删除选定日期或时期内归档的全部录音、照片、动态图片和视频。' : '删除全部归档的录音、照片、动态图片和视频。']
  ];
}

function renderResetDeleteOptions() {
  if (!resetDeleteOptions) return;
  resetDeleteOptions.replaceChildren();

  getResetDeleteOptionDefinitions().forEach(([value, label, description]) => {
    const option = document.createElement('label');
    option.className = 'reset-delete-option';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'reset-delete-content';
    input.value = value;
    input.checked = false;
    const text = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = label;
    const detail = document.createElement('small');
    detail.textContent = description;
    text.append(title, detail);
    option.append(input, text);
    resetDeleteOptions.appendChild(option);
  });
}

function getSelectedResetContents() {
  if (!resetDeleteOptions) return [];
  return Array.from(resetDeleteOptions.querySelectorAll('input:checked')).map((input) => input.value);
}

function updateResetConfirmButton() {
  confirmResetButton.disabled = !resetConfirmCheck.checked || getSelectedResetContents().length === 0;
}

function renderResetPaths() {
  resetPathList.innerHTML = '';
  const selectedLabels = getResetDeleteOptionDefinitions()
    .filter(([value]) => getSelectedResetContents().includes(value))
    .map(([, label]) => label)
    .join('、') || '未选择';

  const period = getSelectedDeletionPeriod();
  const rows = deleteMode === 'period'
    ? [
        ['删除时期', period && !period.error ? formatDeletionPeriod(period) : '未选择'],
        ['删除内容', selectedLabels]
      ]
    : [
    ['删除内容', selectedLabels],
    ['数据文件夹', storagePaths.dataDirectory],
    ['媒体归档文件夹', storagePaths.mediaDirectory],
    ['月度文件命名', storagePaths.dataFilePattern],
    ['设置文件', storagePaths.settingsFilePath],
    ['内部定位文件', storagePaths.settingsLocationPath],
    ['旧版浏览器存储', storagePaths.legacyStorageKeys.join(', ')]
      ];

  rows.forEach(([label, value]) => {
    const row = document.createElement('div');
    row.className = 'path-row';
    const name = document.createElement('span');
    name.textContent = label;
    const code = document.createElement('code');
    code.textContent = value || '尚未生成';
    row.append(name, code);
    resetPathList.appendChild(row);
  });
}

function updateStoragePathView() {
  if (storageRootPath) storageRootPath.textContent = storagePaths.storageRoot || storagePaths.dataDirectory || '尚未生成';
  dataFilePath.textContent = storagePaths.dataFilePath || '尚未生成';
  settingsFilePath.textContent = storagePaths.settingsFilePath || '尚未生成';
  if (mediaDirectoryPath) mediaDirectoryPath.textContent = storagePaths.mediaDirectory || '尚未生成';
  if (modelDownloadPath) modelDownloadPath.textContent = asrModelDownloadDirectory || '加载中...';
  if (exportMonthInput && !exportMonthInput.value) exportMonthInput.value = formatLocalDate(new Date()).slice(0, 7);
}

function setStatus(message, extraClass, timeoutMs = 0) {
  window.clearTimeout(statusTimer);
  statusBox.className = `status-box ${extraClass || ''}`.trim();
  const target = pages.tasks.classList.contains('active') ? document.querySelector('.plan-messages') : document.body;
  if (statusBox.parentElement !== target) target.prepend(statusBox);

  if (!statusBox.classList.contains('hidden')) {
    renderStatusContent(statusBox, message, hideStatus, 'status-box-message', 'status-box-close');
  }

  if (timeoutMs > 0) {
    statusTimer = window.setTimeout(hideStatus, timeoutMs);
  }
}

function hideStatus() {
  window.clearTimeout(statusTimer);
  statusBox.replaceChildren();
  statusBox.className = 'status-box hidden';
}

function hideInlineStatus(element) {
  if (!element) return;
  element.replaceChildren();
  element.classList.add('hidden');
}

function renderStatusContent(element, message, closeHandler = null, messageClass = 'inline-status-message', closeClass = 'inline-status-close') {
  if (!element) return;
  element.replaceChildren();

  const text = document.createElement('span');
  text.className = messageClass;
  text.textContent = message;
  element.appendChild(text);

  if (!closeHandler) return;

  const closeButton = document.createElement('button');
  closeButton.className = closeClass;
  closeButton.type = 'button';
  closeButton.textContent = '×';
  closeButton.title = '关闭提示';
  closeButton.setAttribute('aria-label', '关闭提示');
  closeButton.addEventListener('click', closeHandler);
  element.appendChild(closeButton);
}

function clean(value) {
  return String(value ?? '').trim();
}

async function startApp() {
  try { await LocalCenter.gate(); } catch (error) { reportStorageError(error, true); return; }
  void applyAppIcon();
  void applyAppVersion();
  void refreshUpdateStatus();
  if (navigator.mediaDevices && typeof navigator.mediaDevices.addEventListener === 'function') {
    navigator.mediaDevices.addEventListener('devicechange', () => {
      if (!microphoneTestRecording && !asrTestRecording) void refreshAudioInputDevices();
    });
  }
  const today = formatLocalDate(new Date());
  setDateInputValue(journalDate, today);
  setDateInputValue(taskDateFilter, today);
  setDateInputValue(deleteStartDate, today);
  setDateInputValue(deleteEndDate, today);
  updateDeletePeriodFields();
  committedProfileStatsStartDate = today;
  syncProfileStatsReferenceControls();
  updateContextualNowButton();

  if (!await initializeAppData()) return;
  DailyHome.start();
  Life.start();
  Planner.start();
  LocalCenter.start();
  await refreshSystemTime();
  await maybeGenerateScheduledPlans(currentEffectiveNow || new Date());
  restartAutoPlanningScheduler();
  setInterval(refreshSystemTime, 1000);

  // These status probes are useful in Settings, but they do not need to
  // compete with the first task-page render and the initial data load.
  setTimeout(() => {
    void refreshAsrModelStatus();
    void refreshAudioInputDevices();
  }, 500);
}

async function applyAppIcon() {
  if (!window.whbr || typeof window.whbr.getAppIconUrl !== 'function') return;

  try {
    const iconUrl = await window.whbr.getAppIconUrl();
    if (!iconUrl) return;
    if (appIconLink) appIconLink.href = iconUrl;
    if (brandMark) brandMark.src = iconUrl;
  } catch (error) {
    // Keep the static relative path as a development fallback.
  }
}

async function applyAppVersion() {
  if (!versionBadge || !window.whbr || typeof window.whbr.getAppVersion !== 'function') return;

  try {
    const version = await window.whbr.getAppVersion();
    versionBadge.textContent = version ? `版本 v${version}` : '版本 --';
  } catch (error) {
    versionBadge.textContent = '版本 --';
  }
}

startApp();
