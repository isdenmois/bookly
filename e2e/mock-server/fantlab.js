const mocks = require('../stubs/fantlab.json');

/** GET routes, matched against the path after the /fantlab prefix. */
const routes = [
  ['/work/:workId/extended', ({ params }) => mocks.work[params.workId]],
  ['/work/:workId/similars', ({ params }) => mocks.similars[params.workId]],
  ['/work/:workId/responses', ({ params }) => mocks.responses[params.workId]],
  [
    '/search-works',
    ({ query }) => {
      const matches = mocks.search.filter(w => w.name.includes(query.q));

      return { matches, total: matches.length };
    },
  ],
];

exports.fantlabRoutes = routes;
