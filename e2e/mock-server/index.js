const express = require('express');

const { fantlabRouter } = require('./fantlab');
const { livelibRouter } = require('./livelib');

/**
 * Stub server for external services only (Fantlab, LiveLib).
 * Sync and settings are served by the real Go server (server/, port 8080) --
 * do not stub them here. Started by e2e/global-setup.js or standalone.js.
 */
function createStubServer(port = 9001) {
  const app = express();

  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());

  app.use('/fantlab', fantlabRouter);
  app.use('/livelib', livelibRouter);

  let server;

  return {
    start: () =>
      new Promise((resolve, reject) => {
        server = app.listen(port, () => {
          console.log(`[e2e] Stub server listening on port ${port}`);
          resolve();
        });
        server.once('error', reject);
      }),

    stop: () =>
      new Promise(resolve => {
        if (!server) {
          resolve();
          return;
        }
        server.close(() => resolve());
      }),
  };
}

module.exports = { createStubServer };
