const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  
  // New secure config fetcher
  getConfig: () => ipcRenderer.invoke('get-env-config'),
  
  // New System Telemetry channel
  getSystemStats: () => ipcRenderer.invoke('get-system-stats'),
  closeApp: () => ipcRenderer.send('close-app')
});