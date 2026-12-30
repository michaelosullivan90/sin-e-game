// Talks to Supabase over plain HTTP. Players get a nameless account the first time they save something.
const Backend = (() => {
  if (!CONFIG.url || !CONFIG.key) return null;
  const KEY = 'sine-session', base = CONFIG.url.replace(/\/$/, '');
  let ses = null, waiting = null;
  try { ses = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  const keep = s => { ses = s; try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch (e) {} };
  const auth = async (path, body) => {
    const r = await fetch(base + '/auth/v1/' + path, { method: 'POST', headers: { apikey: CONFIG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) throw { status: r.status, message: j.msg || j.error_description || 'Sign-in failed' };
    keep({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + j.expires_in * 1000, id: j.user.id });
  };
  const token = async () => {
    if (!ses) return null;
    if (ses.exp - Date.now() > 60000) return ses.at;
    // Another tab may have renewed it already, and each renewal token works once.
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.exp > ses.exp) { ses = s; return s.at; } } catch (e) {}
    waiting ??= auth('token?grant_type=refresh_token', { refresh_token: ses.rt })
      .catch(e => { if (e.status == 400 || e.status == 401 || e.status == 403) keep(null); else throw e; }).finally(() => waiting = null);
    await waiting;
    return ses?.at || null;
  };
  const call = async (path, opt = {}) => {
    const t = await token(), headers = { apikey: CONFIG.key, 'Content-Type': 'application/json', ...opt.headers };
    if (t) headers.Authorization = 'Bearer ' + t;
    const r = await fetch(base + path, { ...opt, headers });
    if (!r.ok) throw { status: r.status, message: (await r.json().catch(() => ({}))).message || 'Request failed' };
    const s = await r.text();
    return s ? JSON.parse(s) : null;
  };
  const rpc = (f, a = {}) => call('/rest/v1/rpc/' + f, { method: 'POST', body: JSON.stringify(a) });
  return {
    id: () => ses?.id || null,
    get: async (col, id) => (await call(`/rest/v1/docs?col=eq.${col}&id=eq.${encodeURIComponent(id)}&select=data`))[0]?.data || null,
    list: async col => { const o = {}; for (let from = 0; ; from += 1000) { const l = await call(`/rest/v1/docs?col=eq.${col}&select=id,data&order=id&limit=1000&offset=${from}`); l.forEach(d => o[d.id] = d.data); if (l.length < 1000) return o; } },
    set: (col, id, data) => call('/rest/v1/docs?on_conflict=col,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ col, id, data }) }),
    feed: p_score => rpc('feed', { p_score }),
    drawn: () => rpc('drawn'),
    league: p_code => rpc('league', { p_code }),
    isOwner: async () => !!ses && await rpc('is_owner'),
    join: async () => { if (!await token()) await auth('signup', { data: {} }); return ses.id; },
    login: (email, password) => auth('token?grant_type=password', { email, password }),
    logout: () => keep(null),
    ask: async prompt => (await call('/functions/v1/ask', { method: 'POST', body: JSON.stringify({ prompt }) })).json,
  };
})();
