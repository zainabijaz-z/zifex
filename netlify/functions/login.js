const wrap = require('../lib/wrap');
exports.handler = wrap(require('../lib/login'));
