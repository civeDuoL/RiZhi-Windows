const { app, BrowserWindow, Menu, Tray, dialog, ipcMain, nativeImage, screen, shell } = require('electron');
const http = require('http');
const os = require('os');
const crypto = require('crypto');
const { spawn } = require('child_process');
const path = require('path');
const { pathToFileURL } = require('url');
const fsSync = require('fs');
const fs = require('fs/promises');
const { isRecordedMedia, getDefaultMemoryDir, getStoragePaths, loadData, resetData, saveData, setStorageRoot, previewStorageRoot } = require('./src/storage/localDataStore');
const { resolveSelectedMemoryRoot } = require('./src/storage/storagePathSelection');
const { createAsrModelManager } = require('./src/asr/modelManager');
const { createAsrService } = require('./src/asr/asrService');
const { ASR_MODEL_CONFIG, SENSE_VOICE_CONFIG } = require('./src/asr/asrModelConfig');
const { storeVoiceNote, readVoiceNote } = require('./src/storage/voiceNote');
const ffmpegStaticPath = require('ffmpeg-static');

// Electron otherwise reuses the installed app's settings pointer, session and localStorage.
const testingDesktop = !app.isPackaged && process.argv.includes('--rizhi-ui-test');
if (!app.isPackaged) {
  const isolatedRoot = path.join(__dirname, '.qa', 'development');
  fsSync.mkdirSync(isolatedRoot, { recursive: true });
  if (path.relative(fsSync.realpathSync(__dirname), fsSync.realpathSync(isolatedRoot)) !== path.join('.qa', 'development')) {
    throw new Error('开发数据目录不能指向项目外的位置。');
  }
  const root = testingDesktop ? fsSync.mkdtempSync(path.join(isolatedRoot, 'test-')) : isolatedRoot;
  app.setPath('userData', root);
  app.setPath('sessionData', root);
}

const archive = require('./src/storage/dayArchive').createArchive(app);
const { setArchive, inspectSaved } = require('./src/storage/localDataStore');
setArchive(app, archive);
const scheduleFileExtensions = ['xlsx', 'xls', 'csv', 'tsv'];
const allowedExtensions = new Set(scheduleFileExtensions.map((extension) => `.${extension}`));
const appIconPath = resolveAppAssetPath('rizhi.ico');
const appUiIconPath = resolveAppAssetPath('rizhi.svg');
let mainWindow = null;
let floatingTaskWindow = null;
let floatingTaskPayload = null;
let floatingTaskWindowReady = false;
let pendingFloatingTaskFlashes = 0;
const FLOATING_TASK_SIZE = 56;
let floatingDrag = null;
let floatingPanel = null;
let floatingPanelTimer = null;
let autoUpdater = null;
let qrCode = null;
let reminderWindow = null;
let reminderCloseTimer = null;
let reminderQueue = [];
let isReminderShowing = false;

function getAutoUpdater() {
  if (!autoUpdater) ({ autoUpdater } = require('electron-updater'));
  return autoUpdater;
}

function getQrCode() {
  if (!qrCode) qrCode = require('qrcode');
  return qrCode;
}

function getTaskTextParser() {
  return require('./src/parsers/taskTextParser').parseTaskTextList;
}

function getDailyPlanImportParser() {
  return require('./src/parsers/dailyPlanImportParser').parseDailyPlanImport;
}

function getScheduleFileParser() {
  return require('./src/parsers/scheduleParser').parseScheduleFile;
}
let tray = null;
let isQuitting = false;
let preparingQuit = false;
let unsavedJournal = false;
let unsavedMoment = false;
let unsavedBubble = false;
let saveFailed = false;
const storageWrites = new Set();
let isClosePromptShowing = false;
let isUpdatePromptShowing = false;
let updateCheckInFlight = null;
let updateCheckSource = '';
let updateState = {
  status: 'idle',
  version: '',
  progress: null,
  error: ''
};
let asrService = null;
let asrPathChangeInProgress = false;
const mediaUploadSessions = new Map();
const MEDIA_UPLOAD_MAX_BYTES = 350 * 1024 * 1024;
const MEDIA_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif', '.tif', '.tiff', '.heic', '.heif']);
const MEDIA_VIDEO_EXTENSIONS = new Set(['.mp4', '.m4v', '.mov', '.webm', '.mkv', '.avi', '.3gp']);

if (process.platform === 'win32') {
  app.setAppUserModelId('com.rizhi.pc');
}

function restrictWindow(window) {
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
}

function createWindow() {
  mainWindow = new BrowserWindow({
    show: !testingDesktop,
    width: 1180,
    height: 760,
    minWidth: 920,
    minHeight: 620,
    backgroundColor: '#f4f5f7',
    title: '日织',
    icon: appIconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      offscreen: testingDesktop,
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  restrictWindow(mainWindow);
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  configureMicrophonePermissionPolicy(mainWindow);

  mainWindow.on('minimize', () => {
    showFloatingTaskWindow();
  });

  mainWindow.on('close', async (event) => {
    if (isQuitting) return;
    event.preventDefault();

    if (isClosePromptShowing) return;
    isClosePromptShowing = true;

    const choice = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      title: '关闭日织',
      message: '要退出软件，还是最小化到托盘继续运行？',
      buttons: ['最小化到托盘', '退出软件', '取消'],
      defaultId: 0,
      cancelId: 2,
      noLink: true
    });

    isClosePromptShowing = false;

    if (choice.response === 1) {
      await requestQuit();
      return;
    }

    if (choice.response === 0) {
      hideMainWindow();
    }
  });
}

function setupAutoUpdater() {
  if (!app.isPackaged) {
    return;
  }

  autoUpdater = getAutoUpdater();
  autoUpdater.autoDownload = false;

  autoUpdater.on('checking-for-update', () => {
    console.log('RiZhi: checking for updates...');
    setUpdateState({ status: 'checking', version: '', progress: null, error: '' });
  });

  autoUpdater.on('update-available', async (info) => {
    const versionLabel = formatVersionLabel(info.version);
    console.log(`RiZhi: update available: ${versionLabel}`);
    setUpdateState({ status: 'available', version: info.version || '', progress: null, error: '' });

    if (updateCheckSource === 'manual' || isUpdatePromptShowing) return;
    isUpdatePromptShowing = true;

    const result = await dialog.showMessageBox(mainWindow || undefined, {
      type: 'question',
      title: '日织更新',
      message: `有新版本${versionLabel}，是否更新？`,
      detail: '选择“是”后将从 GitHub Release 下载并安装新版本。选择“否”会继续使用当前版本，且不会处理你的本地记录文件。',
      buttons: ['是', '否'],
      defaultId: 0,
      cancelId: 1,
      noLink: true
    });

    isUpdatePromptShowing = false;

    if (result.response === 0) void downloadAppUpdate();
  });

  autoUpdater.on('update-not-available', () => {
    console.log('RiZhi: already up to date.');
    setUpdateState({ status: 'up-to-date', version: '', progress: null, error: '' });
  });

  autoUpdater.on('download-progress', (progress) => {
    console.log(
      `RiZhi: update download ${progress.percent.toFixed(1)}%`
    );
    setUpdateState({
      status: 'downloading',
      progress: Number.isFinite(progress.percent) ? progress.percent : null,
      error: ''
    });
  });

  autoUpdater.on('update-downloaded', async (info) => {
    const versionLabel = formatVersionLabel(info.version);
    setUpdateState({ status: 'downloaded', version: info.version || '', progress: 100, error: '' });
    await dialog.showMessageBox(mainWindow || undefined, {
      type: 'info',
      title: '日织更新',
      message: `新版本 ${versionLabel} 已下载完成`,
      detail: '日织将重启并完成更新。',
      buttons: ['立即更新'],
      defaultId: 0,
      cancelId: 0,
      noLink: true
    });

    await requestQuit(() => autoUpdater.quitAndInstall(false, true));
  });

  autoUpdater.on('error', (error) => {
    console.error('RiZhi updater error:', error);
    setUpdateState({
      status: 'error',
      progress: null,
      error: error && error.message ? error.message : '检查更新时出现未知错误。'
    });
  });

  void checkForAppUpdates('automatic');
}

function getUpdateState() {
  return {
    ...updateState,
    currentVersion: app.getVersion(),
    packaged: app.isPackaged
  };
}

function setUpdateState(nextState) {
  updateState = { ...updateState, ...nextState };
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('app:update-status', getUpdateState());
  }
}

async function checkForAppUpdates(source = 'manual') {
  if (!app.isPackaged) {
    setUpdateState({
      status: 'unavailable',
      version: '',
      progress: null,
      error: '当前为开发环境；请在安装版中检查版本更新。'
    });
    return getUpdateState();
  }
  if (updateCheckInFlight) return updateCheckInFlight;

  updateCheckSource = source;
  updateCheckInFlight = (async () => {
    setUpdateState({ status: 'checking', version: '', progress: null, error: '' });
    try {
      await autoUpdater.checkForUpdates();
      return getUpdateState();
    } catch (error) {
      console.error('RiZhi updater check error:', error);
      setUpdateState({
        status: 'error',
        progress: null,
        error: error && error.message ? error.message : '检查更新时出现未知错误。'
      });
      return getUpdateState();
    } finally {
      updateCheckInFlight = null;
      updateCheckSource = '';
    }
  })();
  return updateCheckInFlight;
}

async function downloadAppUpdate() {
  if (!app.isPackaged) {
    return checkForAppUpdates('manual');
  }
  if (updateState.status !== 'available') return getUpdateState();

  setUpdateState({ status: 'downloading', progress: 0, error: '' });
  try {
    await autoUpdater.downloadUpdate();
  } catch (error) {
    console.error('RiZhi updater download error:', error);
    setUpdateState({
      status: 'error',
      progress: null,
      error: error && error.message ? error.message : '下载更新时出现未知错误。'
    });
  }
  return getUpdateState();
}

function formatVersionLabel(version) {
  const text = String(version || '').trim();
  return text.startsWith('v') ? text : `v${text}`;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (app.isReady()) showMainWindow(); });
  app.whenReady().then(startDesktop);
}

function startDesktop() {
  Menu.setApplicationMenu(null);
  createWindow();
  if (!testingDesktop) createTray();
  setupAutoUpdater();

  app.on('activate', () => {
    if (!mainWindow || mainWindow.isDestroyed()) createWindow();
    showMainWindow();
  });
}

app.on('window-all-closed', () => {
  if (isQuitting && process.platform !== 'darwin') app.quit();
});

async function trackWrite(operation) {
  const write = operation();
  storageWrites.add(write);
  try {
    const result = await write;
    saveFailed = false;
    return result;
  } catch (error) {
    saveFailed = true;
    throw error;
  } finally {
    storageWrites.delete(write);
  }
}

