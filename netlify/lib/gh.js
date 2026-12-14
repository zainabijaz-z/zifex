// Server-side proxy to GitHub. The GitHub token lives only in Vercel env vars, never in the browser.
const L = require('./lib');
const OK_GET = /^\/contents\/data\/content\.json$/;
const OK_PUT = /^\/contents\/(data\/content\.json|assets\/uploads\/[a-z0-9_.-]{1,80}\.(webp|png))$/;
module.exports = async (req, res) => {
  try {
    if (!L.hasSession(req)) return L.send(res, 401, { error: 'Session expired. Please sign in again.' });
    if (!L.sameSite(req)) return L.send(res, 400, { error: 'Bad request.' });
    const p = String(req.query.p || '').split('?')[0];
    const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO } = process.env, branch = process.env.GITHUB_BRANCH || 'main';
    if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) return L.send(res, 500, { error: 'GitHub settings missing in Vercel environment variables.' });
    const base = 'https://api.github.com/repos/' + encodeURIComponent(GITHUB_OWNER) + '/' + encodeURIComponent(GITHUB_REPO) + p;
    let url = base, init = { headers: { Authorization: 'Bearer ' + GITHUB_TOKEN, Accept: 'application/vnd.github+json', 'User-Agent': 'zifex-admin' } };
    if (req.method === 'GET' && OK_GET.test(p)) {
      url += '?ref=' + encodeURIComponent(branch);
    } else if (req.method === 'PUT' && OK_PUT.test(p)) {
      const b = req.body || {};
      if (typeof b.content !== 'string' || b.content.length > 4e6) return L.send(res, 400, { error: 'Invalid content.' });
      init.method = 'PUT';
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify({ message: String(b.message || 'Admin update').slice(0, 100), content: b.content, branch, sha: b.sha });
    } else return L.send(res, 403, { error: 'Not allowed.' });
    const r = await fetch(url, init), t = await r.text();
    res.statusCode = r.status; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(t);
  } catch (e) { L.send(res, 500, { error: 'Server error.' }); }
};
