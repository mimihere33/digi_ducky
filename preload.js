const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('buddy', {
  getStore: () => ipcRenderer.invoke('get-store'),
  setStore: (data) => ipcRenderer.invoke('set-store', data),
  setTheme: (theme) => ipcRenderer.invoke('set-theme', theme),
  setGiphyApiKey: (apiKey) => ipcRenderer.invoke('set-giphy-api-key', apiKey),
  getBattery: () => ipcRenderer.invoke('get-battery'),
  navigate: (page) => ipcRenderer.invoke('navigate', page),
  searchGiphy: (prompt) => ipcRenderer.invoke('search-giphy', prompt),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  closeApp: () => ipcRenderer.invoke('close-app'),
});
