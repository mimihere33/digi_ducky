# Quack Buddy

A small Windows desktop pet built with Electron. It has a pet window, to do list, a clock, theme backgrounds, and a duck-style GIPHY video meme search.

## Install

1. Download `Quack Buddy Setup.exe` from the GitHub Releases page.
2. Run the installer.
3. Open Quack Buddy from the desktop shortcut or Start Menu.
4. Open the GIPHY Duck page.
5. Click `Get key`, create a free GIPHY developer account, and copy your API key.
6. Paste the key into Quack Buddy once. The app remembers it locally.

The GIPHY key is not included in this repo or installer. Each user should use their own key.

## Run while developing

```bash
npm install
npm start
```

## GIPHY setup

The GIPHY Duck window asks for a GIPHY API key the first time someone uses it.

1. Go to https://developers.giphy.com/dashboard/
2. Create a free GIPHY developer account.
3. Create an API key from the dashboard.
4. Paste that key into Quack Buddy when prompted.

The key is stored locally in the app data file. GIPHY beta keys are rate-limited, but they are enough for normal personal use.

## Build a Windows installer

```bash
npm install
npm run dist
```

The installer will appear in `dist/`. 

## Features

- Clickable desktop pet with blinking, eye tracking, and mood changes.
- Yellow titlebar button cycles background themes across all windows.
- Left-side navigation for Pet, Tasks, Clock, and Chat.
- Tasks auto-clear daily and are stored in the user's app data folder.
- Clock page includes simple demo weather and a daily note.
- GIPHY Duck page searches GIPHY and renders `images.looping.mp4` results as autoplaying looping videos.

