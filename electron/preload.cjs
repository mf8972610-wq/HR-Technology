const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronApp', {
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  checkForUpdates: () => ipcRenderer.invoke('app:check-for-updates'),
  restartAndInstall: () => ipcRenderer.invoke('app:restart-and-install'),
  onUpdateStatus: (callback) => {
    const listener = (_event, info) => callback(info);
    ipcRenderer.on('app:update-status', listener);
    return () => {
      ipcRenderer.removeListener('app:update-status', listener);
    };
  },
});
