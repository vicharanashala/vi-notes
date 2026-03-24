const { contextBridge, ipcRenderer } = require('electron');

// Expose restricted APIs to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  getKeystrokeData: (callback) => ipcRenderer.on('keystroke-data', callback),
  sendKeystrokeData: (data) => ipcRenderer.send('keystroke-data', data)
});