async function requestQuit(quit = () => app.quit()) {
  if (preparingQuit || isQuitting) return;
  preparingQuit = true;
  try {
    if (asrPathChangeInProgress) {
      await dialog.showMessageBox({ type: 'info', message: '正在迁移数据，请完成后再退出。' });
      return;
    }
    while (storageWrites.size) await Promise.allSettled([...storageWrites]);
    if (unsavedJournal || unsavedMoment || unsavedBubble || saveFailed) {
      showMainWindow();
      const choice = await dialog.showMessageBox(mainWindow, {
        type: 'warning', title: '退出日织',
        message: saveFailed ? '上一次保存未成功。' : unsavedBubble ? '悬浮球里还有没收好的随手记。'
          : unsavedMoment ? '还有随手记草稿。' : '生活记录有未保存的修改。',
        detail: '直接退出会丢失未保存的内容。',
        buttons: ['返回检查', '放弃修改并退出'], defaultId: 0, cancelId: 0, noLink: true
      });
      if (choice.response !== 1) return;
    }
    while (storageWrites.size) await Promise.allSettled([...storageWrites]);
    isQuitting = true;
    quit();
  } finally {
    preparingQuit = false;
  }
}

app.on('before-quit', (event) => {
  if (!isQuitting && mainWindow && !mainWindow.isDestroyed()) {
    event.preventDefault();
    void requestQuit();
    return;
  }
  isQuitting = true;
  for (const sessionId of mediaUploadSessions.keys()) {
    void closeMediaUploadSession(sessionId, { removeStaging: false });
  }
  if (asrService) void asrService.dispose();
});

function createTray() {
  if (tray) return;

  tray = new Tray(createTrayIcon());
  tray.setToolTip('日织');
  tray.setContextMenu(Menu.buildFromTemplate([
    {
      label: '打开日织',
      click: showMainWindow
    },
    ...['随手记', '添加待安排'].map((label, index) => ({
      label,
      click() {
        showMainWindow();
        mainWindow.webContents.send('floating-task:action', { action: index ? 'inbox' : 'note' });
      }
    })),
    {
      label: '退出',
      click: () => void requestQuit()
    }
  ]));
  tray.on('click', showMainWindow);
  tray.on('double-click', showMainWindow);
  tray.on('balloon-click', showMainWindow);
}

function createTrayIcon() {
  const image = nativeImage.createFromPath(appIconPath);
  return image.isEmpty() ? nativeImage.createEmpty() : image.resize({ width: 16, height: 16 });
}

function resolveAppAssetPath(fileName) {
  const candidates = [
    path.join(__dirname, fileName),
    path.join(process.resourcesPath || '', fileName)
  ];

  return candidates.find((candidate) => candidate && fsSync.existsSync(candidate)) || candidates[0];
}

function showMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createWindow();
  }

  mainWindow.show();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.focus();
}

function hideMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.hide();
  showFloatingTaskWindow();
}

