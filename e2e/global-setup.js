/**
 * Detox + stub server bootstrap.
 *
 * Jest runs globalSetup and globalTeardown in separate processes, so the
 * fantlab/livelib stub server is spawned as a child process tracked via a pid
 * file (killed in global-teardown.js). A stale server from a crashed run is
 * killed first, which also makes back-to-back `detox test` invocations safe.
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');

const detoxGlobalSetup = require('detox/runners/jest/globalSetup');

const PID_FILE = path.join(__dirname, '.stub-server.pid');
const PORT = 9001;

function killStaleStubServer() {
  if (!fs.existsSync(PID_FILE)) {
    return;
  }

  const pid = Number(fs.readFileSync(PID_FILE, 'utf8'));
  fs.unlinkSync(PID_FILE);

  if (pid && pid !== process.pid) {
    try {
      process.kill(pid, 'SIGTERM');
    } catch {
      // Already dead
    }
  }
}

function waitForPort(port, attempts = 30) {
  return new Promise((resolve, reject) => {
    const tryConnect = attempt => {
      const socket = net.connect(port, '127.0.0.1');

      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });

      socket.once('error', () => {
        socket.destroy();
        if (attempt >= attempts) {
          reject(new Error(`Stub server did not start on port ${port}`));
          return;
        }
        setTimeout(() => tryConnect(attempt + 1), 500);
      });
    };

    tryConnect(1);
  });
}

module.exports = async function globalSetup(globalConfig) {
  killStaleStubServer();

  const child = spawn(process.execPath, [path.join(__dirname, 'mock-server', 'standalone.js')], {
    cwd: path.join(__dirname, '..'),
    stdio: 'ignore',
    env: process.env,
  });
  child.unref();
  fs.writeFileSync(PID_FILE, String(child.pid));

  await waitForPort(PORT);
  await detoxGlobalSetup(globalConfig);
};
