// Browser script, ported from the old public/lb-auth.js. Behaviour unchanged.
export {};
// Member sign-in with Supabase Auth (email + password). The session lives in this browser only.
(function () {
  type Stored = { access_token: string; refresh_token?: string | null; expires_at: number; email?: string };
  var KEY = 'lb_sess', cfgP: Promise<AuthConfig> | undefined;
  function cfg(): Promise<AuthConfig> { return cfgP || (cfgP = fetch('/api/config').then(function (r) { return r.json(); }).catch(function () { return {}; })); }
  function load(): Stored | null { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(j: Session | null | undefined): boolean { if (j && j.access_token) localStorage.setItem(KEY, JSON.stringify({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000 - 60000, email: j.user && j.user.email })); return !!(j && j.access_token); }
  function call(c: AuthConfig, path: string, body: object): Promise<ApiResult<Session & { msg?: string; error_description?: string }>> { return fetch(c.supabaseUrl + '/auth/v1/' + path, { method: 'POST', headers: { apikey: String(c.anonKey), 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j: Session & { msg?: string; error_description?: string }) { return { ok: r.ok, status: r.status, j: j }; }); }); }
  var A: LBAuthApi = window.LBAuth = {
    cfg: cfg,
    email: function () { var s = load(); return s ? s.email : undefined; },
    token: function () {
      var st = load(); if (!st) return Promise.resolve(''); const s = st;
      if (Date.now() < s.expires_at) return Promise.resolve(s.access_token);
      return cfg().then(function (c) { return call(c, 'token?grant_type=refresh_token', { refresh_token: s.refresh_token }); }).then(function (x) { if (x.ok && save(x.j)) return x.j.access_token as string; localStorage.removeItem(KEY); return ''; });
    },
    signIn: function (email: string, pw: string) { return cfg().then(function (c) { if (!c.supabaseUrl) return { error: 'Sign-in is not available yet.' }; return call(c, 'token?grant_type=password', { email: email, password: pw }).then(function (x) {
      if (save(x.j)) return {};
      // Say what actually went wrong. An unconfirmed email is not a wrong password: send the link again.
      var j = (x.j || {}) as { error_code?: string; msg?: string; error_description?: string }, why = String(j.error_code || j.msg || j.error_description || '').toLowerCase();
      if (why.indexOf('not_confirmed') >= 0 || why.indexOf('not confirmed') >= 0) {
        return call(c, 'resend', { type: 'signup', email: email }).then(function () { return { error: 'Your email is not confirmed yet. We have sent the confirmation link again: open it, then sign in.' }; });
      }
      if (x.status === 429) return { error: 'Too many tries. Wait a minute and try again.' };
      return { error: 'Wrong email or password.' };
    }); }); },
    signUp: function (email: string, pw: string) { return cfg().then(function (c) { if (!c.supabaseUrl) return { error: 'Sign-up is not available yet.' }; return call(c, 'signup?redirect_to=' + encodeURIComponent(location.origin + '/account.html'), { email: email, password: pw }).then(function (x) { if (!x.ok) return { error: (x.j && (x.j.msg || x.j.error_description)) || 'Could not create the account.' }; if (save(x.j)) return {}; return { confirm: true }; }); }); },
    reset: function (email: string) { return cfg().then(function (c) { return c.supabaseUrl ? call(c, 'recover?redirect_to=' + encodeURIComponent(location.origin + '/account.html'), { email: email }) : null; }); },
    // Opens an invite or password-reset link: the email link brings a one-time token in the address. Returns {type} or {error} or null.
    fromLink: function () {
      var q = new URLSearchParams((location.hash || '').replace(/^#/, ''));
      if (q.get('error_description')) { history.replaceState(null, '', location.pathname); return Promise.resolve({ error: 'This link has expired or was already used. Use "Forgot password?" to get a new one.' }); }
      if (!q.get('access_token')) return Promise.resolve(null);
      var type = q.get('type') || 'recovery', j: Session = { access_token: q.get('access_token') as string, refresh_token: q.get('refresh_token'), expires_in: +(q.get('expires_in') as string) || 3600 };
      history.replaceState(null, '', location.pathname);
      return cfg().then(function (c) { return fetch(c.supabaseUrl + '/auth/v1/user', { headers: { apikey: String(c.anonKey), authorization: 'Bearer ' + j.access_token } }); }).then(function (r) { return r.json(); }).then(function (u: { email?: string }) { j.user = u; save(j); return { type: type, email: u && u.email }; }).catch(function () { return { error: 'Could not open that link.' }; });
    },
    setPassword: function (pw: string) {
      return A.token().then(function (t) { return cfg().then(function (c) { return fetch(c.supabaseUrl + '/auth/v1/user', { method: 'PUT', headers: { apikey: String(c.anonKey), authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: JSON.stringify({ password: pw }) }); }); })
        .then(function (r) { return r.json().then(function (j: { msg?: string; error_description?: string }) { return r.ok ? {} : { error: (j && (j.msg || j.error_description)) || 'Could not save the password.' }; }); });
    },
    // Two-step login helpers (used by mfa.js): save a new session and call Supabase Auth with the current token.
    setSession: function (j: Session) { return save(j); },
    gotrue: function <T = Json>(path: string, method?: string, body?: object): Promise<ApiResult<T>> {
      return A.token().then(function (t) { return cfg().then(function (c) {
        var o: RequestInit = { method: method || 'GET', headers: { apikey: String(c.anonKey), authorization: 'Bearer ' + t, 'content-type': 'application/json' } };
        if (body) o.body = JSON.stringify(body);
        return fetch(c.supabaseUrl + '/auth/v1/' + path, o).then(function (r) { return r.text().then(function (x) { var j = {} as T; try { j = x ? JSON.parse(x) : {}; } catch (e) {} return { ok: r.ok, status: r.status, j: j }; }); }).catch(function () { return { ok: false, status: 0, j: {} as T }; });
      }); });
    },
    signOut: function () { localStorage.removeItem(KEY); },
    api: function <T = Json>(path: string, body?: object): Promise<ApiResult<T>> {
      return A.token().then(function (t) {
        var headers: Record<string, string> = { authorization: 'Bearer ' + t }, o: RequestInit = { headers: headers };
        if (body) { o.method = 'POST'; headers['content-type'] = 'application/json'; o.body = JSON.stringify(body); }
        return fetch(path, o).then(function (r) { return r.json().then(function (j: T) { return { status: r.status, ok: r.ok, j: j }; }); })
          // No connection (or an unreadable reply): answer like any failed call, so screens can show a message instead of waiting forever.
          .catch(function () { return { status: 0, ok: false, j: { error: 'offline' } as unknown as T }; });
      });
    }
  };
})();