function createFloatingTaskWindow() {
  if (floatingTaskWindow && !floatingTaskWindow.isDestroyed()) return floatingTaskWindow;

  const display = mainWindow && !mainWindow.isDestroyed()
    ? screen.getDisplayMatching(mainWindow.getBounds())
    : screen.getPrimaryDisplay();
  const workArea = display.workArea;
  const width = FLOATING_TASK_SIZE;
  const height = FLOATING_TASK_SIZE;
  const margin = 24;

  floatingTaskWindow = new BrowserWindow({
    show: !testingDesktop,
    width,
    height,
    x: workArea.x + workArea.width - width - margin,
    y: workArea.y + workArea.height - height - margin,
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    title: '日织 · 当前任务',
    icon: appIconPath,
    webPreferences: {
      preload: path.join(__dirname, 'floatingTaskPreload.js'),
      offscreen: testingDesktop,
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });
  restrictWindow(floatingTaskWindow);
  applyFloatingTaskAlwaysOnTop();
  floatingTaskWindow.on('moved', keepFloatingTaskOnScreen);
  floatingTaskWindow.on('blur', closeFloatingPanel);
  floatingTaskWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  floatingTaskWindow.loadFile(path.join(__dirname, 'src', 'floating-task.html'));
  floatingTaskWindow.webContents.on('did-finish-load', () => {
    floatingTaskWindowReady = true;
    sendFloatingTaskUpdate();
    sendPendingFloatingTaskFlashes();
  });
  floatingTaskWindow.on('closed', () => {
    clearTimeout(floatingPanelTimer);
    floatingPanel = null;
    floatingDrag = null;
    floatingTaskWindow = null;
    floatingTaskWindowReady = false;
  });
  return floatingTaskWindow;
}

function applyFloatingTaskAlwaysOnTop() {
  if (!floatingTaskWindow || floatingTaskWindow.isDestroyed()) return;
  floatingTaskWindow.setAlwaysOnTop(true, 'screen-saver');
  floatingTaskWindow.moveTop();
}

function showFloatingTaskWindow() {
  if (isQuitting || archive.locked) return;
  const window = createFloatingTaskWindow();
  if (!testingDesktop) window.showInactive();
  applyFloatingTaskAlwaysOnTop();
  sendFloatingTaskUpdate();
}

function hideFloatingTaskWindow() {
  if (!floatingTaskWindow || floatingTaskWindow.isDestroyed()) return;
  floatingTaskWindow.hide();
}

function keepFloatingTaskOnScreen() {
  if (!floatingTaskWindow || floatingTaskWindow.isDestroyed()) return;
  const { x, y, width, height } = floatingTaskWindow.getBounds();
  const { workArea } = screen.getDisplayMatching({ x, y, width, height });
  const safeX = Math.max(workArea.x, Math.min(x, workArea.x + workArea.width - width));
  const safeY = Math.max(workArea.y, Math.min(y, workArea.y + workArea.height - height));
  if (safeX !== x || safeY !== y) {
    floatingTaskWindow.setBounds({ x: safeX, y: safeY, width, height });
  }
}

function closeFloatingPanel() {
  clearTimeout(floatingPanelTimer);
  if (!floatingPanel || !floatingTaskWindow || floatingTaskWindow.isDestroyed()) return;
  const { x, y } = floatingPanel;
  floatingPanel = null;
  floatingTaskWindow.setBounds({ x, y, width: FLOATING_TASK_SIZE, height: FLOATING_TASK_SIZE });
  keepFloatingTaskOnScreen();
  sendFloatingTaskUpdate();
}

function toggleFloatingPanel() {
  if (floatingPanel) return closeFloatingPanel();
  const bounds = floatingTaskWindow.getBounds();
  const { workArea } = screen.getDisplayMatching(bounds);
  const width = 362;
  const height = 188;
  const right = bounds.x + width > workArea.x + workArea.width;
  const bottom = bounds.y + height > workArea.y + workArea.height;
  floatingPanel = { x: bounds.x, y: bounds.y, right, bottom };
  floatingTaskWindow.setBounds({
    x: right ? bounds.x + bounds.width - width : bounds.x,
    y: bottom ? bounds.y + bounds.height - height : bounds.y,
    width, height
  });
  sendFloatingTaskUpdate();
  floatingPanelTimer = setTimeout(closeFloatingPanel, 15000);
}

ipcMain.on('floating-task:control', (event, action, taskId) => {
  const win = floatingTaskWindow;
  if (!win || win.isDestroyed() || event.sender !== win.webContents
      || event.senderFrame !== win.webContents.mainFrame
      || event.senderFrame.url !== pathToFileURL(path.join(__dirname, 'src', 'floating-task.html')).href) return;
  if (action === 'toggle') toggleFloatingPanel();
  if (action === 'draft') unsavedBubble = taskId === true;
  if (floatingPanel && ['writing', 'reading'].includes(action)) {
    clearTimeout(floatingPanelTimer);
    if (action === 'reading') floatingPanelTimer = setTimeout(closeFloatingPanel, 15000);
    return;
  }
  if (action === 'save-note' && floatingPanel && !archive.locked && dataLoaded && typeof taskId === 'string' && taskId.trim() && taskId.length <= 5000) {
    mainWindow.webContents.send('floating-task:action', { action, text: taskId });
    return;
  }
  if (floatingPanel && ['start', 'pause', 'done', 'extend5', 'extend15', 'extend30', 'later'].includes(action)) {
    if (taskId !== floatingTaskPayload?.taskId || !mainWindow || mainWindow.isDestroyed()) return;
    if (action === 'done' || action === 'later') closeFloatingPanel();
    mainWindow.webContents.send('floating-task:action', { action, taskId });
    return;
  }
  if (action === 'dismiss') closeFloatingPanel();
  if (action === 'open') {
    closeFloatingPanel();
    showMainWindow();
  }
  if (action === 'down') {
    const pointer = screen.getCursorScreenPoint();
    const origin = floatingPanel || win.getBounds();
    floatingDrag = { x: origin.x - pointer.x, y: origin.y - pointer.y };
  }
  if (action === 'drag' && floatingDrag) {
    closeFloatingPanel();
    const pointer = screen.getCursorScreenPoint();
    win.setPosition(pointer.x + floatingDrag.x, pointer.y + floatingDrag.y);
  }
  if (action === 'up') {
    floatingDrag = null;
    keepFloatingTaskOnScreen();
  }
});

function sendFloatingTaskUpdate() {
  if (!floatingTaskWindow || floatingTaskWindow.isDestroyed() || floatingTaskWindow.webContents.isDestroyed()) return;
  const panel = floatingPanel ? { right: floatingPanel.right, bottom: floatingPanel.bottom } : null;
  const payload = floatingTaskPayload || {};
  const { active, state, countdown, categoryColor, progress } = payload;
  floatingTaskWindow.webContents.send('floating-task:update', panel
    ? { ...payload, panel } : { active, state, countdown, categoryColor, progress });
}

function flashFloatingTaskWindow() {
  if (isQuitting) return;
  const window = createFloatingTaskWindow();
  pendingFloatingTaskFlashes += 1;
  if (!testingDesktop) window.showInactive();
  applyFloatingTaskAlwaysOnTop();
  sendFloatingTaskUpdate();
  sendPendingFloatingTaskFlashes();
}


function sendPendingFloatingTaskFlashes() {
  if (!floatingTaskWindowReady || !floatingTaskWindow || floatingTaskWindow.isDestroyed() || pendingFloatingTaskFlashes === 0) return;
  const flashes = pendingFloatingTaskFlashes;
  pendingFloatingTaskFlashes = 0;
  floatingTaskWindow.webContents.send('floating-task:flash', { times: flashes * 5 });
}

function showDesktopReminder(payload = {}) {
  reminderQueue.push(payload);
  if (!isReminderShowing) {
    showNextDesktopReminder();
  }
}

function showNextDesktopReminder() {
  const payload = reminderQueue.shift();
  if (!payload) {
    isReminderShowing = false;
    return;
  }

  isReminderShowing = true;
  displayDesktopReminder(payload);
}

function displayDesktopReminder(payload = {}) {
  const title = escapeHtml(payload.title || '日织提醒');
  const body = escapeHtml(payload.body || '');
  const display = screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;
  const { x, y } = display.workArea;
  const windowWidth = 360;
  const windowHeight = 128;
  const margin = 18;

  if (reminderWindow && !reminderWindow.isDestroyed()) {
    reminderWindow.close();
  }

  reminderWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: x + width - windowWidth - margin,
    y: y + height - windowHeight - margin,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    focusable: true,
    backgroundColor: '#00000000',
    transparent: true,
    webPreferences: {
      backgroundThrottling: false
    }
  });

  reminderWindow.setAlwaysOnTop(true, 'screen-saver');
  reminderWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  reminderWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(createReminderHtml(title, body))}`);
  reminderWindow.webContents.once('did-finish-load', () => {
    if (!reminderWindow || reminderWindow.isDestroyed()) return;
    reminderWindow.setAlwaysOnTop(true, 'screen-saver');
    reminderWindow.showInactive();
    reminderWindow.moveTop();
  });
  reminderWindow.on('closed', () => {
    reminderWindow = null;
    clearTimeout(reminderCloseTimer);
    reminderCloseTimer = null;
    setTimeout(showNextDesktopReminder, 450);
  });

  clearTimeout(reminderCloseTimer);
  reminderCloseTimer = setTimeout(() => {
    if (reminderWindow && !reminderWindow.isDestroyed()) {
      reminderWindow.close();
    }
  }, 10000);
}

function createReminderHtml(title, body) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      width: 100%;
      height: 100%;
      margin: 0;
      overflow: hidden;
      background: transparent;
      font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
      color: #18212b;
    }
    button {
      width: 100%;
      height: 100%;
      padding: 16px 18px;
      border: 1px solid #bed8ca;
      border-left: 6px solid #1f7a57;
      border-radius: 12px;
      background: #f2fbf6;
      box-shadow: 0 18px 45px rgba(19, 35, 49, 0.18);
      text-align: left;
      color: inherit;
      cursor: pointer;
    }
    strong {
      display: block;
      font-size: 17px;
      line-height: 1.35;
      margin-bottom: 8px;
    }
    p {
      margin: 0;
      font-size: 15px;
      line-height: 1.5;
      color: #405062;
    }
  </style>
</head>
<body>
  <button onclick="window.close()" title="点击关闭提醒">
    <strong>${title}</strong>
    <p>${body}</p>
  </button>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function configureMicrophonePermissionPolicy(window) {
  const session = window.webContents.session;
  const isCurrentMainWindow = (webContents) => (
    Boolean(mainWindow) && !mainWindow.isDestroyed() && webContents === mainWindow.webContents
  );

  // Allow only this local top-level window to ask for audio input. This keeps
  // Electron's default broad permission behavior from applying to other media.
  session.setPermissionCheckHandler((webContents, permission, _origin, details) => (
    permission === 'media' && details && details.mediaType === 'audio' && isCurrentMainWindow(webContents)
  ));
  session.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const mediaTypes = details && Array.isArray(details.mediaTypes) ? details.mediaTypes : [];
    callback(permission === 'media' && mediaTypes.length === 1 && mediaTypes[0] === 'audio' && isCurrentMainWindow(webContents));
  });
}

function modelPreferencePath() {
  return path.join(app.getPath('userData'), 'offline-asr-choice.txt');
}

function preferredModel() {
  if (!app.isPackaged && process.env.RIZHI_ASR_MODEL_DIR) return ASR_MODEL_CONFIG;
  try {
    const kind = fsSync.readFileSync(modelPreferencePath(), 'utf8').trim();
    if (kind === 'senseVoice') return SENSE_VOICE_CONFIG;
    if (kind === 'qwen3Asr') return ASR_MODEL_CONFIG;
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const sense = createAsrModelManager({ app, modelConfig: SENSE_VOICE_CONFIG }).getRuntimeConfig();
  if (Object.values(sense.files).every(file => fsSync.existsSync(file))) return SENSE_VOICE_CONFIG;
  const previous = createAsrModelManager({ app }).getRuntimeConfig();
  return fsSync.existsSync(previous.files.decoder) ? ASR_MODEL_CONFIG : SENSE_VOICE_CONFIG;
}

function getAsrService() {
  if (asrService) return asrService;

  // Development builds use the regular user-data model directory by default.
  // A separate development model can still be selected explicitly with
  // RIZHI_ASR_MODEL_DIR; silently preferring a project-local directory made the
  // settings screen report a model as installed after the downloaded copy had
  // been removed.
  const modelManager = createAsrModelManager({ app, modelConfig: preferredModel() });
    asrService = createAsrService({ app, modelManager });
    asrService.on('partial-result', (payload) => sendAsrEvent('asr:partial', payload));
    asrService.on('final-result', (payload) => sendAsrEvent('asr:final', payload));
    asrService.on('vad-state', (payload) => sendAsrEvent('asr:vad', payload));
    asrService.on('recording-limit', (payload) => sendAsrEvent('asr:limit', payload));
    asrService.on('asr-error', (error) => sendAsrEvent('asr:error', serializeAsrError(error)));
  return asrService;
}

function sendAsrEvent(channel, payload) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send(channel, payload);
}

function isMainWindowSender(event) {
  return Boolean(mainWindow) && !mainWindow.isDestroyed() && event.sender === mainWindow.webContents
    && event.senderFrame === mainWindow.webContents.mainFrame
    && event.senderFrame.url === pathToFileURL(path.join(__dirname, 'src', 'index.html')).href;
}

function handleMainRequest(channel, handler) {
  ipcMain.handle(channel, (event, ...args) => {
    if (!isMainWindowSender(event)) throw new Error('操作仅允许来自日织主窗口。');
    return handler(event, ...args);
  });
}


ipcMain.on('floating-task:update', (event, payload = {}) => {
  if (!isMainWindowSender(event) || archive.locked) return;
  const categoryColor = String(payload.categoryColor || '').trim();
  floatingTaskPayload = {
    taskId: String(payload.taskId || ''),
    tracking: Boolean(payload.tracking),
    fixed: Boolean(payload.fixed),
    active: Boolean(payload.active),
    progress: Math.min(1, Math.max(0, Number(payload.progress) || 0)),
    nextLabel: String(payload.nextLabel || '').slice(0, 140),
    title: String(payload.title || '').slice(0, 120),
    timeRange: String(payload.timeRange || '').slice(0, 48),
    details: String(payload.details || '').slice(0, 300),
    state: String(payload.state || 'idle').slice(0, 24),
    stateLabel: String(payload.stateLabel || '').slice(0, 32),
    countdownLabel: String(payload.countdownLabel || '').slice(0, 32),
    countdown: String(payload.countdown || '').slice(0, 16),
    categoryColor: /^#[0-9a-f]{6}$/i.test(categoryColor) ? categoryColor : '#8b98a0'
  };
  if (!floatingTaskWindow || floatingTaskWindow.isDestroyed()) {
    showFloatingTaskWindow();
    return;
  }
  sendFloatingTaskUpdate();
});


ipcMain.on('floating-task:saved', (event, success) => {
  if (isMainWindowSender(event) && floatingTaskWindow && !floatingTaskWindow.isDestroyed()) {
    floatingTaskWindow.webContents.send('floating-task:saved', success === true);
  }
});

ipcMain.on('day:remind', (event, payload) => {
  if (!isMainWindowSender(event) || testingDesktop || !dataLoaded || archive.locked) return;
  showDesktopReminder({ title: String(payload.title || '').slice(0, 40), body: String(payload.body || '').slice(0, 100) });
});

ipcMain.on('floating-task:flash', (event) => {
  if (!isMainWindowSender(event) || archive.locked) return;
  flashFloatingTaskWindow();
});

function serializeAsrError(error) {
  return {
    code: error && error.code ? error.code : 'ASR_ERROR',
    message: error && error.message ? error.message : '语音识别出现未知错误。'
  };
}

function createAsrIpcResponse(action, { allowPathChange = false } = {}) {
  return async (event, payload) => {
    if (!isMainWindowSender(event)) {
      return { ok: false, error: { code: 'ASR_IPC_DENIED', message: '不允许的 ASR IPC 请求。' } };
    }
    try {
      if (asrPathChangeInProgress && !allowPathChange) {
        return { ok: false, error: { code: 'ASR_MODEL_BUSY', message: '模型路径正在更改，请稍后使用。' } };
      }
      const result = await action(getAsrService(), payload);
      return { ok: true, ...result };
    } catch (error) {
      return { ok: false, error: serializeAsrError(error) };
    }
  };
}

handleMainRequest('system:getTime', () => {
  const now = new Date();
  return {
    iso: now.toISOString(),
    local: now.toLocaleString('zh-CN', { hour12: false }),
    timestamp: now.getTime()
  };
});

handleMainRequest('app:getIconUrl', () => {
  return pathToFileURL(appUiIconPath).toString();
});

handleMainRequest('app:getVersion', () => {
  return app.isPackaged ? app.getVersion() : require('./package.json').version + ' · 开发版';
});

ipcMain.handle('app:getUpdateStatus', (event) => {
  if (!isMainWindowSender(event)) return { status: 'error', error: '不允许的更新状态请求。' };
  return getUpdateState();
});

ipcMain.handle('app:checkForUpdates', async (event) => {
  if (!isMainWindowSender(event)) return { status: 'error', error: '不允许的更新检查请求。' };
  return checkForAppUpdates('manual');
});

ipcMain.handle('app:downloadUpdate', async (event) => {
  if (!isMainWindowSender(event)) return { status: 'error', error: '不允许的更新下载请求。' };
  return downloadAppUpdate();
});

ipcMain.handle('media:startUploadSession', async (event, payload = {}) => {
  if (!isMainWindowSender(event)) return mediaError('MEDIA_IPC_DENIED', '不允许的媒体上传请求。');
  try {
    return await startMediaUploadSession(payload.date);
  } catch (error) {
    console.error('RiZhi media upload session error:', error);
    return mediaError('MEDIA_SESSION_ERROR', error.message || '无法创建手机上传通道。');
  }
});

ipcMain.handle('media:confirmUpload', async (event, payload = {}) => {
  if (!isMainWindowSender(event)) return mediaError('MEDIA_IPC_DENIED', '不允许的媒体上传请求。');
  try {
    return await trackWrite(() => confirmMediaUpload(payload.sessionId, payload.date, payload.entries));
  } catch (error) {
    console.error('RiZhi media confirmation error:', error);
    return mediaError('MEDIA_CONFIRM_ERROR', error.message || '媒体归档失败。');
  }
});

ipcMain.handle('media:cancelUpload', async (event, sessionId) => {
  if (!isMainWindowSender(event)) return mediaError('MEDIA_IPC_DENIED', '不允许的媒体上传请求。');
  await closeMediaUploadSession(String(sessionId || ''), { removeStaging: true });
  return { ok: true };
});

ipcMain.handle('media:repairLive', async (event, media = {}) => {
  if (!isMainWindowSender(event)) return mediaError('MEDIA_IPC_DENIED', '不允许修复媒体文件。');
  try {
    return await repairStoredLiveMedia(media);
  } catch (error) {
    return mediaError('MEDIA_REPAIR_ERROR', error.message || '无法修复实况照片。');
  }
});

handleMainRequest('media:saveVoice', async (_event, date, samples) => {
  if (!dataLoaded || archive.locked || asrPathChangeInProgress) throw new Error('当前无法保存录音，请解锁后重试。');
  return trackWrite(() => inspectSaved(app, (_data, paths) => storeVoiceNote(paths.mediaDirectory, date, samples)));
});

ipcMain.handle('media:openDirectory', async (event) => {
  if (!isMainWindowSender(event)) return mediaError('MEDIA_IPC_DENIED', '不允许打开媒体文件夹。');
  const paths = await getStoragePaths(app);
  await fs.mkdir(paths.mediaDirectory, { recursive: true });
  const error = await shell.openPath(paths.mediaDirectory);
  return { ok: !error, error, paths };
});

ipcMain.handle('media:getFileUrl', async (event, relativePath, mediaRoot) => {
  if (!isMainWindowSender(event)) return mediaError('MEDIA_IPC_DENIED', '不允许读取媒体文件。');
  try {
    const mediaPath = await resolveStoredMediaPath(relativePath, mediaRoot);
    return { ok: true, url: pathToFileURL(mediaPath).toString() };
  } catch (error) {
    return mediaError('MEDIA_FILE_NOT_FOUND', '媒体文件不存在或无法读取。');
  }
});

function mediaError(code, message) {
  return { ok: false, error: { code, message } };
}

function isValidMediaDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
}

async function startMediaUploadSession(date) {
  if (!dataLoaded || archive.locked || asrPathChangeInProgress) throw new Error('当前无法接收上传。');
  if (!isValidMediaDate(date)) throw new Error('请先选择有效的记录日期。');

  for (const existingSession of mediaUploadSessions.values()) {
    await closeMediaUploadSession(existingSession.id, { removeStaging: true });
  }

  const paths = await getStoragePaths(app);
  const sessionId = crypto.randomUUID();
  const token = crypto.randomBytes(24).toString('base64url');
  const stagingDirectory = path.join(paths.dataDirectory, '.upload-staging', sessionId);
  await require('./src/storage/dayArchive').checkedDirectory(paths.dataDirectory, stagingDirectory);

  const session = {
    id: sessionId,
    token,
    date,
    stagingDirectory,
    items: [],
    receiving: 0,
    confirming: false,
    server: null,
    diagnostics: null,
    networkEvents: [],
    expiresAt: Date.now() + 15 * 60 * 1000,
    expiryTimer: null
  };
  const server = http.createServer((request, response) => {
    void handleMediaUploadRequest(session, request, response);
  });
  server.on('connection', (socket) => {
    recordMediaNetworkEvent(session, 'tcp-connection', {
      remoteAddress: socket.remoteAddress || '',
      remotePort: socket.remotePort || 0
    });
  });
  server.on('clientError', (error, socket) => {
    recordMediaNetworkEvent(session, 'client-error', {
      remoteAddress: socket && socket.remoteAddress ? socket.remoteAddress : '',
      error: error.message
    });
    socket?.destroy();
  });
  session.server = server;
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, testingDesktop ? '127.0.0.1' : '0.0.0.0', () => {
      server.off('error', reject);
      resolve();
    });
  });

  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const candidates = getLanAddressCandidates();
  const selectedCandidate = findLanAddress(candidates);
  const host = testingDesktop ? '127.0.0.1' : selectedCandidate.address;
  if (!host || !port) {
    await closeServer(server);
    throw new Error('没有发现可供手机访问的局域网地址，请确认电脑已连接 Wi-Fi 或有线网络。');
  }

  session.uploadUrl = `http://${host}:${port}/upload/${token}`;
  mediaUploadSessions.set(sessionId, session);
  const loopback = await probeMediaUploadServer(port, `/upload/${token}`);
  session.diagnostics = {
    listenAddress: testingDesktop ? '127.0.0.1' : '0.0.0.0',
    port,
    selectedAddress: host,
    selectedInterface: selectedCandidate.name,
    selectedReason: selectedCandidate.reason,
    candidates,
    loopback
  };
  session.qrDataUrl = await getQrCode().toDataURL(session.uploadUrl, {
    width: 360,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#18212b', light: '#ffffff' }
  });
  session.expiryTimer = setTimeout(() => {
    void closeServer(session.server);
    sendMediaUploadEvent('media:sessionExpired', { sessionId });
  }, 15 * 60 * 1000);
  return {
    ok: true,
    sessionId,
    uploadUrl: session.uploadUrl,
    qrDataUrl: session.qrDataUrl,
    expiresAt: session.expiresAt,
    diagnostics: session.diagnostics,
    networkEvents: session.networkEvents
  };
}

