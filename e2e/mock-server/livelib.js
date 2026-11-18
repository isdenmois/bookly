const router = require('express').Router();
const mocks = require('../stubs/livelib.json');

router.get('/search/books', (req, res) => {
  const q = req.query.q;
  const data = mocks.search.filter(w => w.name.toLowerCase().includes(String(q).toLowerCase()));

  res.send({ data, count: data.length });
});

exports.livelibRouter = router;
