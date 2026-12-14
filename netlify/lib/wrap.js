// Adapts a (req,res) handler to the Netlify Functions event format
module.exports = (h) => async (event) => {
  let body = event.body;
  if (body && event.isBase64Encoded) body = Buffer.from(body, 'base64').toString();
  try { body = body ? JSON.parse(body) : {}; } catch (e) { body = {}; }
  const req = { method: event.httpMethod, headers: event.headers || {}, body, query: event.queryStringParameters || {}, socket: {} };
  const out = { statusCode: 200, headers: {}, body: '' };
  const res = {
    get statusCode() { return out.statusCode; }, set statusCode(v) { out.statusCode = v; },
    setHeader(k, v) { out.headers[k] = v; }, end(b) { out.body = b || ''; }
  };
  await h(req, res);
  return out;
};