function getLanAddressCandidates() {
  return Object.entries(os.networkInterfaces()).flatMap(([name, items]) => (items || [])
    .filter((item) => item && item.family === 'IPv4' && !item.internal)
    .map((item) => {
      const normalizedName = name.toLowerCase();
      const isVirtualOrVpn = /(vpn|tap|tun|wintun|tailscale|zerotier|vmware|virtual|v-ethernet|hyper-v)/.test(normalizedName);
      const isPhysical = /(wi-?fi|wlan|wireless|ethernet|以太网|本地连接)/.test(normalizedName);
      return {
      name,
      address: item.address,
      netmask: item.netmask,
      mac: item.mac,
      private: /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(item.address),
      isVirtualOrVpn,
      isPhysical
      };
    }));
}

function findLanAddress(candidates = getLanAddressCandidates()) {
  const ranked = [...candidates].sort((left, right) => candidateRank(left) - candidateRank(right));
  const selected = ranked[0] || { address: '', name: '', reason: '未发现可用 IPv4 地址。' };
  return {
    ...selected,
    reason: selected.isPhysical ? '优先选择物理 Wi‑Fi/以太网网卡。' : selected.isVirtualOrVpn ? '未发现物理局域网网卡，使用 VPN/虚拟网卡。' : '使用首个可用 IPv4 网卡。'
  };
}

function candidateRank(item) {
  if (item.private && item.isPhysical) return 0;
  if (item.private && !item.isVirtualOrVpn) return 1;
  if (item.private) return 2;
  if (item.isPhysical) return 3;
  return 4;
}

function probeMediaUploadServer(port, requestPath) {
  const startedAt = Date.now();
  return new Promise((resolve) => {
    const request = http.get({ host: '127.0.0.1', port, path: requestPath, timeout: 3000 }, (response) => {
      response.resume();
      resolve({ ok: response.statusCode === 200, statusCode: response.statusCode || 0, durationMs: Date.now() - startedAt });
    });
    request.once('timeout', () => request.destroy(new Error('本机回环测试超时。')));
    request.once('error', (error) => resolve({ ok: false, statusCode: 0, durationMs: Date.now() - startedAt, error: error.message }));
  });
}

function recordMediaNetworkEvent(session, type, details = {}) {
  const event = { type, at: new Date().toISOString(), ...details };
  session.networkEvents.push(event);
  if (session.networkEvents.length > 30) session.networkEvents.shift();
  sendMediaUploadEvent('media:networkEvent', { sessionId: session.id, event });
}

async function handleMediaUploadRequest(session, request, response) {
  const expectedPath = `/upload/${session.token}`;
  recordMediaNetworkEvent(session, 'http-request', {
    method: request.method || '',
    remoteAddress: request.socket.remoteAddress || '',
    userAgent: String(request.headers['user-agent'] || '').slice(0, 160)
  });
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Content-Security-Policy', "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob:; media-src blob:; connect-src 'self'");
  if (Date.now() > session.expiresAt || archive.locked || !mediaUploadSessions.has(session.id)) {
    recordMediaNetworkEvent(session, 'response', { statusCode: 410, reason: 'expired' });
    return sendUploadResponse(response, 410, '上传二维码已过期，请回到电脑端重新生成。');
  }
  if (request.url !== expectedPath) {
    recordMediaNetworkEvent(session, 'response', { statusCode: 404, reason: 'path-mismatch' });
    return sendUploadResponse(response, 404, '未找到上传页面。');
  }

  if (request.method === 'GET') {
    recordMediaNetworkEvent(session, 'page-served', { statusCode: 200, remoteAddress: request.socket.remoteAddress || '' });
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(createMobileUploadPage());
    return;
  }
  if (request.method !== 'POST') return sendUploadResponse(response, 405, '仅支持上传请求。');

  if (session.confirming || session.receiving >= 3) return sendUploadResponse(response, 409, '电脑正在处理上传，请稍后重试。');
  session.receiving++;
  try {
    const files = await readMultipartUpload(request);
    if (archive.locked || !mediaUploadSessions.has(session.id)) throw new Error('本次上传已经关闭。');
    if (files.length === 0) throw new Error('没有检测到可上传的照片或视频。');
    const uploadedItems = await stageMobileMediaFiles(session, files);
    if (archive.locked || !mediaUploadSessions.has(session.id)) throw new Error('本次上传已经关闭。');
    sendMediaUploadEvent('media:uploaded', { sessionId: session.id, items: uploadedItems });
    sendUploadResponse(response, 200, `已传送 ${uploadedItems.length} 个内容。请回到电脑端填写注释并确认保存。`, true);
  } catch (error) {
    console.error('RiZhi mobile media upload error:', error);
    sendUploadResponse(response, 400, error.code ? '电脑未能接收文件，请检查可用空间。' : error.message || '上传失败，请重试。');
  } finally { session.receiving--; }
}

function createMobileUploadPage() {
  return fsSync.readFileSync(path.join(__dirname, 'src', 'media', 'upload.html'), 'utf8');
}

function sendUploadResponse(response, statusCode, message, success = false) {
  response.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(message || (success ? '上传成功。' : '上传失败。'));
}

