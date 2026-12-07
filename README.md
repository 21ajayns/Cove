# Cove

A simple, offline todo and notes app for PC, with mobile planned. All data stays on the device in a local SQLite database.

Built with Svelte 5, TypeScript and Tauri 2. Windows first, mobile later.

## Run (browser, for development)

```bash
npm install     # first time only
npm run dev     # then open http://localhost:5173
```

Changes to the code show up in the browser straight away.

| Command          | What it does                           |
| ---------------- | -------------------------------------- |
| `npm run dev`    | Start the app at http://localhost:5173 |
| `npm run check`  | Check the TypeScript and Svelte code   |
| `npm run build`  | Make a production build in `dist/`     |
| `npm run format` | Format all code with Prettier          |

## Desktop app (Windows)

Needs Rust, the Visual Studio C++ Build Tools and WebView2 (all already on this PC).

| Command             | What it does                                                                          |
| ------------------- | ------------------------------------------------------------------------------------- |
| `npm run app:dev`   | Open the app in its own window, with live reload                                      |
| `npm run app:build` | Make the installer: `src-tauri/target/release/bundle/nsis/Cove_0.1.0_x64-setup.exe` |

The first build takes several minutes; later ones are much faster. In the app, data is saved in `%APPDATA%\app.cove.desktop\cove.db`.

## Android app

Needs JDK 17, the Android SDK and NDK, and the Rust Android targets, with `JAVA_HOME`, `ANDROID_HOME` and `NDK_HOME` set (all done on this PC).

| Command                   | What it does                                                                                                   |
| ------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run android:release` | Signed release APK, about 8 MB, the one to install: `src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release.apk` |
| `npm run android:build`   | Debug APK, about 160 MB, only for quick tests: `.../apk/universal/debug/app-universal-debug.apk`               |

Both are for 64-bit phones. To install, copy the APK to the phone and open it, or turn on USB debugging and run `adb install -r <the apk>`. The first release build takes about 5 minutes.

The release APK is signed with a key kept **outside the project**, in `C:\Users\<you>\.cove-signing\` (`cove-release.jks` and `signing.properties`). **Back this folder up.** Without the same key, an update can't be installed over the app without uninstalling it first, which deletes its data. The Android project is in `src-tauri/gen/android/`.

## Project structure

```
src/
├── index.html, main.ts, App.svelte   # Entry point and app layout
├── assets/portraits/                 # Side panel images (one per screen)
├── components/                       # Screen pieces
│   ├── icons/                        # Shared icons
│   ├── layout/                       # Page layout (image panel, screen tabs)
│   ├── notes/                        # Notes list, reader, editor, code copy buttons
│   └── todos/                        # Todo screen, task row, menu, add bar
├── lib/                              # Logic, with no screen code
│   ├── db/                           # Database: driver, migrations, queries
│   │   └── drivers/                  # One driver per platform
│   ├── stores/                       # App state (todos, notes, clock, screen)
│   ├── types/                        # Data types
│   └── utils/                        # Dates, ids, note text, clipboard, images
└── styles/                           # Theme colours and base styles
src-tauri/                            # Desktop app shell (Rust, config, icons)
public/icons/                         # App icon: app-icon.png is the 1024 px source
artifacts/                            # Design mockups (not part of the app)
```

## How data is stored

Screens use **stores**, stores use the **db layer**, and only the db layer touches the database.

- **In the desktop app**, the db layer uses Tauri's SQLite plugin and saves to a file on the device.
- **In the browser** (`npm run dev`), used for testing, it uses SQLite running in WebAssembly (sql.js), saved in the browser's IndexedDB. This data is separate from the app's.

Both use the same tables and queries. The table definitions are in `src/lib/db/migrations.ts`. To change them, add a new numbered entry and never edit an old one, so that existing data upgrades safely.

## Phone layout

On a phone, or any window narrower than 760 px, the app switches layout. The picture panel becomes a slim banner at the top of each screen (tap it to switch between Today and Notes), the only bottom control is a round **+** button (adds a task or a note), and menus open as bottom sheets. The phone's back button closes a sheet or steps back from a note. The switch is `layout.compact` in `src/lib/stores/layout.svelte.ts`. The design preview is in `artifacts/mobile-ui/`.

## Notes

A note is plain text. Words marked as code are stored with backticks around them (`like this`), and a code block sits between lines of three backticks. The Notes screen shows marked code as code, with a copy button beside it.
