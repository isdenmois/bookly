const mocks = require('../stubs/livelib.json');

/** GET routes, matched against the path after the /livelib prefix. */
const routes = [
  [
    '/search/books',
    ({ query }) => {
      const q = String(query.q).toLowerCase();
      const data = mocks.search.filter(w => w.name.toLowerCase().includes(q));

      return { data, count: data.length };
    },
  ],
];

exports.livelibRoutes = routes;