function readMultipartUpload(request) {
  return new Promise((resolve, reject) => {
    const contentType = String(request.headers['content-type'] || '');
    const boundaryMatch = contentType.match(/boundary=([^;]+)/i);
    if (!boundaryMatch) return reject(new Error('上传格式不正确，请重新选择内容。'));
    if (Number(request.headers['content-length']) > MEDIA_UPLOAD_MAX_BYTES + 16384) {
      request.resume();
      return reject(new Error('单次上传不能超过 350 MB。'));
    }
    const chunks = [];
    let total = 0;
    request.on('data', (chunk) => {
      total += chunk.length;
      if (total > MEDIA_UPLOAD_MAX_BYTES + 16384) {
        request.destroy(new Error('单次上传不能超过 350 MB。'));
        return;
      }
      chunks.push(chunk);
    });
    request.on('error', reject);
    request.on('end', () => {
      try {
        const payload = Buffer.concat(chunks, total);
        chunks.length = 0;
        resolve(parseMultipartFiles(payload, boundaryMatch[1].replace(/^"|"$/g, '')));
      } catch (error) {
        reject(error);
      }
    });
  });
}

function parseMultipartFiles(buffer, boundary) {
  const delimiter = Buffer.from(`--${boundary}`);
  const separator = Buffer.from(`\r\n--${boundary}`);
  const files = [];
  let cursor = buffer.indexOf(delimiter);
  while (cursor !== -1) {
    cursor += delimiter.length;
    if (buffer.subarray(cursor, cursor + 2).toString() === '--') break;
    if (buffer.subarray(cursor, cursor + 2).toString() === '\r\n') cursor += 2;
    const headerEnd = buffer.indexOf(Buffer.from('\r\n\r\n'), cursor);
    if (headerEnd === -1) break;
    const headers = buffer.subarray(cursor, headerEnd).toString('utf8');
    const next = buffer.indexOf(separator, headerEnd + 4);
    if (next === -1) break;
    const disposition = headers.match(/content-disposition:[^\r\n]*filename="([^"]*)"/i);
    if (disposition && disposition[1]) {
      const fieldName = (headers.match(/(?:^|;)\s*name="([^"]*)"/im) || [])[1] || 'files';
      const type = (headers.match(/content-type:\s*([^\r\n]+)/i) || [])[1] || '';
      files.push({ name: decodeUploadFilename(disposition[1]), fieldName, contentType: type.trim(), data: buffer.subarray(headerEnd + 4, next) });
    }
    cursor = next + 2;
  }
  return files;
}

