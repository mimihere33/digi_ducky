const { app, BrowserWindow, ipcMain, powerMonitor, screen, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_NAME = 'Quack Buddy';
const GIPHY_API_BASE = 'https://api.giphy.com/v1/gifs';
const STORE_PATH = path.join(app.getPath('userData'), 'quack-buddy-data.json');
const DEFAULT_STORE = {
  todos: [],
  lastPetted: Date.now(),
  lastReset: todayStr(),
  theme: 'candy',
  chat: [],
  giphyApiKey: '',
};

let win;

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function readStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      return normalizeStore(JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')));
    }
  } catch (error) {
    console.warn('Store read failed:', error);
  }

  return normalizeStore({});
}

function writeStore(data) {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(normalizeStore(data), null, 2));
}

function normalizeStore(data) {
  const store = { ...DEFAULT_STORE, ...data };
  store.todos = Array.isArray(store.todos) ? store.todos : [];
  store.chat = Array.isArray(store.chat) ? store.chat : [];
  store.giphyApiKey = typeof store.giphyApiKey === 'string' ? store.giphyApiKey : '';
  store.theme = typeof store.theme === 'string' ? store.theme : DEFAULT_STORE.theme;
  store.lastPetted = Number.isFinite(store.lastPetted) ? store.lastPetted : Date.now();
  store.lastReset = typeof store.lastReset === 'string' ? store.lastReset : todayStr();
  return store;
}

function getFreshStore() {
  const data = readStore();

  if (data.lastReset !== todayStr()) {
    data.todos = [];
    data.chat = [];
    data.lastReset = todayStr();
    writeStore(data);
  }

  return data;
}

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  win = new BrowserWindow({
    width: 340,
    height: 400,
    x: width - 360,
    y: height - 420,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    roundedCorners: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    title: APP_NAME,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

async function searchGiphy(apiKey, prompt) {
  if (!apiKey || typeof apiKey !== 'string') {
    throw new Error('GIPHY API key is required');
  }

  const url = new URL(`${GIPHY_API_BASE}/search`);
  url.searchParams.set('api_key', apiKey.trim());
  url.searchParams.set('q', prompt);
  url.searchParams.set('limit', '1');
  url.searchParams.set('rating', 'pg-13');
  url.searchParams.set('lang', 'en');

  const response = await fetch(url);

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`GIPHY request failed (${response.status}): ${details}`);
  }

  const data = await response.json();
  const gif = Array.isArray(data.data) ? data.data[0] : null;
  const mp4 = gif?.images?.looping?.mp4 || gif?.images?.original?.mp4;
  if (!gif || !mp4) throw new Error('No looping MP4 result found');

  return {
    id: gif.id,
    title: gif.title || prompt,
    url: gif.url,
    mp4,
  };
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

ipcMain.handle('get-store', () => getFreshStore());

ipcMain.handle('set-store', (_, data) => {
  writeStore(data);
  return true;
});

ipcMain.handle('set-theme', (_, theme) => {
  const data = getFreshStore();
  data.theme = theme;
  writeStore(data);
  return data.theme;
});

ipcMain.handle('get-battery', async () => {
  try {
    return {
      onBattery: powerMonitor.onBatteryPower ?? false,
      level: null,
    };
  } catch {
    return { onBattery: false, level: null };
  }
});

ipcMain.handle('navigate', (_, page) => {
  const pages = {
    pet: 'index.html',
    todo: 'todo.html',
    clock: 'clock.html',
    chat: 'chat.html',
  };

  if (pages[page]) {
    win.loadFile(path.join(__dirname, 'renderer', pages[page]));
  }
});

ipcMain.handle('set-giphy-api-key', (_, apiKey) => {
  const data = getFreshStore();
  data.giphyApiKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  writeStore(data);
  return true;
});

ipcMain.handle('search-giphy', async (_, prompt) => {
  const data = getFreshStore();
  return searchGiphy(data.giphyApiKey, prompt);
});

ipcMain.handle('open-external', (_, url) => {
  if (
    typeof url === 'string' &&
    (url.startsWith('https://giphy.com/') || url.startsWith('https://developers.giphy.com/'))
  ) {
    return shell.openExternal(url);
  }
  return false;
});
ipcMain.handle('close-app', () => app.quit());
