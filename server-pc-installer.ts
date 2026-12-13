import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ZipEntry {
  name: string;
  data: Buffer;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(entries: ZipEntry[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const uncompressed = entry.data;
    const compressed = zlib.deflateRawSync(uncompressed, { level: 6 });
    const checksum = crc32(uncompressed);

    // Local File Header (30 bytes + filename)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0, 6); // general purpose bit flag
    localHeader.writeUInt16LE(8, 8); // compression method: deflate
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0x5421, 12); // mod date
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(uncompressed.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra len

    localParts.push(localHeader, nameBuf, compressed);

    // Central Directory Header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0, 8); // flags
    centralHeader.writeUInt16LE(8, 10); // deflate
    centralHeader.writeUInt16LE(0, 12); // mod time
    centralHeader.writeUInt16LE(0x5421, 14); // mod date
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(uncompressed.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk start
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // relative offset of local header

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4); // disk number
  eocd.writeUInt16LE(0, 6); // central dir start disk
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // comment len

  return Buffer.concat([...localParts, centralDir, eocd]);
}

function buildWindowsIcoFromPng(pngBuf: Buffer): Buffer {
  // Parse PNG IHDR width/height if valid PNG signature
  let width = 192;
  let height = 192;
  if (pngBuf.length >= 24 && pngBuf.readUInt32BE(0) === 0x89504e47) {
    width = pngBuf.readUInt32BE(16);
    height = pngBuf.readUInt32BE(20);
  }
  const wByte = width >= 256 ? 0 : width;
  const hByte = height >= 256 ? 0 : height;

  const header = Buffer.alloc(22);
  // ICONDIR (6 bytes)
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = 1 (ICO)
  header.writeUInt16LE(1, 4); // image count = 1
  // ICONDIRENTRY (16 bytes)
  header.writeUInt8(wByte, 6);
  header.writeUInt8(hByte, 7);
  header.writeUInt8(0, 8); // color palette count
  header.writeUInt8(0, 9); // reserved
  header.writeUInt16LE(1, 10); // color planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(pngBuf.length, 14); // image data size
  header.writeUInt32LE(22, 18); // offset from start of file

  return Buffer.concat([header, pngBuf]);
}

let cachedIco: Buffer | null = null;
function getAppIcoBuffer(): Buffer {
  if (cachedIco) return cachedIco;
  const candidates = [
    path.resolve(__dirname, 'public', 'pwa-192x192.png'),
    path.resolve(__dirname, 'dist', 'pwa-192x192.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const png = fs.readFileSync(p);
      cachedIco = buildWindowsIcoFromPng(png);
      return cachedIco;
    }
  }
  // Minimal 1x1 transparent PNG fallback inside ICO if icon file missing
  const fallbackPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64',
  );
  cachedIco = buildWindowsIcoFromPng(fallbackPng);
  return cachedIco;
}

export function sanitizeAppOrigin(rawOrigin: unknown): string {
  const fallback = 'http://localhost:3000';
  if (typeof rawOrigin !== 'string' || !rawOrigin.trim()) return fallback;
  try {
    const parsed = new URL(rawOrigin.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    const cleanOrigin = parsed.origin;
    if (!/^https?:\/\/[a-zA-Z0-9._:-]+$/.test(cleanOrigin)) {
      return fallback;
    }
    return cleanOrigin;
  } catch {
    return fallback;
  }
}

function crlf(text: string): Buffer {
  return Buffer.from(text.replace(/\r?\n/g, '\r\n'), 'utf8');
}

export function buildPcInstallerZip(rawOrigin: string): Buffer {
  const appUrl = sanitizeAppOrigin(rawOrigin);
  const icoBuf = getAppIcoBuffer();

  const installBat = `@echo off
setlocal EnableExtensions
title Jupiter 2011 Incident - Windows App Installer

echo =====================================================
echo   JUPITER 2011 INCIDENT - PC DESKTOP APP INSTALLER
echo =====================================================
echo.

set "APP_URL=${appUrl}"
set "INSTALL_DIR=%LOCALAPPDATA%\\Jupiter2011Incident"
set "ICO_PATH=%INSTALL_DIR%\\jupiter2011.ico"
set "BROWSER="

if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" set "BROWSER=%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" set "BROWSER=%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\\Google\\Chrome\\Application\\chrome.exe" set "BROWSER=%LOCALAPPDATA%\\Google\\Chrome\\Application\\chrome.exe"

if not defined BROWSER (
  echo [!] Microsoft Edge or Google Chrome was not found in standard folders.
  echo Opening in your default browser instead...
  start "" "%APP_URL%"
  pause
  exit /b 0
)

if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"
if exist "%~dp0jupiter2011.ico" copy /Y "%~dp0jupiter2011.ico" "%ICO_PATH%" >nul

echo [1/2] Creating Desktop & Start Menu shortcuts...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ws = New-Object -ComObject WScript.Shell; " ^
  "$desktop = [Environment]::GetFolderPath('Desktop'); " ^
  "$startMenu = Join-Path $env:APPDATA 'Microsoft\\Windows\\Start Menu\\Programs'; " ^
  "foreach ($dir in @($desktop, $startMenu)) { " ^
  "  $lnk = $ws.CreateShortcut((Join-Path $dir 'Jupiter 2011 Incident.lnk')); " ^
  "  $lnk.TargetPath = $env:BROWSER; " ^
  "  $lnk.Arguments = '--app=' + $env:APP_URL + ' --start-maximized'; " ^
  "  $lnk.WorkingDirectory = $env:INSTALL_DIR; " ^
  "  $lnk.Description = 'Jupiter 2011 Incident 3D Sci-Fi Shooter'; " ^
  "  if (Test-Path $env:ICO_PATH) { $lnk.IconLocation = $env:ICO_PATH } " ^
  "  $lnk.Save(); " ^
  "}"

echo [2/2] Launching Jupiter 2011 Incident PC App...
start "" "%BROWSER%" --app="%APP_URL%" --start-maximized
echo.
echo Installed! You can now launch "Jupiter 2011 Incident" from your Desktop or Start Menu.
timeout /t 4 >nul
`;

  const buildExeBat = `@echo off
setlocal
title Jupiter 2011 Incident - Build Standalone Windows EXE

echo =====================================================
echo   BUILD STANDALONE WINDOWS .EXE INSTALLER
echo =====================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js is required to compile the standalone .EXE package.
  echo Download Node.js LTS from https://nodejs.org and re-run this script.
  echo.
  echo Tip: You can install immediately without Node.js by running Install-Jupiter-2011-App.bat!
  pause
  exit /b 1
)

cd /d "%~dp0electron-exe-builder"
echo [1/2] Installing Electron & electron-builder...
call npm install
if errorlevel 1 (
  echo [!] npm install failed.
  pause
  exit /b 1
)

echo [2/2] Compiling Windows .EXE installer & portable .EXE...
call npm run build:exe
if errorlevel 1 (
  echo [!] EXE build failed.
  pause
  exit /b 1
)

echo.
echo Done! Your .EXE installer and portable .EXE are inside:
echo %~dp0electron-exe-builder\\dist
start "" "%~dp0electron-exe-builder\\dist"
pause
`;

  const electronPackageJson = JSON.stringify(
    {
      name: 'jupiter-2011-incident',
      productName: 'Jupiter 2011 Incident',
      version: '1.0.0',
      description: '3D story-driven sci-fi shooter desktop edition',
      main: 'main.cjs',
      scripts: {
        start: 'electron .',
        'build:exe': 'electron-builder --win nsis portable',
      },
      devDependencies: {
        electron: '^33.2.0',
        'electron-builder': '^25.1.8',
      },
      build: {
        appId: 'com.jupiter2011.incident',
        productName: 'Jupiter 2011 Incident',
        directories: {
          output: 'dist',
        },
        win: {
          target: ['nsis', 'portable'],
          icon: 'jupiter2011.ico',
        },
        nsis: {
          oneClick: false,
          allowToChangeInstallationDirectory: true,
          createDesktopShortcut: true,
          createStartMenuShortcut: true,
          shortcutName: 'Jupiter 2011 Incident',
        },
      },
    },
    null,
    2,
  );

  const electronMainCjs = `const { app, BrowserWindow, globalShortcut } = require('electron');
const path = require('path');

const APP_URL = ${JSON.stringify(appUrl)};

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    title: 'Jupiter 2011 Incident',
    backgroundColor: '#070B14',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'jupiter2011.ico'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  win.setMenuBarVisibility(false);
  win.loadURL(APP_URL);

  win.webContents.on('did-fail-load', () => {
    const html = \`
      <!doctype html>
      <html>
        <body style="margin:0;background:#070B14;color:#e2e8f0;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;">
          <div style="max-width:420px;padding:24px;border:1px solid rgba(255,255,255,0.15);border-radius:12px;background:#0D1424;">
            <h2 style="margin:0 0 8px;color:#fff;">Connection Required</h2>
            <p style="margin:0 0 16px;font-size:14px;color:#94a3b8;">Could not reach Jupiter 2011 Incident server. Check your internet connection and retry.</p>
            <button onclick="location.href='\${APP_URL}'" style="background:#f59e0b;color:#020617;border:0;padding:10px 18px;border-radius:8px;font-weight:700;cursor:pointer;">Retry Launch</button>
          </div>
        </body>
      </html>
    \`;
    win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  });

  globalShortcut.register('F11', () => {
    win.setFullScreen(!win.isFullScreen());
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;

  const readmeTxt = `JUPITER 2011 INCIDENT - WINDOWS PC INSTALLATION GUIDE
=====================================================

OPTION 1: INSTANT PC APP INSTALL (NO EXTRA SOFTWARE NEEDED)
1. Extract this ZIP folder anywhere on your PC.
2. Double-click "Install-Jupiter-2011-App.bat".
3. It creates Desktop & Start Menu shortcuts with the game icon and opens Jupiter 2011 Incident in its own full-screen desktop app window.

OPTION 2: COMPILE A STANDALONE .EXE INSTALLER
1. Make sure Node.js LTS is installed (https://nodejs.org).
2. Double-click "Build-Windows-EXE.bat".
3. It compiles both:
   - "Jupiter 2011 Incident Setup 1.0.0.exe" (full Windows wizard installer)
   - "Jupiter 2011 Incident 1.0.0.exe" (portable standalone EXE)
   inside "electron-exe-builder\\dist\\".
`;

  return buildZipBuffer([
    { name: 'Install-Jupiter-2011-App.bat', data: crlf(installBat) },
    { name: 'Build-Windows-EXE.bat', data: crlf(buildExeBat) },
    { name: 'jupiter2011.ico', data: icoBuf },
    { name: 'README-PC-INSTALL.txt', data: crlf(readmeTxt) },
    { name: 'electron-exe-builder/package.json', data: Buffer.from(electronPackageJson, 'utf8') },
    { name: 'electron-exe-builder/main.cjs', data: Buffer.from(electronMainCjs, 'utf8') },
    { name: 'electron-exe-builder/jupiter2011.ico', data: icoBuf },
  ]);
}