function decodeUploadFilename(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

// Phone pickers may hand back JPEG bytes under an HEIC name. Check the
// container before invoking a decoder, including for extensionless originals.
function mobileMediaExtension(file) {
  const { data } = file;
  const ext = path.extname(file.name || '').toLowerCase();
  const header = data.toString('latin1', 0, 12);
  const choose = (...allowed) => allowed.includes(ext) ? ext : allowed[0];
  if (header.startsWith('\xff\xd8\xff')) return choose('.jpg', '.jpeg');
  if (header.startsWith('\x89PNG\r\n\x1a\n')) return '.png';
  if (/^GIF8[79]a/.test(header)) return '.gif';
  if (header.startsWith('BM')) return '.bmp';
  if (/^(?:II\x2a\x00|MM\x00\x2a)/.test(header)) return choose('.tif', '.tiff');
  if (header.startsWith('RIFF') && header.endsWith('WEBP')) return '.webp';
  if (header.startsWith('RIFF') && header.endsWith('AVI ')) return '.avi';
  if (header.startsWith('\x1a\x45\xdf\xa3')) return choose('.webm', '.mkv');
  if (header.slice(4, 8) === 'ftyp') {
    const brand = header.slice(8);
    if (/^avi[fs]$/.test(brand)) return '.avif';
    if (/^(?:hei[cfmsx]|hev[cx]|mif1|msf1)$/.test(brand)) return choose('.heic', '.heif', '.avif');
    return choose('.mp4', '.mov', '.m4v', '.3gp');
  }
  if (['moov', 'mdat', 'wide', 'free'].includes(header.slice(4, 8))) return choose('.mov', '.mp4');
  return '';
}

async function stageMobileMediaFiles(session, files) {
  const meta = files.find(file => file.fieldName === 'entry');
  if (meta && meta.data.length > 12000) throw new Error('文件名或备注过长。');
  const entry = meta ? JSON.parse(meta.data.toString('utf8')) : {};
  const still = files.find(file => file.fieldName === 'preview');
  files = files.filter(file => file.fieldName === 'files');
  if (!files.length || files.length > 50 || files.reduce((n,f) => n + f.data.length, 0) > MEDIA_UPLOAD_MAX_BYTES) {
    throw new Error('请分批上传，每项最多 350 MB。');
  }
  const candidates = [];
  for (const file of files) {
    const extension = mobileMediaExtension(file);
    const kind = mediaKindForExtension(extension);
    if (!kind || !file.data.length) throw new Error('不支持此格式或文件为空，请选照片或视频原件。');
    const id = crypto.randomUUID();
    const originalName = safeMediaFileName(path.parse(file.name).name.slice(0, 100) + extension, extension);
    const storedName = `${id}${extension}`;
    const sourcePath = path.join(session.stagingDirectory, storedName);
    await fs.writeFile(sourcePath, file.data, { flag: 'wx' });
    candidates.push({ id, kind, originalName, extension, contentType: file.contentType, sourcePath, sourceName: storedName, size: file.data.length, uploadedAt: new Date().toISOString() });
  }
  if (candidates.length === 0) throw new Error('暂不支持所选文件格式。支持常见图片、动态图和视频格式。');

  if (still && still.data.length < 5 * 1024 * 1024 && mobileMediaExtension(still) === '.jpg'
      && ['.heic', '.heif'].includes(candidates[0].extension)) {
    const photo = candidates[0];
    photo.phonePreview = stagedDerivativePath(session, photo.id, 'phone.jpg');
    await fs.writeFile(photo.phonePreview, still.data, {flag:'wx'});
  }
  const pairedIds = new Set();
  const result = [];
  for (const image of candidates.filter((item) => item.kind === 'image')) {
    const baseName = mediaBaseName(image.originalName);
    const motion = candidates.find((item) => item.kind === 'video'
      && !pairedIds.has(item.id)
      && mediaBaseName(item.originalName) === baseName);
    if (motion && isLivePhotoImage(image.extension)) {
      pairedIds.add(image.id);
      pairedIds.add(motion.id);
      result.push(await prepareLivePhotoMedia(session, image, motion));
    }
  }
  for (const item of candidates) {
    if (pairedIds.has(item.id)) continue;
    result.push(await prepareSingleMedia(session, item));
  }
  result.sort((a, b) => candidates.indexOf(a.files[0]) - candidates.indexOf(b.files[0]));
  if (meta && result.length === 1) {
    const item = result[0];
    item.originalName = mediaNameForEntry(item, entry.name);
    item.annotation = String(entry.annotation || '').trim().slice(0, 1000);
  }
  session.items.push(...result);
  return result.map(serializeStagedMedia);
}

function mediaNameForEntry(item, name) {
  const ext = item.extension;
  const base = String(name || '').trim().replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
  const stem = (base.toLowerCase().endsWith(ext) ? base.slice(0, -ext.length) : base)
    .slice(0,70).replace(/^[. ]+|[. ]+$/g, '');
  return stem ? stem + ext : item.originalName;
}

function mediaKindForExtension(extension) {
  if (MEDIA_IMAGE_EXTENSIONS.has(extension)) return 'image';
  if (MEDIA_VIDEO_EXTENSIONS.has(extension)) return 'video';
  return '';
}

function isLivePhotoImage(extension) {
  return ['.heic', '.heif', '.jpg', '.jpeg'].includes(extension);
}

function mediaBaseName(name) {
  return path.basename(name, path.extname(name)).replace(/[\s_\-]+/g, '').toLowerCase();
}

function safeMediaFileName(name, extension) {
  const base = path.basename(String(name || 'media')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/\.+$/g, '') || 'media';
  return base.toLowerCase().endsWith(extension) ? base : `${base}${extension}`;
}

async function prepareSingleMedia(session, item) {
  const result = { ...item, files: [item] };
  if (item.kind === 'image') {
    const embeddedMotionPath = await extractAndroidMotionPhotoVideo(session, item);
    if (embeddedMotionPath) return prepareEmbeddedMotionPhotoMedia(session, item, embeddedMotionPath);
    result.previewPath = await stillForPreview(session, item);
    result.thumbnailPath = await createImageThumbnail(session, result.previewPath || item.sourcePath, item.id);
  } else {
    result.previewPath = await createVideoPreview(session, item.sourcePath, item.id);
    result.thumbnailPath = await createVideoThumbnail(session, item.sourcePath, item.id);
  }
  return result;
}

async function stillForPreview(session, image, motion = '') {
  if (isBrowserImageExtension(image.extension)) return image.sourcePath;
  if (image.phonePreview) return image.phonePreview;
  const still = await createImagePreview(session, image.sourcePath, image.id);
  if (!still && motion) return createImagePreview(session, motion, image.id);
  return still;
}

async function prepareEmbeddedMotionPhotoMedia(session, image, motionSourcePath) {
  const previewPath = await stillForPreview(session, image, motionSourcePath);
  return {
    ...image,
    kind: 'live',
    previewPath,
    thumbnailPath: await createImageThumbnail(session, previewPath || image.sourcePath, image.id),
    motionSourcePath,
    motionSourceName: path.basename(motionSourcePath),
    motionPreviewPath: await createVideoPreview(session, motionSourcePath, image.id),
    files: [image]
  };
}

async function extractAndroidMotionPhotoVideo(session, image) {
  if (!['.jpg', '.jpeg', '.heic', '.heif', '.avif'].includes(image.extension)) return '';
  let data;
  try {
    data = await fs.readFile(image.sourcePath);
  } catch {
    return '';
  }

  const video = extractEmbeddedMotionPhotoVideo(data);
  if (!video) return '';
  const target = stagedDerivativePath(session, image.id, 'embedded-motion.mp4');
  await fs.writeFile(target, video);
  return target;
}

function extractEmbeddedMotionPhotoVideo(data) {
  // Android Motion Photo stores an MP4 after the still image and describes it
  // in XMP. The fallback scan remains gated by the MotionPhoto/MicroVideo flag
  // so ordinary JPEG files are never mistaken for a video container.
  const metadata = data.subarray(0, Math.min(data.length, 2 * 1024 * 1024)).toString('latin1');
  if (!/(?:MotionPhoto|MicroVideo)\s*=\s*["']?1\b/i.test(metadata)) return null;
  const lengths = Array.from(metadata.matchAll(/(?:MicroVideoOffset|(?:Item:|GContainer:)?(?:Item)?Length)\s*=\s*["'](\d+)["']/gi))
    .map((match) => Number(match[1]))
    .filter((length) => Number.isFinite(length) && length > 1024 && length < data.length);
  const expectedLength = lengths.at(-1) || 0;
  const expectedStart = expectedLength ? data.length - expectedLength : -1;
  const hasExpectedMp4Header = expectedStart >= 0
    && data.subarray(expectedStart + 4, expectedStart + 8).toString('ascii') === 'ftyp';
  const scanFrom = expectedLength ? Math.max(0, expectedStart - 8192) : Math.max(0, data.length - 64 * 1024 * 1024);
  // Item:Length is the authoritative boundary for Android Motion Photo. Searching for the
  // last "ftyp" is unsafe: compressed MP4 payload bytes may coincidentally contain that text.
  let ftypOffset = hasExpectedMp4Header ? expectedStart + 4 : data.indexOf('ftyp', scanFrom);
  while (ftypOffset >= 0 && (ftypOffset < 8 || ftypOffset + 8 > data.length
    || !/^(?:iso.|mp4.|avc1|qt  |3gp.|M4V |MSNV)$/.test(data.toString('ascii', ftypOffset + 4, ftypOffset + 8)))) {
    ftypOffset = data.indexOf('ftyp', ftypOffset + 4);
  }
  if (ftypOffset < scanFrom || ftypOffset < 4) return null;
  const videoStart = ftypOffset - 4;
  const video = data.subarray(videoStart);
  if (video.subarray(4, 8).toString('ascii') !== 'ftyp' || video.length < 1024) return null;
  return video;
}

async function prepareLivePhotoMedia(session, image, motion) {
  const id = crypto.randomUUID();
  const previewPath = await stillForPreview(session, image, motion.sourcePath);
  return {
    id,
    kind: 'live',
    originalName: image.originalName,
    extension: image.extension,
    contentType: image.contentType,
    sourcePath: image.sourcePath,
    sourceName: image.sourceName,
    motionSourcePath: motion.sourcePath,
    motionSourceName: motion.sourceName,
    previewPath,
    motionPreviewPath: await createVideoPreview(session, motion.sourcePath, id),
    thumbnailPath: await createImageThumbnail(session, previewPath || image.sourcePath, id),
    size: image.size + motion.size,
    uploadedAt: new Date().toISOString(),
    files: [image, motion]
  };
}

function isBrowserImageExtension(extension) {
  return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif'].includes(extension);
}

function stagedDerivativePath(session, id, suffix) {
  return path.join(session.stagingDirectory, `${id}-${suffix}`);
}

async function createImagePreview(session, sourcePath, id) {
  const target = stagedDerivativePath(session, id, 'preview.jpg');
  return runFfmpeg(['-y', '-i', sourcePath, '-frames:v', '1', '-q:v', '2', target]).then(() => target).catch(() => '');
}

async function createImageThumbnail(session, sourcePath, id) {
  const target = stagedDerivativePath(session, id, 'thumb.jpg');
  return runFfmpeg(['-y', '-i', sourcePath, '-frames:v', '1', '-vf', 'scale=360:-2:force_original_aspect_ratio=decrease', '-q:v', '4', target]).then(() => target).catch(() => '');
}

async function createVideoPreview(session, sourcePath, id) {
  const target = stagedDerivativePath(session, id, 'preview.mp4');
  return transcodeVideoPreview(sourcePath, target).then(() => target).catch(() => '');
}

function transcodeVideoPreview(sourcePath, targetPath) {
  return runFfmpeg(['-y', '-i', sourcePath, '-map', '0:v:0', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart', targetPath]);
}

async function repairStoredLiveMedia(media) {
  if (!media || media.kind !== 'live' || !media.sourcePath || !media.motionSourcePath) {
    return { ok: true, repaired: false };
  }
  const mediaRoot = String(media.mediaRoot || '');
  const sourcePath = await resolveStoredMediaPath(media.sourcePath, mediaRoot);
  const motionPath = await resolveStoredMediaPath(media.motionSourcePath, mediaRoot);
  const video = extractEmbeddedMotionPhotoVideo(await fs.readFile(sourcePath));
  if (!video) return { ok: true, repaired: false };

  const currentMotion = await fs.stat(motionPath);
  if (currentMotion.size >= video.length) return { ok: true, repaired: false };

  await fs.writeFile(motionPath, video);
  let previewRebuilt = false;
  if (media.motionPreviewPath) {
    try {
      const previewPath = await resolveStoredMediaPath(media.motionPreviewPath, mediaRoot);
      await transcodeVideoPreview(motionPath, previewPath);
      previewRebuilt = true;
    } catch {
      // Playback can still use the repaired original MP4 when a preview cannot be rebuilt.
    }
  }
  return { ok: true, repaired: true, previewRebuilt };
}

async function createVideoThumbnail(session, sourcePath, id) {
  const target = stagedDerivativePath(session, id, 'thumb.jpg');
  return runFfmpeg(['-y', '-ss', '0.1', '-i', sourcePath, '-frames:v', '1', '-vf', 'scale=360:-2:force_original_aspect_ratio=decrease', '-q:v', '4', target]).then(() => target).catch(() => '');
}

function getFfmpegPath() {
  if (!app.isPackaged) return ffmpegStaticPath;
  return path.join(process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'ffmpeg-static', 'ffmpeg.exe');
}

function runFfmpeg(args) {
  const executable = getFfmpegPath();
  return new Promise((resolve, reject) => {
    const processHandle = spawn(executable, ['-nostdin', '-hide_banner', '-loglevel', 'error', '-protocol_whitelist', 'file', ...args], { windowsHide: true, timeout: 180000 });
    let errors = '';
    processHandle.stderr.on('data', (chunk) => { errors += chunk.toString(); });
    processHandle.on('error', reject);
    processHandle.on('close', (code) => code === 0 ? resolve() : reject(new Error(errors || '媒体转换失败。')));
  });
}

function serializeStagedMedia(item) {
  return {
    id: item.id,
    kind: item.kind,
    originalName: item.originalName,
    annotation: item.annotation || '',
    contentType: item.contentType,
    size: item.size,
    uploadedAt: item.uploadedAt,
    previewUrl: pathToFileURL(item.previewPath || item.sourcePath).toString(),
    thumbnailUrl: item.thumbnailPath ? pathToFileURL(item.thumbnailPath).toString() : '',
    motionPreviewUrl: item.motionPreviewPath || item.motionSourcePath ? pathToFileURL(item.motionPreviewPath || item.motionSourcePath).toString() : ''
  };
}

async function confirmMediaUpload(sessionId, date, entries) {
  const session = mediaUploadSessions.get(String(sessionId || ''));
  if (!session || archive.locked || !dataLoaded || asrPathChangeInProgress) throw new Error('上传通道已关闭或正在迁移数据。');
  if (session.receiving || session.confirming) throw new Error('请等手机上传完成后再保存。');
  if (!isValidMediaDate(date) || date !== session.date) throw new Error('上传日期与当前记录不一致。');
  const selection = new Map(session.items.map(item => [item.id, item]));
  if (!Array.isArray(entries) || entries.length !== selection.size || !entries.length
      || new Set(entries.map(item => item.id)).size !== selection.size || entries.some(item => !selection.has(item.id))) {
    throw new Error('收到的附件有变化，请核对后再保存。');
  }
  const keep = entries.filter(entry => !entry.removed);
  if (!keep.length) throw new Error('请至少保留一项内容。');
  session.confirming = true;
  try {
    const paths = await getStoragePaths(app);
    const targetDirectory = path.join(paths.mediaDirectory, date.slice(0, 7), date);
    await fs.mkdir(paths.mediaDirectory, { recursive: true });
    await require('./src/storage/dayArchive').checkedDirectory(paths.mediaDirectory, targetDirectory);
    const records = [];
    for (const entry of keep) {
      const item = selection.get(entry.id);
      const originalName = mediaNameForEntry(item, entry.name);
      const base = item.id.slice(0, 8) + '-' + path.basename(originalName, item.extension).slice(0, 70);
      // Keep both originals in staging until the journal index has committed.
      const copy = async (key, suffix) => {
        if (!item[key]) return '';
        item.archived ||= {};
        if (!item.archived[key]) item.archived[key] = await archiveMediaFile(item[key], targetDirectory, base + suffix);
        return item.archived[key];
      };
      const sourcePath = await copy('sourcePath', item.extension);
      records.push({
        id: item.id, kind: item.kind, originalName, contentType: item.contentType,
        size: item.size, uploadedAt: item.uploadedAt,
        annotation: String(entry.annotation || '').trim().slice(0, 1000),
        sourcePath, mediaRoot: paths.mediaDirectory,
        previewPath: item.previewPath && item.previewPath !== item.sourcePath
          ? await copy('previewPath', '-preview' + path.extname(item.previewPath)) : sourcePath,
        thumbnailPath: await copy('thumbnailPath', '-thumb.jpg'),
        motionSourcePath: item.motionSourcePath ? await copy('motionSourcePath', '-motion' + path.extname(item.motionSourcePath)) : '',
        motionPreviewPath: await copy('motionPreviewPath', '-motion-preview.mp4')
      });
    }
    await closeServer(session.server);
    return { ok: true, media: records };
  } finally { session.confirming = false; }
}

async function archiveMediaFile(sourcePath, targetDirectory, targetName) {
  const destination = path.join(targetDirectory, targetName);
  await fs.copyFile(sourcePath, destination, fsSync.constants.COPYFILE_EXCL);
  return path.relative(path.dirname(path.dirname(targetDirectory)), destination).split(path.sep).join('/');
}

async function resolveStoredMediaPath(relativePath, mediaRoot = '') {
  const normalized = String(relativePath || '').replace(/\\/g, '/');
  if (!normalized || normalized.startsWith('../') || normalized.includes('/../')) throw new Error('无效的媒体路径。');
  const paths = await getStoragePaths(app);
  const isLegacyPath = normalized.startsWith('images/');
  const storedRoot = mediaRoot && path.isAbsolute(mediaRoot) ? mediaRoot : '';
  if (storedRoot && ![paths.mediaDirectory, path.join(paths.dataDirectory, 'images'), paths.dataDirectory]
    .some((known) => sameResolvedPath(known, storedRoot)) && !isRecordedMedia(app, storedRoot, relativePath)) {
    throw new Error('该附件未登记在日织的归档目录中。');
  }
  const root = path.resolve(storedRoot || (isLegacyPath ? path.join(paths.dataDirectory, 'images') : paths.mediaDirectory));
  const relativeToRoot = isLegacyPath && storedRoot ? normalized.slice('images/'.length) : normalized;
  const fullPath = path.resolve(root, relativeToRoot);
  if (!fullPath.startsWith(`${root}${path.sep}`)) throw new Error('无效的媒体路径。');
  await fs.access(fullPath);
  return fullPath;
}

async function closeMediaUploadSession(sessionId, options = {}) {
  const session = mediaUploadSessions.get(sessionId);
  if (!session) return;
  mediaUploadSessions.delete(sessionId);
  clearTimeout(session.expiryTimer);
  await closeServer(session.server);
  if (options.removeStaging) {
    await fs.rm(session.stagingDirectory, { recursive: true, force: true }).catch(() => {});
  }
}

function closeServer(server) {
  if (!server || !server.listening) return Promise.resolve();
  return new Promise((resolve) => server.close(() => resolve()));
}

function sendMediaUploadEvent(channel, payload) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send(channel, payload);
}
ipcMain.handle('task:parseText', (event, payload = {}) => {
  if (!isMainWindowSender(event)) {
    return { ok: false, error: { code: 'TASK_PARSE_IPC_DENIED', message: '不允许的任务解析请求。' } };
  }

  return {
    ok: true,
    result: getTaskTextParser()(payload.text, {
      referenceDate: payload.referenceDate,
      taskCategories: Array.isArray(payload.taskCategories) ? payload.taskCategories : []
    })
  };
});


handleMainRequest('task:splitVoice', (_event, text, referenceDate) => {
  if (typeof text !== 'string' || text.length > 4000) throw new Error('请分几次输入。');
  return require('./src/parsers/taskTextParser').parseDictatedTasks(text, { referenceDate });
});

ipcMain.handle('asr:task', createAsrIpcResponse(async (service, samples) => {
  if (!dataLoaded || archive.locked || service.state !== 'ready') throw new Error('请先准备离线语音模型。');
  if (!(samples instanceof Float32Array) || !samples.length || samples.length > 16000 * 90) throw new Error('录音长度无效。');
  return service.request('transcribe', { samples }, 180000);
}));

ipcMain.handle('asr:choose', createAsrIpcResponse(async (service, kind) => {
  if (!['senseVoice', 'qwen3Asr'].includes(kind) || archive.locked || !dataLoaded) throw new Error('无法切换模型。');
  if (service.modelManager.getDirectoryInfo().source === 'development') throw new Error('开发模型路径已指定。');
  if (service.modelManager.downloadPromise || service.initializePromise || service.pendingRequests.size
    || !['idle', 'ready', 'model-missing', 'error'].includes(service.state)) throw new Error('请等待语音操作结束。');
  asrPathChangeInProgress = true;
  try {
    await require('./src/storage/jsonCommit').replaceText(modelPreferencePath(), kind);
    await service.dispose();
    asrService = null;
    return await getAsrService().modelManager.getStatus();
  } finally { asrPathChangeInProgress = false; }
}));

ipcMain.handle('asr:transcribe', createAsrIpcResponse(async (service, id) => {
  if (!dataLoaded || archive.locked || service.state !== 'ready') throw new Error('离线语音模型尚未就绪。');
  const samples = await inspectSaved(app, (data) => {
    const note = data.journals.flatMap((entry) => entry.media || []).find((item) => item.id === id);
    return readVoiceNote(note);
  });
  if (archive.locked || service.state !== 'ready') throw new Error('暂时无法转写。');
  return service.request('transcribe', { samples }, 180000);
}));

ipcMain.handle('asr:initialize', createAsrIpcResponse(async (service) => {
  const result = await service.initialize();
  return {
    sampleRate: result.model.runtimeConfig.sampleRate,
    modelReady: result.model.isReady,
    state: result.state,
    cached: Boolean(result.cached)
  };
}));

ipcMain.handle('asr:modelStatus', createAsrIpcResponse(async (service) => (
  service.modelManager.getStatus()
), { allowPathChange: true }));

ipcMain.handle('asr:downloadModel', createAsrIpcResponse(async (service) => {
  const status = await service.modelManager.download((progress) => {
    sendAsrEvent('asr:model-status', progress);
  });
  sendAsrEvent('asr:model-status', status);
  return status;
}));

ipcMain.handle('asr:openModelDirectory', createAsrIpcResponse(async (service) => {
  const directory = service.modelManager.getDownloadDirectory();
  await fs.mkdir(directory, { recursive: true });
  const error = await shell.openPath(directory);
  return { opened: !error, directory, error };
}));

ipcMain.handle('asr:start', createAsrIpcResponse(async (service) => {
  const result = await service.start();
  return { ...result };
}));

ipcMain.handle('asr:stop', createAsrIpcResponse(async (service) => {
  const result = await service.stop();
  return { ...result };
}));

ipcMain.handle('asr:cancel', createAsrIpcResponse(async (service) => {
  const result = await service.cancel();
  return { ...result };
}));

ipcMain.on('asr:audio', (event, payload = {}) => {
  if (!isMainWindowSender(event)) return;
  const sampleRate = Number(payload.sampleRate);
  const rawSamples = payload.samples;
  let samples = null;

  if (rawSamples instanceof ArrayBuffer) {
    samples = new Float32Array(rawSamples);
  } else if (ArrayBuffer.isView(rawSamples)) {
    samples = new Float32Array(rawSamples.buffer, rawSamples.byteOffset, rawSamples.byteLength / Float32Array.BYTES_PER_ELEMENT);
  }
  if (!samples || !samples.length) return;

  try {
    getAsrService().acceptAudioFrame(new Float32Array(samples), sampleRate);
  } catch (error) {
    sendAsrEvent('asr:error', serializeAsrError(error));
  }
});

handleMainRequest('dialog:messageBox', async (_event, options = {}) => {
  return dialog.showMessageBox(mainWindow || undefined, {
    type: options.type || 'question',
    title: options.title || '日织',
    message: options.message || '',
    detail: options.detail || '',
    buttons: Array.isArray(options.buttons) && options.buttons.length ? options.buttons : ['确定'],
    defaultId: Number.isInteger(options.defaultId) ? options.defaultId : 0,
    cancelId: Number.isInteger(options.cancelId) ? options.cancelId : 0,
    noLink: options.noLink !== false
  });
});

handleMainRequest('file:selectAndParse', async (_event, options = {}) => {
  const extensions = scheduleFileExtensions;
  const result = await dialog.showOpenDialog({
    title: '选择课表文件',
    properties: ['openFile'],
    filters: [
      { name: '课表文件', extensions },
      { name: '表格文件', extensions }
    ]
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  const filePath = result.filePaths[0];
  const stat = await fs.stat(filePath);
  return {
    canceled: false,
    filePath,
    fileName: path.basename(filePath),
    fileSize: stat.size
  };
});

handleMainRequest('file:selectDailyPlanImport', async (_event, options = {}) => {
  const result = await dialog.showOpenDialog(mainWindow || undefined, {
    title: '导入课表或安排文件',
    properties: ['openFile'],
    filters: [
      { name: '表格文件', extensions: scheduleFileExtensions }
    ]
  });
  if (result.canceled || result.filePaths.length === 0) return { canceled: true };

  const filePath = result.filePaths[0];
  const stat = await fs.stat(filePath);
  const parsed = await getDailyPlanImportParser()(filePath, {
    targetDate: options.targetDate
  });
  return {
    canceled: false,
    filePath,
    fileName: path.basename(filePath),
    fileSize: stat.size,
    importedAt: new Date().toISOString(),
    ...parsed
  };
});

handleMainRequest('file:parsePath', async (_event, filePath) => {
  return parseSelectedFile(filePath);
});

let dataLoaded = false;
handleMainRequest('local:center', async (_event, action, args = {}) => {
  if (['status', 'password', 'lock', 'unlock'].includes(action)) {
    const state = await archive.screen(action, args);
    if (state.locked) {
      closeFloatingPanel();
      floatingTaskPayload = null;
      hideFloatingTaskWindow();
      reminderQueue.length = 0;
      if (reminderWindow && !reminderWindow.isDestroyed()) reminderWindow.close();
    } else if (action === 'unlock' && dataLoaded) showFloatingTaskWindow();
    return { ...state, packaged: app.isPackaged, login: app.isPackaged && app.getLoginItemSettings().openAtLogin };
  }
  if (!dataLoaded || archive.locked || asrPathChangeInProgress) throw new Error('请先解锁并完整读取日织。');
  if (action === 'login' && app.isPackaged) {
    app.setLoginItemSettings({ openAtLogin: Boolean(args.enabled) });
    return app.getLoginItemSettings().openAtLogin;
  }
  if (action === 'options') return { ...await archive.options(), error: archive.error };
  if (action === 'configure') {
    if (args.choose) {
      const result = await dialog.showOpenDialog(mainWindow, { title: '选择备份目录的上级文件夹', properties: ['openDirectory', 'createDirectory'] });
      if (result.canceled) return;
      await archive.configure({ parent: result.filePaths[0] });
    } else if (args.reset) await archive.configure({ parent: app.getPath('userData') });
    else await archive.configure({ daily: Boolean(args.daily) });
    return inspectSaved(app, archive.daily);
  }
  if (action === 'list') return archive.list();
  if (action === 'backup') return trackWrite(() => inspectSaved(app, (data, paths) =>
    archive.write(data, paths, args.kind, args.password)));
  if (action === 'health') return inspectSaved(app, async (data, paths) => ({
    tasks: data.tasks.length, journals: data.journals.length, months: paths.monthlyDataFiles.length,
    files: (await archive.mediaFiles(data, paths)).length
  }));
  if (action === 'preview') return archive.read(args.name, args.password);
  if (action === 'restoreMedia') return trackWrite(() => inspectSaved(app, async (_data, paths) =>
    archive.recoverFiles(await archive.read(args.name, args.password), paths, args.days)));
  if (action === 'open') return shell.openPath(await archive.folder());
  if (action === 'export') return inspectSaved(app, async (data) =>
    require('./src/storage/exchange').exportFiles(await archive.folder(), data));
  if (action === 'ics') {
    const choice = await dialog.showOpenDialog(mainWindow, { properties: ['openFile'], filters: [{ name: '日历', extensions: ['ics'] }] });
    if (choice.canceled) return null;
    const file = choice.filePaths[0];
    const stat = await fs.lstat(file);
    if (!stat.isFile() || path.extname(file).toLowerCase() !== '.ics' || stat.size > 5 * 1024 * 1024) throw new Error('请选择 5 MB 内的 ICS 文件。');
    return require('./src/storage/exchange').fromIcs(await fs.readFile(file, 'utf8'));
  }
  throw new Error('没有此项操作。');
});
ipcMain.on('data:momentDirty', (event, dirty) => {
  if (isMainWindowSender(event)) unsavedMoment = dirty === true;
});
ipcMain.on('data:journalDirty', (event, dirty) => {
  if (isMainWindowSender(event)) unsavedJournal = dirty === true;
});
handleMainRequest('data:load', async () => {
  if ((await archive.status()).locked) throw new Error('请先解锁日织。');
  dataLoaded = false;
  const result = await loadData(app);
  await archive.daily(result.data, result.paths);
  dataLoaded = true;
  return result;
});

handleMainRequest('data:save', async (_event, data) => {
  if (!dataLoaded) throw new Error('尚未完整读取数据，不能保存。');
  if (asrPathChangeInProgress) throw new Error('正在迁移数据，请稍后重试。');
  return trackWrite(() => saveData(app, data));
});

handleMainRequest('data:getPaths', async () => {
  return getStoragePaths(app);
});

ipcMain.handle('data:exportMonthPdf', async (event, month) => {
  if (!isMainWindowSender(event)) throw new Error('不允许导出数据。');
  if (!/^\d{4}-\d{2}$/.test(String(month || ''))) throw new Error('月份格式无效。');

  const paths = await getStoragePaths(app);
  const fileName = `rizhi-data-${month}.json`;
  const sourcePath = paths.monthlyDataFiles.find((filePath) => path.basename(filePath) === fileName)
    || path.join(paths.dataDirectory, month, fileName);
  let monthData;
  try {
    monthData = JSON.parse(await fs.readFile(sourcePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`${month} 没有可导出的日织数据。`);
    throw new Error(`读取当月数据失败：${error.message || String(error)}`);
  }

  const outputDirectory = path.dirname(sourcePath);
  let outputPath = path.join(outputDirectory, `日织-${month}.pdf`);
  const pdfWindow = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  try {
    await pdfWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(buildMonthlyPdfHtml(month, monthData))}`);
    const pdf = await pdfWindow.webContents.printToPDF({
      pageSize: 'A4',
      printBackground: true,
      marginsType: 1,
      preferCSSPageSize: true
    });
    try {
      await fs.writeFile(outputPath, pdf, { flag: 'wx' });
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      outputPath = path.join(outputDirectory, `日织-${month}-${Date.now()}.pdf`);
      await fs.writeFile(outputPath, pdf, { flag: 'wx' });
    }
    return { ok: true, path: outputPath };
  } finally {
    if (!pdfWindow.isDestroyed()) pdfWindow.destroy();
  }
});

function buildMonthlyPdfHtml(month, data) {
  const escape = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const taskRows = (Array.isArray(data.tasks) ? data.tasks : [])
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.startTime || '').localeCompare(String(b.startTime || '')))
    .map((task) => `<tr><td>${escape(task.date)}</td><td>${escape(task.startTime)} - ${escape(task.endTime)}</td><td>${escape(task.title || '未命名任务')}</td><td>${escape(task.status || '')}</td></tr>`)
    .join('') || '<tr><td colspan="4" class="empty">本月没有任务。</td></tr>';
  const journalBlocks = (Array.isArray(data.journals) ? data.journals : [])
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')))
    .map((journal) => `<article><h3>${escape(journal.date || '')} ${escape(journal.title || '')}</h3><p>${escape([require('./src/shared/dayTools').momentText(journal), journal.content].filter(Boolean).join('\n')).replace(/\n/g, '<br>')}</p></article>`)
    .join('') || '<p class="empty">本月没有生活记录。</p>';
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 16mm; } body { font-family: "Microsoft YaHei", "Noto Sans CJK SC", sans-serif; color:#1f2937; font-size:11pt; line-height:1.65; }
    h1 { font-size:22pt; margin:0 0 4px; color:#145b47; } h2 { margin:24px 0 8px; color:#7b5d13; font-size:15pt; border-bottom:1px solid #ded6bd; padding-bottom:5px; }
    .meta { color:#64748b; margin:0 0 18px; } table { width:100%; border-collapse:collapse; } th,td { border:1px solid #dfe3e8; padding:7px 8px; vertical-align:top; text-align:left; } th { background:#f4f7f5; } article { break-inside:avoid; border:1px solid #e4e7eb; border-radius:7px; padding:10px 12px; margin:0 0 9px; } h3 { margin:0 0 5px; font-size:12pt; } p { margin:0; white-space:normal; } .empty { color:#64748b; }
  </style></head><body><h1>日织 · ${escape(month)}</h1><p class="meta">按月归档导出 · 生成时间：${escape(new Date().toLocaleString('zh-CN'))}</p><h2>任务</h2><table><thead><tr><th>日期</th><th>时间</th><th>任务</th><th>状态</th></tr></thead><tbody>${taskRows}</tbody></table><h2>生活记录</h2>${journalBlocks}</body></html>`;
}

ipcMain.handle('storage:chooseRoot', async (event, data) => {
  if (!isMainWindowSender(event)) throw new Error('不允许更改本地内容存放位置。');
  if (!dataLoaded) throw new Error('尚未完整读取数据，不能更改存放位置。');
  if (mediaUploadSessions.size > 0) throw new Error('请先结束正在进行的媒体上传，再更改存放位置。');

  const service = getAsrService();
  const manager = service.modelManager;
  if (manager.downloadPromise || service.initializePromise || service.pendingRequests.size
      || !['idle', 'ready', 'model-missing', 'error'].includes(service.state)) {
    throw new Error('请等待模型下载、录音或识别结束后，再更改存放位置。');
  }
  if (manager.getDirectoryInfo().source === 'development') {
    throw new Error('当前使用开发模型路径，请先取消 RIZHI_ASR_MODEL_DIR 配置并重启软件。');
  }

  const oldPaths = await getStoragePaths(app);
  const oldRoot = path.resolve(oldPaths.storageRoot || oldPaths.dataDirectory);
  const selection = await dialog.showOpenDialog(mainWindow, {
    title: '选择新的日织存放位置',
    defaultPath: path.dirname(getDefaultMemoryDir(app)),
    properties: ['openDirectory', 'createDirectory']
  });
  if (selection.canceled || !selection.filePaths.length) return { canceled: true };

  // 允许选择上层目录、rizhi 目录或其 memory 目录，不重复追加路径。
  const targetRoot = resolveSelectedMemoryRoot(selection.filePaths[0]);
  if (sameResolvedPath(oldRoot, targetRoot)) return { canceled: true };
  if (targetRoot === path.parse(targetRoot).root) throw new Error('不能将磁盘根目录直接设为日织内容存放位置。');
  if (pathContains(oldRoot, targetRoot) || pathContains(manager.getDownloadDirectory(), targetRoot)) {
    throw new Error('新位置不能位于当前数据或模型目录内部。');
  }
  const preview = await previewStorageRoot(app, targetRoot, data);

  const targetModelParent = path.join(targetRoot, 'models', 'asr');
  const targetModelDirectory = path.join(targetModelParent, manager.modelConfig.modelId);
  const conflictLines = preview.conflicts.slice(0, 30).map((item) => `• ${item}`);
  if (preview.conflicts.length > conflictLines.length) {
    conflictLines.push(`…另有 ${preview.conflicts.length - conflictLines.length} 项差异，均不会覆盖目标内容。`);
  }
  const confirmation = await dialog.showMessageBox(mainWindow, {
    type: 'warning',
    title: '迁移日织本地内容',
    message: preview.conflicts.length
      ? `发现 ${preview.conflicts.length} 项内容差异。保留目标版本，差异文件另存。`
      : '只补充目标地址缺失的内容，不覆盖已有数据。是否继续？',
    detail: `旧目录：${oldRoot}\n新目录：${targetRoot}\n\n预计新增：任务 ${preview.added.tasks} 条、记录 ${preview.added.journals} 条、文件 ${preview.added.files} 个。\n${conflictLines.length ? `\n内容差异及处理方式：\n${conflictLines.join('\n')}\n` : ''}\n同月份 JSON 会合并写入，写入前保留原文件备份。迁移后旧目录也会保留。`,
    buttons: ['只补充缺失内容', '取消'],
    defaultId: 1,
    cancelId: 1,
    noLink: true
  });
  if (confirmation.response !== 0) return { canceled: true };

  const oldModelDirectory = manager.getDownloadDirectory();
  asrPathChangeInProgress = true;
  let modelResult = null;
  try {
    await service.dispose();
    modelResult = await manager.changeDirectory(targetModelParent);
    const storageResult = await setStorageRoot(app, targetRoot, data);
    const cleanupWarnings = [...(storageResult.migration.cleanupWarnings || [])];
    if (modelResult.cleanupWarning) cleanupWarnings.push(modelResult.cleanupWarning);
    sendAsrEvent('asr:model-status', modelResult.modelStatus);
    return {
      canceled: false,
      ...storageResult,
      paths: { ...storageResult.paths, storageRoot: targetRoot },
      modelStatus: modelResult.modelStatus,
      modelDirectory: targetModelDirectory,
      migration: { ...storageResult.migration, cleanupWarnings }
    };
  } catch (error) {
    if (modelResult) {
      try {
        await manager.changeDirectory(path.dirname(oldModelDirectory));
      } catch (rollbackError) {
        error.message = `${error.message}；模型回退失败：${rollbackError.message}`;
      }
    }
    throw error;
  } finally {
    if (service.isDisposed) asrService = null;
    asrPathChangeInProgress = false;
  }
});

function sameResolvedPath(first, second) {
  const normalizeForComparison = (value) => {
    const resolved = path.normalize(path.resolve(value || ''));
    return process.platform === 'win32' ? resolved.toLocaleLowerCase() : resolved;
  };
  return normalizeForComparison(first) === normalizeForComparison(second);
}

function pathContains(parent, child) {
  const relative = path.relative(path.resolve(parent), path.resolve(child));
  return !relative || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}

handleMainRequest('data:openDirectory', async () => {
  const paths = await getStoragePaths(app);
  const directoryPath = paths.dataDirectory || path.dirname(paths.dataFilePath || '');
  if (!directoryPath) return { ok: false, error: '没有可打开的数据文件夹。' };

  await fs.mkdir(directoryPath, { recursive: true });
  const error = await shell.openPath(directoryPath);
  return { ok: !error, error };
});

handleMainRequest('data:reset', async (_event, payload = {}) => {
  if (!dataLoaded) throw new Error('尚未完整读取数据，不能重置。');
  if (asrPathChangeInProgress) throw new Error('正在迁移数据，请稍后重试。');
  return trackWrite(() => resetData(app, payload.data, payload.options));
});

async function parseSelectedFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (!allowedExtensions.has(ext)) {
    return {
      canceled: false,
      error: '暂不支持该文件类型，请选择 xlsx、xls、csv 或 tsv 表格文件。',
      filePath,
      tasks: []
    };
  }

  const stat = await fs.stat(filePath);
  const basePayload = {
    canceled: false,
    filePath,
    fileName: path.basename(filePath),
    fileSize: stat.size,
    importedAt: new Date().toISOString()
  };

  const parseResult = await getScheduleFileParser()(filePath);
  return {
    ...basePayload,
    sourceType: 'table',
    ...parseResult
  };
}
