const fs = require('node:fs');
const path = require('node:path');

const detoxGlobalTeardown = require('detox/runners/jest/globalTeardown');

const PID_FILE = path.join(__dirname, '.stub-server.pid');

module.exports = async function globalTeardown(globalConfig) {
  await detoxGlobalTeardown(globalConfig);

  if (fs.existsSync(PID_FILE)) {
    const pid = Number(fs.readFileSync(PID_FILE, 'utf8'));
    fs.unlinkSync(PID_FILE);

    if (pid) {
      try {
        process.kill(pid, 'SIGTERM');
      } catch {
        // Already dead
      }
    }
  }
};
