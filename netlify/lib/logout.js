const L = require('./lib');
module.exports = (req, res) => {
  res.setHeader('Set-Cookie', L.cookie('', 0));
  L.send(res, 200, { ok: true });
};
