const { app, BrowserWindow, ipcMain, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { autoUpdater } = require('electron-updater');

// যদি অনলাইন সার্ভার URL ব্যবহার করতে চান (যাতে ওয়েবে আপডেট করলেই .exe-তেও সাথে সাথে আপডেট হয়),
// তাহলে নিচে আপনার পাবলিশ করা অ্যাপের লিংক বসান অথবা APP_URL env দিন।
// খালি রাখলে এটি প্যাকেজ করা লোকাল বিল্ড (dist/) থেকে সম্পূর্ণ অফলাইনে চলবে।
const LIVE_APP_URL = process.env.APP_URL || '';
const PREFERRED_PORT = 41793;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

let mainWindow = null;
let localServer = null;

function resolveDistDir() {
  const packagedDist = path.join(__dirname, 'dist');
  if (fs.existsSync(path.join(packagedDist, 'index.html'))) {
    return packagedDist;
  }
  const devDist = path.join(__dirname, '..', 'dist');
  if (fs.existsSync(path.join(devDist, 'index.html'))) {
    return devDist;
  }
  return null;
}

function startStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const root = path.resolve(distDir);
    const server = http.createServer((req, res) => {
      try {
        const rawUrl = (req.url || '/').split('?')[0].split('#')[0];
        let safePath = decodeURIComponent(rawUrl);
        if (safePath === '/' || safePath === '') {
          safePath = '/index.html';
        }

        const candidate = path.resolve(root, '.' + safePath);
        if (!candidate.startsWith(root)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }

        let targetFile = candidate;
        if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
          targetFile = path.join(root, 'index.html');
        }

        const ext = path.extname(targetFile).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType });
        fs.createReadStream(targetFile).pipe(res);
      } catch (_err) {
        res.writeHead(500);
        res.end('Internal Server Error');
      }
    });

    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE' && PREFERRED_PORT !== 0) {
        server.listen(0, '127.0.0.1');
        return;
      }
      reject(err);
    });

    server.on('listening', () => {
      const addr = server.address();
      localServer = server;
      resolve(`http://127.0.0.1:${addr.port}`);
    });

    server.listen(PREFERRED_PORT, '127.0.0.1');
  });
}

function sendUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('app:update-status', payload);
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    sendUpdateStatus({ status: 'checking' });
  });

  autoUpdater.on('update-available', (info) => {
    sendUpdateStatus({ status: 'available', version: info.version });
  });

  autoUpdater.on('update-not-available', () => {
    sendUpdateStatus({ status: 'up-to-date' });
  });

  autoUpdater.on('download-progress', (progress) => {
    sendUpdateStatus({
      status: 'downloading',
      percent: progress.percent,
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus({
      status: 'downloaded',
      version: info.version,
    });
  });

  autoUpdater.on('error', (err) => {
    sendUpdateStatus({
      status: 'error',
      message: err ? err.message : 'Update check failed',
    });
  });

  if (app.isPackaged) {
    autoUpdater.checkForUpdatesAndNotify().catch(() => {});
    setInterval(() => {
      autoUpdater.checkForUpdatesAndNotify().catch(() => {});
    }, 4 * 60 * 60 * 1000);
  }
}

async function createWindow() {
  const iconPng = path.join(__dirname, 'resources', 'icon.png');
  const iconIco = path.join(__dirname, 'resources', 'icon.ico');
  const windowIcon = fs.existsSync(iconIco)
    ? iconIco
    : fs.existsSync(iconPng)
      ? iconPng
      : undefined;

  mainWindow = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 1024,
    minHeight: 640,
    title: 'HR Technology',
    icon: windowIcon,
    autoHideMenuBar: true,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  const distDir = resolveDistDir();
  if (LIVE_APP_URL) {
    try {
      await mainWindow.loadURL(LIVE_APP_URL);
      return;
    } catch (_err) {
      // Fallback to packaged offline build
    }
  }

  if (distDir) {
    const localUrl = await startStaticServer(distDir);
    await mainWindow.loadURL(localUrl);
  } else {
    await mainWindow.loadURL('http://localhost:3000');
  }
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    if (session && session.defaultSession) {
      session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
        if (permission === 'geolocation') {
          callback(true);
          return;
        }
        callback(false);
      });
      if (typeof session.defaultSession.setPermissionCheckHandler === 'function') {
        session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
          if (permission === 'geolocation') return true;
          return false;
        });
      }
    }
    await createWindow();
    setupAutoUpdater();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });
}

ipcMain.handle('app:get-version', () => app.getVersion());

ipcMain.handle('app:check-for-updates', async () => {
  if (!app.isPackaged) {
    return { status: 'dev' };
  }
  await autoUpdater.checkForUpdatesAndNotify();
  return { status: 'checked' };
});

ipcMain.handle('app:restart-and-install', () => {
  autoUpdater.quitAndInstall();
});

app.on('will-quit', () => {
  if (localServer) {
    try {
      localServer.close();
    } catch (_err) {
      // ignore close error
    }
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
