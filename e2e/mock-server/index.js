const http = require('node:http');

const { fantlabRoutes } = require('./fantlab');
const { livelibRoutes } = require('./livelib');

/**
 * Stub server for external services only (Fantlab, LiveLib).
 * Sync and settings are served by the real Go server (server/, port 8080) --
 * do not stub them here. Started by e2e/global-setup.js or standalone.js.
 *
 * Routes are `[path, handle]` pairs where `path` may contain `:param` segments
 * and `handle({ params, query })` returns a value that is sent as JSON.
 */
const routes = [
  ...fantlabRoutes.map(([path, handle]) => ['/fantlab', path, handle]),
  ...livelibRoutes.map(([path, handle]) => ['/livelib', path, handle]),
];

function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/');
  const pathParts = pathname.split('/');

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};

  for (let i = 0; i < patternParts.length; i++) {
    const part = patternParts[i];

    if (part.startsWith(':')) {
      params[part.slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (part !== pathParts[i]) {
      return null;
    }
  }

  return params;
}

function matchRoute(pathname) {
  for (const [prefix, pattern, handle] of routes) {
    if (!pathname.startsWith(prefix)) {
      continue;
    }

    const params = matchPath(pattern, pathname.slice(prefix.length));

    if (params) {
      return { handle, params };
    }
  }

  return null;
}

function createStubServer(port = 9001) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const route = req.method === 'GET' ? matchRoute(url.pathname) : null;

    if (!route) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not Found');
      return;
    }

    const body = route.handle({ params: route.params, query: Object.fromEntries(url.searchParams) });
    const json = body === undefined ? '' : JSON.stringify(body);

    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }).end(json);
  });

  return {
    start: () =>
      new Promise((resolve, reject) => {
        server.listen(port, () => {
          console.log(`[e2e] Stub server listening on port ${port}`);
          resolve();
        });
        server.once('error', reject);
      }),

    stop: () =>
      new Promise(resolve => {
        if (!server.listening) {
          resolve();
          return;
        }

        server.close(() => resolve());
      }),
  };
}

module.exports = { createStubServer };
