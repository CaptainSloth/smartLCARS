const { contextBridge, ipcRenderer } = require('electron');

// Expose a secure API to the Angular renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  
  // You can easily expand this later for system-level stats (e.g., CPU temp)
  // to display on an Engineering terminal view.
});