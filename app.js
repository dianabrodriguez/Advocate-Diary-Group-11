/* =====================================================================
   Advocate Diary — app shell                               (Person 1)
   Router, shared helpers, simulated registration/login/logout,
   auto-logout, dashboard, public home + news, privacy & settings.
   UML: Register, Login, Logout, View blogs and news updates,
        View case details and logs (dashboard summary).
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- Small helpers shared by every module ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /** Escape text before putting it into HTML (prevents broken pages / script injection). */
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }
  const todayISO = () => Store.iso(new Date());
  function fmtDate(isoDate) {
    if (!isoDate) return '—';
    const d = new Date(isoDate + 'T00:00:00');
    if (isNaN(d)) return isoDate;
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function daysUntil(isoDate) {
    const a = new Date(todayISO() + 'T00:00:00');
    const b = new Date(isoDate + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }
  function relDay(isoDate) {
    const n = daysUntil(isoDate);
    if (n === 0) return 'Today';
    if (n === 1) return 'Tomorrow';
    if (n === -1) return 'Yesterday';
    return n > 0 ? `In ${n} days` : `${-n} days ago`;
  }
  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();
  }
  function fmtSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }

  /** Password hashing so registered passwords are never stored as plain text (still a simulation). */
  async function hash(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 0; // fallback for very old browsers
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
    return 'x' + h;
  }

  /* ---------------- Feedback UI: toasts, dialogs, form errors ---------------- */
  function toast(message, type = 'success') {
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.textContent = message;
    $('#toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 3800);
    setTimeout(() => el.remove(), 4300);
  }

  /** Accessible modal. Resolves true (confirm) or false (cancel / Esc). */
  function modal({ title, body = '', html = '', confirmText = 'OK', cancelText = 'Cancel', danger = false, hideCancel = false }) {
    return new Promise(resolve => {
      const prevFocus = document.activeElement;
      const root = $('#modal-root');
      root.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <h2 id="modal-title">${esc(title)}</h2>
            ${body ? `<p>${esc(body)}</p>` : ''}${html}
            <div class="modal-actions">
              ${hideCancel ? '' : `<button type="button" class="btn btn-ghost" data-act="no">${esc(cancelText)}</button>`}
              <button type="button" class="btn ${danger ? 'btn-danger' : ''}" data-act="yes">${esc(confirmText)}</button>
            </div>
          </div>
        </div>`;
      const close = result => {
        root.innerHTML = '';
        document.removeEventListener('keydown', onKey);
        if (prevFocus && prevFocus.focus) prevFocus.focus();
        resolve(result);
      };
      const onKey = e => { if (e.key === 'Escape') close(false); };
      document.addEventListener('keydown', onKey);
      root.querySelector('[data-act="yes"]').addEventListener('click', () => close(true));
      const no = root.querySelector('[data-act="no"]');
      if (no) no.addEventListener('click', () => close(false));
      root.querySelector('.modal-backdrop').addEventListener('click', e => {
        if (e.target.classList.contains('modal-backdrop')) close(false);
      });
      root.querySelector('[data-act="yes"]').focus();
    });
  }
  const confirmDialog = opts => modal({ confirmText: 'Confirm', ...opts });

  /** Show validation messages. errors = { fieldName: 'message' } */
  function showErrors(form, errors) {
    clearErrors(form);
    const names = Object.keys(errors);
    names.forEach(name => {
      const input = form.elements[name];
      const target = input && (input.length && !input.tagName ? input[0] : input);
      if (target) target.setAttribute('aria-invalid', 'true');
      const slot = form.querySelector(`.field-error[data-for="${name}"]`);
      if (slot) slot.textContent = errors[name];
    });
    const alert = form.querySelector('.form-alert');
    if (alert && names.length) {
      alert.hidden = false;
      alert.textContent = names.length === 1
        ? 'Please fix the highlighted field.'
        : `Please fix the ${names.length} highlighted fields.`;
    }
    if (names.length) {
      const first = form.elements[names[0]];
      const el = first && (first.length && !first.tagName ? first[0] : first);
      if (el && el.focus) el.focus();
    }
    return names.length === 0;
  }
  function clearErrors(form) {
    $$('[aria-invalid]', form).forEach(el => el.removeAttribute('aria-invalid'));
    $$('.field-error', form).forEach(el => { el.textContent = ''; });
    const alert = form.querySelector('.form-alert');
    if (alert) { alert.hidden = true; alert.textContent = ''; }
  }

  /** Build one labelled form field. */
  function field({ name, label, type = 'text', value = '', required = false, options = [], hint = '', attrs = '', full = false }) {
    const id = `f-${name}`;
    const req = required ? ' <span class="req" aria-hidden="true">*</span>' : '';
    let control;
    if (type === 'select') {
      control = `<select id="${id}" name="${name}" ${required ? 'required' : ''} ${attrs}>
        <option value="">Select…</option>
        ${options.map(o => `<option ${String(o) === String(value) ? 'selected' : ''}>${esc(o)}</option>`).join('')}
      </select>`;
    } else if (type === 'textarea') {
      control = `<textarea id="${id}" name="${name}" rows="4" ${required ? 'required' : ''} ${attrs}>${esc(value)}</textarea>`;
    } else {
      control = `<input id="${id}" name="${name}" type="${type}" value="${esc(value)}" ${required ? 'required' : ''} ${attrs}>`;
    }
    return `<div class="field ${full ? 'full' : ''}">
      <label for="${id}">${esc(label)}${req}</label>
      ${control}
      ${hint ? `<small class="hint">${esc(hint)}</small>` : ''}
      <small class="field-error" data-for="${name}"></small>
    </div>`;
  }

  /* ---------------- Auto-save drafts (interview BR-05) ---------------- */
  const DRAFT = 'advdiary.draft.';
  function autosave(form, key) {
    const status = form.querySelector('.autosave-status');
    const save = () => {
      const data = {};
      $$('input, select, textarea', form).forEach(el => {
        if (!el.name || el.type === 'file' || el.type === 'password') return;
        if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; return; }
        if (el.type === 'checkbox') { data[el.name] = el.checked; return; }
        data[el.name] = el.value;
      });
      try {
        localStorage.setItem(DRAFT + key, JSON.stringify(data));
        if (status) status.textContent = `Draft auto-saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      } catch (e) { if (status) status.textContent = 'Auto-save unavailable in this browser'; }
    };
    let t;
    form.addEventListener('input', () => { clearTimeout(t); t = setTimeout(save, 400); });
    form.addEventListener('change', save);
  }
  function restoreDraft(form, key) {
    let data;
    try { data = JSON.parse(localStorage.getItem(DRAFT + key)); } catch (e) { data = null; }
    if (!data) return false;
    Object.entries(data).forEach(([name, value]) => {
      const el = form.elements[name];
      if (!el) return;
      if (el.length && !el.tagName) { // radio group
        [...el].forEach(r => { r.checked = r.value === value; });
      } else if (el.type === 'checkbox') {
        el.checked = !!value;
      } else {
        el.value = value;
      }
    });
    return true;
  }
  function clearDraft(key) { try { localStorage.removeItem(DRAFT + key); } catch (e) { /* ignore */ } }

  /* ---------------- Session + simulated authentication ---------------- */
  const SESSION = 'advdiary.session';
  const IDLE_KEY = 'advdiary.idleMinutes';
  let failedLogins = 0;
  let lockedUntil = 0;

  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION)); } catch (e) { return null; }
  }
  function currentUser() {
    const s = getSession();
    if (!s) return null;
    return Store.get('users').find(u => u.id === s.userId) || null;
  }
  function idleMinutes() {
    const v = parseInt(localStorage.getItem(IDLE_KEY), 10);
    return [1, 5, 10, 30].includes(v) ? v : 10;
  }

  async function login(email, password) {
    if (Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      return { ok: false, msg: `Too many failed attempts. Try again in ${secs} seconds.` };
    }
    const user = Store.get('users').find(u => u.email.toLowerCase() === email.trim().toLowerCase());
    const pwHash = await hash(password);
    if (!user || user.passwordHash !== pwHash) {
      failedLogins++;
      if (failedLogins >= 5) { lockedUntil = Date.now() + 30000; failedLogins = 0; }
      return { ok: false, msg: 'Email or password is incorrect.' };
    }
    failedLogins = 0;
    sessionStorage.setItem(SESSION, JSON.stringify({ userId: user.id, role: user.role, since: Date.now() }));
    startIdleWatch();
    return { ok: true, user };
  }

  function logout(reason) {
    sessionStorage.removeItem(SESSION);
    stopIdleWatch();
    warningOpen = false;
    $('#modal-root').innerHTML = '';
    $('#global-search').value = '';
    $('#search-results').hidden = true;
    if (reason === 'idle') {
      toast(`You were signed out after ${idleMinutes()} minute(s) of inactivity. Your drafts were auto-saved.`, 'info');
    } else {
      toast('You have been signed out.', 'info');
    }
    go('login');
  }

  /* Auto-logout after inactivity (interview SR-04). Warns 30 seconds before. */
  let idleTimer = null, warnTimer = null, lastPing = 0, warningOpen = false;
  function resetIdle() {
    if (!getSession() || warningOpen) return;
    const now = Date.now();
    if (now - lastPing < 1000) return; // throttle
    lastPing = now;
    clearTimeout(idleTimer); clearTimeout(warnTimer);
    const ms = idleMinutes() * 60000;
    warnTimer = setTimeout(showIdleWarning, Math.max(ms - 30000, 1000));
    idleTimer = setTimeout(() => logout('idle'), ms);
  }
  async function showIdleWarning() {
    warningOpen = true;
    const stay = await modal({
      title: 'Still there?',
      body: 'For privacy, you will be signed out in 30 seconds because of inactivity.',
      confirmText: 'Stay signed in', cancelText: 'Sign out now'
    });
    warningOpen = false;
    if (!getSession()) return; // already timed out
    if (stay) { lastPing = 0; resetIdle(); } else { logout(); }
  }
  function startIdleWatch() {
    ['click', 'keydown', 'mousemove', 'touchstart', 'scroll'].forEach(ev =>
      window.addEventListener(ev, resetIdle, { passive: true }));
    lastPing = 0;
    resetIdle();
  }
  function stopIdleWatch() {
    clearTimeout(idleTimer); clearTimeout(warnTimer);
    ['click', 'keydown', 'mousemove', 'touchstart', 'scroll'].forEach(ev =>
      window.removeEventListener(ev, resetIdle));
  }

  /* ---------------- Data helpers used by several modules ---------------- */
  function casesFor(user) {
    const all = Store.get('cases');
    if (!user) return [];
    return user.role === 'admin' ? all : all.filter(c => c.lawyerId === user.id);
  }
  function caseIdsFor(user) { return new Set(casesFor(user).map(c => c.caseId)); }
  function lawyerName(id) {
    const u = Store.get('users').find(x => x.id === id);
    return u ? u.name : 'Unknown';
  }

  /* ---------------- Router ---------------- */
  const routes = {};
  function route(name, def) { routes[name] = def; }
  function go(path) {
    const target = '#/' + path;
    if (location.hash === target) render(); else location.hash = target;
  }

  const NAV = {
    lawyer: [
      ['Workspace', [
        ['dashboard', 'Overview', '◎'],
        ['cases', 'My cases', '▤', () => casesFor(currentUser()).filter(c => c.status === 'Open').length],
        ['logbook', 'Log book', '✎'],
        ['calendar', 'Calendar', '▦']
      ]],
      ['Resources', [
        ['filing', 'File online', '↗'],
        ['forms', 'Model forms', '⎙'],
        ['references', 'Quick references', '§'],
        ['books', 'E-books', '❐'],
        ['exams', 'Bar & judicial exams', '✦'],
        ['news', 'News & blogs', '✉']
      ]],
      ['Account', [
        ['feedback', 'Feedback', '☺'],
        ['privacy', 'Privacy & settings', '⚙']
      ]]
    ],
    admin: [
      ['Administration', [
        ['admin', 'Admin panel', '◎'],
        ['calendar', 'Calendar (all cases)', '▦'],
        ['logbook', 'Log book (all cases)', '✎']
      ]],
      ['Public', [
        ['news', 'News & blogs', '✉'],
        ['privacy', 'Privacy & settings', '⚙']
      ]]
    ]
  };

  function buildNav(user, active) {
    const groups = NAV[user.role] || NAV.lawyer;
    $('#side-nav').innerHTML = groups.map(([heading, items]) => `
      <div class="nav-group">
        <p class="nav-heading">${esc(heading)}</p>
        ${items.map(([r, label, icon, count]) => `
          <a href="#/${r}" class="nav-link ${r === active ? 'active' : ''}" ${r === active ? 'aria-current="page"' : ''}>
            <span class="nav-icon" aria-hidden="true">${icon}</span>${esc(label)}
            ${count ? `<span class="count">${count()}</span>` : ''}
          </a>`).join('')}
      </div>`).join('');
    const initials = user.name.replace(/^Adv\.\s*/, '').split(' ').map(w => w[0]).slice(0, 2).join('');
    $('#user-badge').innerHTML = `<span class="avatar" aria-hidden="true">${esc(initials)}</span>
      <span class="user-text"><strong>${esc(user.name)}</strong><small>${user.role === 'admin' ? 'Administrator' : 'Advocate · ' + esc(user.country ? user.country + ' · ' : '') + esc(user.enrollment)}</small></span>`;
  }

  async function render() {
    const raw = location.hash.replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
    const name = parts[0] || '';
    const params = parts.slice(1);
    const user = currentUser();

    if (!name) return go(user ? (user.role === 'admin' ? 'admin' : 'dashboard') : 'home');
    const r = routes[name] || routes.notfound;

    if (r.auth && !user) {
      sessionStorage.setItem('advdiary.after', raw);
      toast('Please sign in to continue.', 'info');
      return go('login');
    }
    if (r.auth === 'admin' && user.role !== 'admin') {
      toast('That page is only for administrators.', 'error');
      return go('dashboard');
    }
    if (r.auth === 'lawyer' && user.role !== 'lawyer') return go('admin');
    if (r.guestOnly && user) return go(user.role === 'admin' ? 'admin' : 'dashboard');

    document.body.classList.toggle('logged-in', !!user);
    document.body.classList.toggle('logged-out', !user);
    if (user) buildNav(user, name);
    $$('.public-nav a[data-route]').forEach(a => a.classList.toggle('active', a.dataset.route === name));

    const title = typeof r.title === 'function' ? r.title(params) : r.title;
    $('#crumb').innerHTML = `<span>${user && user.role === 'admin' ? 'Admin' : 'Workspace'}</span> / <strong>${esc(title)}</strong>`;
    document.title = `${title} · Advocate Diary`;

    const view = $('#view');
    view.innerHTML = '';
    view.className = r.wide ? 'wide' : '';
    try {
      await r.render(view, params, user);
    } catch (err) {
      console.error(err);
      view.innerHTML = `<div class="empty"><h2>Something went wrong</h2><p>This page could not be displayed. Try going back to the overview.</p><a class="btn" href="#/">Go to overview</a></div>`;
    }
    closeSidebar();
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }

  /* ---------------- Mobile sidebar ---------------- */
  function openSidebar() {
    document.body.classList.add('nav-open');
    $('#scrim').hidden = false;
    $('#menu-btn').setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    document.body.classList.remove('nav-open');
    $('#scrim').hidden = true;
    $('#menu-btn').setAttribute('aria-expanded', 'false');
  }

  /* ---------------- Global search (prototype's search bar, made functional) ---------------- */
  function setupSearch() {
    const input = $('#global-search');
    const box = $('#search-results');
    let t;
    const run = () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { box.hidden = true; return; }
      const user = currentUser();
      const cases = casesFor(user).filter(c =>
        [c.caseNum, c.title, c.client, c.court, c.subType].join(' ').toLowerCase().includes(q)).slice(0, 5);
      const refs = Store.get('references').filter(r =>
        [r.title, r.tags, r.category].join(' ').toLowerCase().includes(q)).slice(0, 4);
      const forms = Store.get('forms').filter(f =>
        [f.name, f.category, f.description].join(' ').toLowerCase().includes(q)).slice(0, 3);
      const section = (label, items) => items.length
        ? `<p class="sr-heading">${label}</p>${items.join('')}` : '';
      const html =
        section('Cases', cases.map(c => `<a href="#/case/${encodeURIComponent(c.caseId)}"><strong>${esc(c.caseNum)}</strong> ${esc(c.title)}</a>`)) +
        section('Quick references', refs.map(r => `<a href="#/references/${encodeURIComponent(r.id)}">${esc(r.title)} <small>(${r.year})</small></a>`)) +
        section('Model forms', forms.map(f => `<a href="#/forms">${esc(f.name)}</a>`));
      box.innerHTML = html || `<p class="sr-empty">No results for “${esc(input.value.trim())}”.</p>`;
      box.hidden = false;
    };
    input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 150); });
    input.addEventListener('focus', run);
    input.addEventListener('keydown', e => { if (e.key === 'Escape') { box.hidden = true; input.blur(); } });
    box.addEventListener('click', e => { if (e.target.closest('a')) { box.hidden = true; input.value = ''; } });
    document.addEventListener('click', e => { if (!e.target.closest('.search')) box.hidden = true; });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && document.body.classList.contains('logged-in')) {
        e.preventDefault(); input.focus();
      }
    });
  }

  /* ======================================================================
     PAGES owned by Person 1
     ====================================================================== */

  /* ---- Public home: prototype landing page retained (hero + sign-in panel side by side) ---- */
  route('home', {
    title: 'Home',
    render(view, _p, user) {
      const latest = Store.get('news').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
      view.innerHTML = `
        <section class="hero">
          <div class="hero-copy">
            <p class="eyebrow">A considered space for your practice</p>
            <h1>Your cases, in good order.</h1>
            <p class="lead">Case files, hearing notes and legal references kept together in one private workspace.</p>
            <blockquote class="pull">“Clear records make room for clearer thinking.”</blockquote>
            <p class="tagline">A workspace for advocates, anywhere</p>
            <div class="demo-box">
              <p class="eyebrow">Try the demo</p>
              <dl class="demo-creds">
                <dt>Lawyer</dt><dd>${esc(DEMO_ACCOUNTS.lawyer.email)} · <code>${esc(DEMO_ACCOUNTS.lawyer.password)}</code></dd>
                <dt>Admin</dt><dd>${esc(DEMO_ACCOUNTS.admin.email)} · <code>${esc(DEMO_ACCOUNTS.admin.password)}</code></dd>
              </dl>
              <p class="small muted">Fake sample accounts. Everything is saved only in this browser.</p>
            </div>
          </div>
          <div class="hero-side">
            ${user ? `<div class="card auth-card">
                <p class="eyebrow">Advocate workspace</p>
                <h2 class="auth-title">Welcome back, ${esc(user.name)}</h2>
                <p class="muted">You are signed in.</p>
                <a class="btn btn-block" href="#/">Open my workspace →</a>
              </div>` : loginPanelHTML('h2')}
          </div>
        </section>

        <section>
          <h2 class="section-title">What you can do</h2>
          <div class="feature-grid">
            ${[
              ['▤', 'Keep a case diary', 'Add civil and criminal cases, upload documents and keep a dated log book.', 'cases'],
              ['▦', 'Never miss a hearing', 'Hearing dates and reminders appear on your calendar automatically.', 'calendar'],
              ['↗', 'File online', 'Go straight to the official e-filing portals.', 'filing'],
              ['⎙', 'Model forms', 'Download common templates such as a vakalatnama or affidavit.', 'forms'],
              ['§', 'Quick references & e-books', 'Search landmark U.S. cases and read the key parts of the Constitution and federal rules.', 'references'],
              ['✦', 'Bar & judicial exams', 'Find information on the NextGen UBE, MPRE and the Florida Bar exam.', 'exams']
            ].map(([i, t, d, r]) => `<a class="feature card" href="#/${r}"><span class="feature-icon" aria-hidden="true">${i}</span><h3>${t}</h3><p>${d}</p></a>`).join('')}
          </div>
        </section>

        <section>
          <div class="section-head"><h2 class="section-title">Latest news &amp; blogs</h2><a href="#/news">See all →</a></div>
          <div class="news-grid">${latest.map(newsCard).join('')}</div>
        </section>`;
      const form = $('.login-form', view);
      if (form) wireLogin(form);
    }
  });

  function newsCard(n) {
    return `<article class="card news-card">
      <p class="meta"><span class="tag ${n.kind === 'Blog' ? 'tag-gold' : ''}">${esc(n.kind)}</span> ${fmtDate(n.date)}</p>
      <h3><a href="#/news/${encodeURIComponent(n.id)}">${esc(n.title)}</a></h3>
      <p>${esc(n.summary)}</p>
    </article>`;
  }

  /* ---- News & blogs: public, no login needed (UML use case + state diagram) ---- */
  route('news', {
    title: p => (p[0] ? 'News article' : 'News & blogs'),
    render(view, params) {
      const all = Store.get('news').sort((a, b) => b.date.localeCompare(a.date));
      if (params[0]) {
        const n = all.find(x => x.id === params[0]);
        if (!n) {
          view.innerHTML = `<div class="empty"><h2>Article not found</h2><p>It may have been removed by an administrator.</p><a class="btn" href="#/news">Back to news</a></div>`;
          return;
        }
        view.innerHTML = `<article class="article card">
          <a href="#/news" class="back">← All news &amp; blogs</a>
          <p class="meta"><span class="tag ${n.kind === 'Blog' ? 'tag-gold' : ''}">${esc(n.kind)}</span> ${fmtDate(n.date)} · ${esc(n.author)}</p>
          <h1>${esc(n.title)}</h1>
          <p class="lead">${esc(n.summary)}</p>
          <p>${esc(n.body)}</p>
        </article>`;
        return;
      }
      view.innerHTML = `
        <div class="page-head">
          <div><h1>News &amp; blogs</h1><p class="muted">Updates for advocates. Open to everyone, no sign-in needed. <span class="tag tag-sim">Sample content</span></p></div>
        </div>
        <div class="toolbar">
          <div class="chips" role="group" aria-label="Filter by type">
            ${['All', 'News', 'Blog'].map((k, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-kind="${k}" aria-pressed="${i === 0}">${k}</button>`).join('')}
          </div>
        </div>
        <div class="news-grid" id="news-list"></div>`;
      const list = $('#news-list');
      const draw = kind => {
        const items = all.filter(n => kind === 'All' || n.kind === kind);
        list.innerHTML = items.length ? items.map(newsCard).join('') : `<div class="empty">No posts yet.</div>`;
      };
      $$('.chip', view).forEach(b => b.addEventListener('click', () => {
        $$('.chip', view).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
        draw(b.dataset.kind);
      }));
      draw('All');
    }
  });

  /* ---- Login (UML: Login → success / unsuccessful) ----
     The same sign-in panel appears on the home page (as in the prototype) and on #/login. */
  function loginPanelHTML(headingTag = 'h1') {
    return `
      <form class="card auth-card login-form" novalidate>
        <div class="auth-top"><p class="eyebrow">Advocate workspace</p><span class="auth-mark" aria-hidden="true">✳</span></div>
        <${headingTag} class="auth-title">Welcome back</${headingTag}>
        <p class="muted">Sign in to your case workspace.</p>
        <div class="form-alert" role="alert" hidden></div>
        ${field({ name: 'email', label: 'Email', type: 'email', required: true, attrs: 'autocomplete="username"' })}
        ${field({ name: 'password', label: 'Password', type: 'password', required: true, attrs: 'autocomplete="current-password"' })}
        <button class="btn btn-block" type="submit">Sign in →</button>
        <div class="demo-fill">
          <span class="muted">Demo accounts:</span>
          <button type="button" class="btn btn-sm btn-ghost" data-demo="lawyer">Fill lawyer</button>
          <button type="button" class="btn btn-sm btn-ghost" data-demo="admin">Fill admin</button>
        </div>
        <p class="small">New here? <a href="#/register">Register as an advocate</a></p>
        <p class="notice small"><strong>Your workspace.</strong> Case records and notes are saved in this browser.
          <span class="tag tag-sim">Simulated sign-in</span> It only checks accounts saved here and is not a secure login.
          <a href="#/privacy">Privacy &amp; data information</a></p>
      </form>`;
  }

  function wireLogin(form) {
    $$('[data-demo]', form).forEach(b => b.addEventListener('click', () => {
      const acct = DEMO_ACCOUNTS[b.dataset.demo];
      form.elements.email.value = acct.email;
      form.elements.password.value = acct.password;
      clearErrors(form);
    }));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const el = form.elements;
      const errors = {};
      const email = el.email.value.trim();
      if (!email) errors.email = 'Enter your email.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';
      if (!el.password.value) errors.password = 'Enter your password.';
      if (!showErrors(form, errors)) return;
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      const res = await login(email, el.password.value);
      btn.disabled = false;
      if (!res.ok) {
        const alert = form.querySelector('.form-alert');
        alert.hidden = false;
        alert.textContent = res.msg;
        el.password.value = '';
        el.password.setAttribute('aria-invalid', 'true');
        el.password.focus();
        return;
      }
      toast(`Welcome, ${res.user.name}.`);
      const after = sessionStorage.getItem('advdiary.after');
      sessionStorage.removeItem('advdiary.after');
      go(after && !after.startsWith('login') && !after.startsWith('register') ? after
        : (res.user.role === 'admin' ? 'admin' : 'dashboard'));
    });
  }

  route('login', {
    title: 'Sign in',
    guestOnly: true,
    render(view) {
      view.innerHTML = `<div class="auth-wrap">${loginPanelHTML('h1')}</div>`;
      wireLogin($('.login-form', view));
    }
  });

  /* ---- Register + simulated lawyer verification (UML: Register → verify; BR-01, FR-06) ---- */
  // Worldwide: bar/licence numbers differ by country, so we accept 3–30 letters, numbers, spaces and / - .
  const ENROLL_RE = /^[A-Z0-9][A-Z0-9\/.\-\s]{1,28}[A-Z0-9]$/;
  // International phone: optional +, then 7–15 digits (spaces, dashes, dots and brackets allowed)
  const PHONE_RE = /^\+?[\d\s().-]{7,20}$/;
  const COUNTRIES = ['Australia', 'Bangladesh', 'Canada', 'Dominican Republic', 'India', 'Ireland', 'Kenya', 'Malaysia', 'Mexico', 'New Zealand', 'Nigeria', 'Pakistan', 'Philippines', 'Singapore', 'South Africa', 'Sri Lanka', 'United Arab Emirates', 'United Kingdom', 'United States', 'Other'];

  route('register', {
    title: 'Register',
    guestOnly: true,
    render(view) {
      view.innerHTML = `
        <div class="auth-wrap">
          <form class="card auth-card wide-card" id="reg-form" novalidate>
            <p class="eyebrow">Advocates only</p>
            <h1>Create your workspace</h1>
            <p class="muted">The platform is only for licensed lawyers and advocates, so we check your bar or licence number. Lawyers from any country can register.</p>
            <div class="form-alert" role="alert" hidden></div>
            <div class="grid-2">
              ${field({ name: 'name', label: 'Full name', required: true, attrs: 'autocomplete="name"' })}
              ${field({ name: 'email', label: 'Email', type: 'email', required: true, attrs: 'autocomplete="email"' })}
              ${field({ name: 'phone', label: 'Mobile number', type: 'tel', required: true, hint: 'Include your country code, e.g. +1 813 555 0142', attrs: 'autocomplete="tel"' })}
              ${field({ name: 'country', label: 'Country where you are licensed', type: 'select', required: true, options: COUNTRIES })}
              ${field({ name: 'enrollment', label: 'Bar / licence number', required: true, hint: 'As issued by your bar council or licensing body, e.g. D/1234/2015 or 123456' })}
              ${field({ name: 'address', label: 'Office address', required: true, full: true, attrs: 'autocomplete="street-address"' })}
              ${field({ name: 'password', label: 'Password', type: 'password', required: true, hint: 'At least 8 characters, with a letter and a number', attrs: 'autocomplete="new-password"' })}
              ${field({ name: 'confirm', label: 'Confirm password', type: 'password', required: true, attrs: 'autocomplete="new-password"' })}
            </div>
            <div class="field check">
              <label><input type="checkbox" name="declare"> I confirm I am a lawyer or advocate licensed to practise in the country I selected.</label>
              <small class="field-error" data-for="declare"></small>
            </div>
            <div class="field check">
              <label><input type="checkbox" name="privacy"> I have read the <a href="#/privacy" target="_blank" rel="noopener">privacy &amp; data information</a>.</label>
              <small class="field-error" data-for="privacy"></small>
            </div>
            <div id="verify-steps" class="verify-steps" hidden aria-live="polite"></div>
            <button class="btn btn-block" type="submit">Verify &amp; register</button>
            <p class="small">Already registered? <a href="#/login">Sign in</a></p>
            <p class="notice"><span class="tag tag-sim">Simulated</span> Verification only checks the format of the bar / licence number. No bar council or licensing database is contacted.</p>
          </form>
        </div>`;
      const form = $('#reg-form');
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const v = name => (form.elements[name].value || '').trim();
        const errors = {};
        const users = Store.get('users');
        if (v('name').length < 3) errors.name = 'Enter your full name.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) errors.email = 'Enter a valid email address.';
        else if (users.some(u => u.email.toLowerCase() === v('email').toLowerCase())) errors.email = 'An account with this email already exists. Try signing in.';
        const digits = v('phone').replace(/\D/g, '');
        if (!PHONE_RE.test(v('phone')) || digits.length < 7 || digits.length > 15) errors.phone = 'Enter a phone number with 7–15 digits, including your country code.';
        if (!v('country')) errors.country = 'Choose the country where you are licensed.';
        if (v('address').length < 5) errors.address = 'Enter your office address.';
        const enrol = v('enrollment').toUpperCase();
        if (!enrol) errors.enrollment = 'Enter your bar / licence number.';
        else if (!ENROLL_RE.test(enrol) || !/\d/.test(enrol)) errors.enrollment = 'Use 3–30 letters and numbers (/, - and . allowed), including at least one number.';
        else if (users.some(u => (u.enrollment || '').toUpperCase() === enrol && (u.country || 'India') === v('country'))) errors.enrollment = 'This licence number is already registered for that country.';
        const pw = form.password.value;
        if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) errors.password = 'Use at least 8 characters with a letter and a number.';
        if (form.confirm.value !== pw) errors.confirm = 'Passwords do not match.';
        if (!form.declare.checked) errors.declare = 'Only enrolled advocates can register.';
        if (!form.privacy.checked) errors.privacy = 'Please confirm you have read the privacy information.';
        const steps = $('#verify-steps');
        if (!showErrors(form, errors)) {
          if (errors.enrollment) {
            steps.hidden = false;
            steps.innerHTML = `<p class="step fail">✕ Verification rejected: ${esc(errors.enrollment)}</p>`;
          }
          return;
        }
        // Simulated verification steps (activity diagram: Register → [verify] → Login)
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        steps.hidden = false;
        steps.innerHTML = '';
        for (const s of ['Checking licence number format…', 'Checking it is not already registered…', 'Verified (simulated)']) {
          steps.insertAdjacentHTML('beforeend', `<p class="step ok">✓ ${s}</p>`);
          await new Promise(r => setTimeout(r, 350));
        }
        const user = {
          id: uid('L'), role: 'lawyer', name: v('name').startsWith('Adv.') ? v('name') : 'Adv. ' + v('name'),
          address: v('address'), phone: v('phone'), email: v('email'), country: v('country'), enrollment: enrol,
          verified: true, passwordHash: await hash(pw), createdAt: todayISO()
        };
        users.push(user);
        if (!Store.set('users', users)) {
          btn.disabled = false;
          toast('Could not save your account. Your browser storage may be full or blocked.', 'error');
          return;
        }
        await login(user.email, pw);
        toast('Registration complete. Your licence number was verified (simulated).');
        go('dashboard');
      });
    }
  });

  /* ---- Dashboard / main portal (state diagram: "Main Portal") ---- */
  route('dashboard', {
    title: 'Overview',
    auth: 'lawyer',
    render(view, _p, user) {
      const cases = casesFor(user);
      const ids = new Set(cases.map(c => c.caseId));
      const open = cases.filter(c => c.status === 'Open');
      const today = todayISO();
      const horizon = Store.daysFromNow(14);
      const hearings = open.filter(c => c.nextHearing && c.nextHearing >= today && c.nextHearing <= horizon)
        .map(c => ({ date: c.nextHearing, kind: 'Hearing', text: `${c.caseNum} · ${c.title}`, caseId: c.caseId, time: '' }));
      const reminders = Store.get('reminders').filter(r => ids.has(r.caseId) && !r.done && r.date <= horizon)
        .map(r => ({ date: r.date, kind: r.date < today ? 'Overdue' : 'Reminder', text: r.text, caseId: r.caseId, time: r.time }));
      const events = Store.get('events').filter(e => ids.has(e.caseId) && e.date >= today && e.date <= horizon)
        .map(e => ({ date: e.date, kind: 'Court notice', text: e.title, caseId: e.caseId, time: '' }));
      const upcoming = [...hearings, ...reminders, ...events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      const logs = Store.get('logs').filter(l => ids.has(l.caseId)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
      const docs = Store.get('documents').filter(d => ids.has(d.caseId));
      const caseById = id => cases.find(c => c.caseId === id) || {};
      const hour = new Date().getHours();
      const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

      view.innerHTML = `
        <div class="page-head">
          <div><p class="eyebrow">${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>${greet}, ${esc(user.name.replace(/^Adv\.\s*/, '').split(' ')[0])}</h1></div>
          <div class="actions"><a class="btn" href="#/cases/new">+ Add case</a><a class="btn btn-ghost" href="#/logbook">Write log entry</a></div>
        </div>
        <div class="stats">
          <a class="stat card" href="#/cases"><span class="stat-num">${open.length}</span><span>Open cases</span></a>
          <a class="stat card" href="#/calendar"><span class="stat-num">${hearings.length}</span><span>Hearings in 14 days</span></a>
          <a class="stat card" href="#/calendar"><span class="stat-num">${reminders.length}</span><span>Pending reminders</span></a>
          <a class="stat card" href="#/cases"><span class="stat-num">${docs.length}</span><span>Documents</span></a>
        </div>
        <div class="grid-2 dash-grid">
          <section class="card">
            <div class="section-head"><h2>Coming up</h2><a href="#/calendar">Calendar →</a></div>
            ${upcoming.length ? `<ul class="agenda">${upcoming.map(u => `
              <li>
                <span class="agenda-date"><strong>${relDay(u.date)}</strong><small>${fmtDate(u.date)}${u.time ? ' · ' + esc(u.time) : ''}</small></span>
                <span class="agenda-body"><span class="tag ${u.kind === 'Hearing' ? '' : u.kind === 'Overdue' ? 'tag-danger' : 'tag-gold'}">${u.kind}</span>
                <a href="#/case/${encodeURIComponent(u.caseId)}">${esc(u.text)}</a>
                ${u.kind !== 'Hearing' ? `<small class="muted">${esc(caseById(u.caseId).caseNum || '')}</small>` : ''}</span>
              </li>`).join('')}</ul>`
              : `<div class="empty small-empty">Nothing scheduled in the next 14 days.</div>`}
          </section>
          <section class="card">
            <div class="section-head"><h2>Recent log entries</h2><a href="#/logbook">Log book →</a></div>
            ${logs.length ? `<ul class="log-list">${logs.map(l => `
              <li><p class="meta">${fmtDate(l.date)} · <a href="#/case/${encodeURIComponent(l.caseId)}">${esc(caseById(l.caseId).caseNum)}</a> · ${esc(l.author)}</p><p>${esc(l.entry)}</p></li>`).join('')}</ul>`
              : `<div class="empty small-empty">No log entries yet. <a href="#/logbook">Write the first one</a>.</div>`}
          </section>
        </div>
        <p class="muted small">You will be signed out automatically after ${idleMinutes()} minute(s) of inactivity. <a href="#/privacy">Change</a></p>`;
    }
  });

  /* ---- Privacy & settings (interview SR-03) ---- */
  route('privacy', {
    title: 'Privacy & settings',
    render(view, _p, user) {
      view.innerHTML = `
        <div class="page-head"><div><h1>Privacy &amp; data information</h1>
          <p class="muted">What this demonstration stores and what is simulated.</p></div></div>
        <div class="grid-2">
          <section class="card prose">
            <h2>Where your data is kept</h2>
            <p>Everything you enter (cases, log entries, reminders, documents, feedback and accounts) is saved in <strong>this browser's local storage</strong> on this device. Nothing is sent to a server.</p>
            <p>This means data is <strong>not shared</strong> between browsers, devices or users, and clearing your browser data deletes it.</p>
            <h2>What is simulated</h2>
            <ul>
              <li><strong>Sign-in</strong> checks accounts saved in this browser. Passwords are hashed, but this is not a secure login.</li>
              <li><strong>Lawyer verification</strong> checks only the bar / licence number's format. No bar council or licensing records are contacted.</li>
              <li><strong>Resources:</strong> quick references, e-books and exam information cover the United States. Filing links and model forms currently cover India. Administrators can add material for other countries.</li>
              <li><strong>Database:</strong> the design calls for a MySQL server. Browser storage stands in for it here.</li>
              <li><strong>Sharing a case</strong> copies a summary to your clipboard. Nothing is sent to anyone.</li>
              <li><strong>File online</strong> opens the official portals in a new tab. Nothing is submitted for you.</li>
              <li><strong>News, blogs, references and forms</strong> are sample content for the class demo.</li>
            </ul>
            <p>Please don't enter real client details or upload real case documents.</p>
          </section>
          <section class="card">
            <h2>Settings</h2>
            ${user ? `
            <form id="idle-form" class="stack">
              <div class="field">
                <label for="idle">Sign me out after inactivity</label>
                <select id="idle" name="idle">
                  ${[1, 5, 10, 30].map(m => `<option value="${m}" ${m === idleMinutes() ? 'selected' : ''}>${m} minute${m > 1 ? 's' : ''}${m === 1 ? ' (demo)' : ''}</option>`).join('')}
                </select>
                <small class="hint">Choose 1 minute to demonstrate auto-logout quickly.</small>
              </div>
              <button class="btn btn-sm" type="submit">Save setting</button>
            </form>
            <hr>` : ''}
            <h3>Your data</h3>
            <div class="stack">
              <button class="btn btn-ghost btn-sm" id="export-btn" type="button">Download all data (.json)</button>
              <button class="btn btn-danger btn-sm" id="reset-btn" type="button">Reset to sample data</button>
              <small class="hint">Reset erases everything saved by this site in this browser and reloads the sample data.</small>
            </div>
          </section>
        </div>`;
      const idleForm = $('#idle-form');
      if (idleForm) idleForm.addEventListener('submit', e => {
        e.preventDefault();
        localStorage.setItem(IDLE_KEY, idleForm.idle.value);
        lastPing = 0; resetIdle();
        toast(`Auto-logout set to ${idleForm.idle.value} minute(s).`);
      });
      $('#export-btn').addEventListener('click', () => {
        download('advocate-diary-data.json', JSON.stringify(Store.exportAll(), null, 2), 'application/json');
        toast('Data downloaded.');
      });
      $('#reset-btn').addEventListener('click', async () => {
        const ok = await confirmDialog({ title: 'Reset all data?', body: 'This erases every case, entry and account you added in this browser and restores the sample data. You will be signed out.', confirmText: 'Reset data', danger: true });
        if (!ok) return;
        await Store.reset(hash);
        sessionStorage.removeItem(SESSION);
        stopIdleWatch();
        toast('Sample data restored.');
        go('home');
      });
    }
  });

  route('notfound', {
    title: 'Not found',
    render(view) {
      view.innerHTML = `<div class="empty"><h1>Page not found</h1><p>That link doesn't match any page.</p><a class="btn" href="#/">Go home</a></div>`;
    }
  });

  /** Save a text file to the user's computer. */
  function download(filename, text, type = 'text/plain') {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------------- Start ---------------- */
  async function start() {
    await Store.init(hash);
    $('#menu-btn').addEventListener('click', () =>
      document.body.classList.contains('nav-open') ? closeSidebar() : openSidebar());
    $('#scrim').addEventListener('click', closeSidebar);
    $('#logout-btn').addEventListener('click', async () => {
      const ok = await confirmDialog({ title: 'Log out?', body: 'You can sign back in at any time. Your data stays in this browser.', confirmText: 'Log out' });
      if (ok) logout();
    });
    setupSearch();
    window.addEventListener('hashchange', render);
    if (getSession()) startIdleWatch();
    render();
  }

  window.App = {
    start, route, go, render, $, $$, esc, fmtDate, fmtSize, relDay, daysUntil, todayISO, uid,
    toast, modal, confirmDialog, showErrors, clearErrors, field, download,
    autosave, restoreDraft, clearDraft, currentUser, casesFor, caseIdsFor, lawyerName
  };
})();
