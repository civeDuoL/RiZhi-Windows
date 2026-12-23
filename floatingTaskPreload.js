const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('floatingTask', {
  control(action, taskId) {
    if (['down', 'drag', 'up', 'toggle', 'dismiss', 'open', 'done', 'start', 'pause', 'extend5', 'extend15', 'extend30', 'writing', 'reading', 'save-note', 'draft', 'later'].includes(action)) {
      ipcRenderer.send('floating-task:control', action, taskId);
    }
  },
  onSaved: (listener) => ipcRenderer.on('floating-task:saved', (_event, success) => listener(success)),
  onUpdate: (listener) => {
    const wrappedListener = (_event, payload) => listener(payload || {});
    ipcRenderer.on('floating-task:update', wrappedListener);
    return () => ipcRenderer.removeListener('floating-task:update', wrappedListener);
  },
  onFlash: (listener) => {
    const wrappedListener = (_event, payload) => listener(payload || {});
    ipcRenderer.on('floating-task:flash', wrappedListener);
    return () => ipcRenderer.removeListener('floating-task:flash', wrappedListener);
  }
});
