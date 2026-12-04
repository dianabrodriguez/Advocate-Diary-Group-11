/* =====================================================================
   Advocate Diary — resources, feedback and admin           (Person 3)
   UML: Filing online → Display links → Redirect to respective page,
        Download model forms → Display forms → Download,
        Reference → Quick references / Books, Feedback → Add feedback,
        Admin: display links / forms / references (class diagram 11.6).
   Problem statement: judicial exam information.
   Interview: FR-03, FR-04, BR-04, BR-06.
   ===================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, fmtDate, todayISO, uid, toast, modal, confirmDialog,
          showErrors, field, download, autosave, restoreDraft, clearDraft, lawyerName } = App;

  function chips(values, attr) {
    return `<div class="chips" role="group" aria-label="Filter">
      ${values.map((v, i) => `<button class="chip ${i ? '' : 'on'}" data-${attr}="${esc(v)}" aria-pressed="${!i}">${esc(v)}</button>`).join('')}
    </div>`;
  }
  function wireChips(root, attr, onPick) {
    $$(`[data-${attr}]`, root).forEach(b => b.addEventListener('click', () => {
      $$(`[data-${attr}]`, root).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
      onPick(b.dataset[attr]);
    }));
  }

  /* ---------------- File online (links to real portals; nothing is submitted) ---------------- */
  App.route('filing', {
    title: 'File online',
    auth: 'lawyer',
    render(view) {
      const links = Store.get('links');
      view.innerHTML = `
        <div class="page-head"><div><h1>File online</h1>
          <p class="muted">Go straight to the official federal and Florida e-filing and court-records portals. <span class="tag">United States</span></p></div></div>
        <p class="notice"><span class="tag tag-sim">Link only</span> These are links to official government websites. Advocate Diary does not connect to them or submit anything for you.</p>
        ${links.length ? `<div class="link-grid">${links.map(l => `
          <article class="card link-card">
            <h3>${esc(l.name)}</h3>
            <p>${esc(l.description)}</p>
            <p class="muted small url">${esc(l.url)}</p>
            <button class="btn btn-sm" data-go="${esc(l.id)}">Open portal ↗</button>
          </article>`).join('')}</div>`
          : `<div class="empty">No filing links have been added yet. An administrator can add them.</div>`}`;
      $$('[data-go]', view).forEach(b => b.addEventListener('click', async () => {
        const l = links.find(x => x.id === b.dataset.go);
        const ok = await confirmDialog({
          title: `Open ${l.name}?`,
          body: `This opens ${l.url} in a new tab. You are leaving Advocate Diary, and nothing from your workspace is sent.`,
          confirmText: 'Open in new tab'
        });
        if (!ok) return;
        const w = window.open(l.url, '_blank', 'noopener');
        if (!w) toast('Your browser blocked the new tab. Allow pop-ups for this site and try again.', 'error');
      }));
    }
  });

  /* ---------------- Model forms (display + download) ---------------- */
  App.route('forms', {
    title: 'Model forms',
    auth: 'lawyer',
    render(view) {
      const forms = Store.get('forms');
      const cats = ['All', ...new Set(forms.map(f => f.category))];
      view.innerHTML = `
        <div class="page-head"><div><h1>Model forms</h1>
          <p class="muted">Common U.S. formats to start from. Preview a form, then download it as a text file. <span class="tag">United States</span></p></div></div>
        <p class="notice"><span class="tag tag-sim">Demo templates</span> These are sample formats for the class demo. Always check your court's rules and local requirements.</p>
        <div class="toolbar">
          <input type="search" id="form-q" placeholder="Search forms" aria-label="Search forms">
          ${chips(cats, 'cat')}
        </div>
        <div id="form-list" class="form-grid"></div>`;
      let cat = 'All';
      const draw = () => {
        const q = $('#form-q').value.trim().toLowerCase();
        const list = forms.filter(f => (cat === 'All' || f.category === cat) &&
          (!q || (f.name + ' ' + f.description).toLowerCase().includes(q)));
        $('#form-list').innerHTML = list.length ? list.map(f => `
          <article class="card">
            <p class="meta"><span class="tag">${esc(f.category)}</span></p>
            <h3>${esc(f.name)}</h3>
            <p>${esc(f.description)}</p>
            <div class="actions">
              <button class="btn btn-sm btn-ghost" data-preview="${esc(f.id)}">Preview</button>
              <button class="btn btn-sm" data-dl="${esc(f.id)}">Download</button>
            </div>
          </article>`).join('')
          : `<div class="empty">No forms match your search.</div>`;
        $$('[data-preview]', view).forEach(b => b.addEventListener('click', async () => {
          const f = forms.find(x => x.id === b.dataset.preview);
          const dl = await modal({ title: f.name, html: `<pre class="share-box form-preview">${esc(f.body)}</pre>`, confirmText: 'Download', cancelText: 'Close' });
          if (dl) dlForm(f);
        }));
        $$('[data-dl]', view).forEach(b => b.addEventListener('click', () => dlForm(forms.find(x => x.id === b.dataset.dl))));
      };
      const dlForm = f => {
        download(`${f.name.replace(/[^\w]+/g, '_')}.txt`, f.body);
        toast(`${f.name} downloaded.`);
      };
      $('#form-q').addEventListener('input', draw);
      wireChips(view, 'cat', v => { cat = v; draw(); });
      draw();
    }
  });

  /* ---------------- Quick references (FR-03 searchable directory) ---------------- */
  App.route('references', {
    title: 'Quick references',
    auth: 'lawyer',
    render(view, params) {
      const refs = Store.get('references');
      const cats = ['All', ...new Set(refs.map(r => r.category))];
      view.innerHTML = `
        <div class="page-head"><div><h1>Quick references</h1>
          <p class="muted">Landmark U.S. court decisions to refer to quickly. Search by name, topic or year. <span class="tag">United States</span></p></div>
          <div class="actions"><a class="btn btn-ghost" href="#/books">E-books →</a></div></div>
        <div class="toolbar">
          <input type="search" id="ref-q" placeholder="e.g. arrest, negligence, 1966" aria-label="Search references">
          ${chips(cats, 'cat')}
        </div>
        <p class="muted small" id="ref-count" aria-live="polite"></p>
        <div id="ref-list" class="ref-list"></div>
        <p class="muted small">Summaries are short study notes for the class demo. Read the full opinion before relying on it.</p>`;
      let cat = 'All';
      const draw = () => {
        const q = $('#ref-q').value.trim().toLowerCase();
        const list = refs.filter(r => (cat === 'All' || r.category === cat) &&
          (!q || [r.title, r.tags, r.summary, r.year, r.category].join(' ').toLowerCase().includes(q)))
          .sort((a, b) => b.year - a.year);
        $('#ref-count').textContent = `${list.length} reference${list.length === 1 ? '' : 's'}`;
        $('#ref-list').innerHTML = list.length ? list.map(r => `
          <details class="card ref" id="ref-${esc(r.id)}" ${params[0] === r.id ? 'open' : ''}>
            <summary><span class="ref-title">${esc(r.title)}</span><span class="muted">${r.year} · ${esc(r.category)}</span></summary>
            <p>${esc(r.summary)}</p>
            <p class="muted small">${esc(r.court)} · Topics: ${esc(r.tags)}</p>
          </details>`).join('')
          : `<div class="empty"><h2>No references found</h2><p>Try another word or choose “All”.</p></div>`;
      };
      $('#ref-q').addEventListener('input', draw);
      wireChips(view, 'cat', v => { cat = v; draw(); });
      draw();
      if (params[0]) {
        const el = document.getElementById('ref-' + params[0]);
        if (el) setTimeout(() => el.scrollIntoView({ block: 'center' }), 50);
      }
    }
  });

  /* ---------------- E-books ---------------- */
  App.route('books', {
    title: 'E-books',
    auth: 'lawyer',
    render(view) {
      const books = Store.get('books');
      view.innerHTML = `
        <div class="page-head"><div><h1>E-books</h1>
          <p class="muted">The main U.S. constitutional texts, federal rules and codes, with a summary, their key parts, and a link to the full text. <span class="tag">United States</span> <span class="tag tag-sim">Study notes</span></p></div>
          <div class="actions"><a class="btn btn-ghost" href="#/references">← Quick references</a></div></div>
        ${books.length ? `<div class="book-grid">${books.map(b => `
          <article class="card book">
            <div class="spine" aria-hidden="true">${esc(b.title.charAt(0))}</div>
            <div>
              <p class="meta"><span class="tag">${esc(b.category)}</span> ${b.year}</p>
              <h3>${esc(b.title)}</h3>
              <p>${esc(b.summary)}</p>
              ${Array.isArray(b.parts) && b.parts.length ? `<details class="key-parts"><summary>Key parts (${b.parts.length})</summary>
                <ul>${b.parts.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
              ${b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Read the full official text ↗</a>` : ''}
            </div>
          </article>`).join('')}</div>`
          : `<div class="empty">No e-books have been added yet.</div>`}`;
    }
  });

  /* ---------------- Judicial exams (problem statement) ---------------- */
  App.route('exams', {
    title: 'Bar & judicial exams',
    auth: 'lawyer',
    render(view) {
      const exams = Store.get('exams');
      view.innerHTML = `
        <div class="page-head"><div><h1>Bar &amp; judicial exams</h1>
          <p class="muted">Bar exams for lawyers, and how judges are chosen. <span class="tag">United States</span></p></div></div>
        <p class="notice"><span class="tag tag-sim">General information</span> Dates and eligibility rules change. Always check the official bar examiners' website.</p>
        ${exams.map(x => `
          <article class="card exam">
            <h2>${esc(x.name)}</h2>
            <dl class="detail-grid">
              <div><dt>Conducted by</dt><dd>${esc(x.conductedBy)}</dd></div>
              <div><dt>Eligibility</dt><dd>${esc(x.eligibility)}</dd></div>
            </dl>
            <p>${esc(x.about)}</p>
            ${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Official website ↗</a>` : ''}
          </article>`).join('') || '<div class="empty">No exam information yet.</div>'}`;
    }
  });

  /* ---------------- Feedback (UML: Feedback → Add feedback) ---------------- */
  App.route('feedback', {
    title: 'Feedback',
    auth: 'lawyer',
    render(view, _p, user) {
      const mine = () => Store.get('feedback').filter(f => f.userId === user.id).sort((a, b) => b.date.localeCompare(a.date));
      view.innerHTML = `
        <div class="page-head"><div><h1>Feedback</h1><p class="muted">Tell us what works and what doesn't. An administrator reads every message.</p></div></div>
        <div class="grid-2">
          <form class="card" id="fb-form" novalidate>
            <div class="form-alert" role="alert" hidden></div>
            ${field({ name: 'category', label: 'Topic', type: 'select', required: true, options: ['Suggestion', 'Problem / bug', 'Content', 'Other'] })}
            <fieldset class="field">
              <legend>Rating <span class="req" aria-hidden="true">*</span></legend>
              <div class="rating">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="rating" value="${n}"><span>${n}★</span></label>`).join('')}</div>
              <small class="field-error" data-for="rating"></small>
            </fieldset>
            ${field({ name: 'message', label: 'Message', type: 'textarea', required: true, attrs: 'maxlength="1000"', hint: '10 to 1000 characters' })}
            <p class="muted small" id="fb-count">0 / 1000</p>
            <div class="form-foot"><span class="autosave-status muted small"></span><button class="btn" type="submit">Send feedback</button></div>
          </form>
          <section class="card">
            <h2>Your feedback</h2>
            <div id="fb-mine"></div>
          </section>
        </div>`;
      const form = $('#fb-form');
      const count = () => { $('#fb-count').textContent = `${form.elements.message.value.length} / 1000`; };
      restoreDraft(form, 'feedback');
      autosave(form, 'feedback');
      form.elements.message.addEventListener('input', count);
      count();
      const drawMine = () => {
        const list = mine();
        $('#fb-mine').innerHTML = list.length ? `<ul class="log-list">${list.map(f => `
          <li><p class="meta">${fmtDate(f.date)} · ${esc(f.category)} · ${'★'.repeat(f.rating)} <span class="status status-${f.status === 'New' ? 'open' : 'disposed'}">${esc(f.status)}</span></p>
          <p>${esc(f.message)}</p></li>`).join('')}</ul>`
          : `<div class="empty small-empty">You haven't sent any feedback yet.</div>`;
      };
      drawMine();
      form.addEventListener('submit', e => {
        e.preventDefault();
        const el = form.elements;
        const errors = {};
        if (!el.category.value) errors.category = 'Choose a topic.';
        if (!el.rating.value) errors.rating = 'Choose a rating from 1 to 5.';
        const msg = el.message.value.trim();
        if (msg.length < 10) errors.message = 'Write at least 10 characters.';
        if (!showErrors(form, errors)) return;
        const all = Store.get('feedback');
        all.push({ id: uid('FB'), userId: user.id, name: user.name, rating: +el.rating.value, category: el.category.value, message: msg, date: todayISO(), status: 'New' });
        Store.set('feedback', all);
        clearDraft('feedback');
        form.reset();
        count();
        toast('Thank you. Your feedback was sent to the administrator.');
        drawMine();
      });
    }
  });

  /* ======================================================================
     ADMIN PANEL — Admin actor from the use case and class diagrams.
     A generic editor keeps news, forms, links, references, books and exams up to date.
     ====================================================================== */
  const SCHEMAS = {
    news: {
      label: 'News & blogs', singular: 'post', primary: 'title', secondary: n => `${n.kind} · ${fmtDate(n.date)}`,
      fields: [
        { name: 'kind', label: 'Type', type: 'select', options: ['News', 'Blog'], required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'title', label: 'Title', required: true, min: 5, full: true },
        { name: 'author', label: 'Author', required: true, min: 2 },
        { name: 'summary', label: 'Summary', type: 'textarea', required: true, min: 10, full: true },
        { name: 'body', label: 'Full text', type: 'textarea', full: true }
      ]
    },
    forms: {
      label: 'Model forms', singular: 'form', primary: 'name', secondary: f => f.category,
      fields: [
        { name: 'name', label: 'Form name', required: true, min: 3 },
        { name: 'category', label: 'Category', type: 'select', options: ['General', 'Civil', 'Criminal', 'Family'], required: true },
        { name: 'description', label: 'Short description', required: true, min: 5, full: true },
        { name: 'body', label: 'Template text', type: 'textarea', required: true, min: 20, full: true }
      ]
    },
    links: {
      label: 'Filing links', singular: 'link', primary: 'name', secondary: l => l.url,
      fields: [
        { name: 'name', label: 'Portal name', required: true, min: 3 },
        { name: 'url', label: 'Web address', type: 'url', required: true, hint: 'Must start with https://' },
        { name: 'description', label: 'Description', type: 'textarea', required: true, min: 5, full: true }
      ]
    },
    references: {
      label: 'Quick references', singular: 'reference', primary: 'title', secondary: r => `${r.year} · ${r.category}`,
      fields: [
        { name: 'title', label: 'Case name', required: true, min: 5, full: true },
        { name: 'year', label: 'Year', type: 'number', required: true, attrs: 'min="1700" step="1"' },
        { name: 'category', label: 'Category', type: 'select', options: ['Constitutional', 'Criminal', 'Civil', 'Family'], required: true },
        { name: 'court', label: 'Court', required: true, min: 3 },
        { name: 'tags', label: 'Topics (comma separated)' },
        { name: 'summary', label: 'Summary', type: 'textarea', required: true, min: 10, full: true }
      ]
    },
    books: {
      label: 'E-books', singular: 'e-book', primary: 'title', secondary: b => `${b.year} · ${b.category}`,
      fields: [
        { name: 'title', label: 'Title', required: true, min: 3, full: true },
        { name: 'year', label: 'Year', type: 'number', required: true, attrs: 'min="1700" step="1"' },
        { name: 'category', label: 'Category', type: 'select', options: ['Constitutional', 'Criminal', 'Civil', 'Family'], required: true },
        { name: 'url', label: 'Link to official text', type: 'url', hint: 'Optional. Must start with https://' },
        { name: 'summary', label: 'Summary', type: 'textarea', required: true, min: 10, full: true },
        { name: 'parts', label: 'Key parts (one per line)', type: 'textarea', full: true, list: true }
      ]
    },
    exams: {
      label: 'Judicial exams', singular: 'exam', primary: 'name', secondary: x => x.conductedBy,
      fields: [
        { name: 'name', label: 'Exam name', required: true, min: 3, full: true },
        { name: 'conductedBy', label: 'Conducted by', required: true, min: 3 },
        { name: 'url', label: 'Official website', type: 'url', hint: 'Optional. Must start with https://' },
        { name: 'about', label: 'About', type: 'textarea', required: true, min: 10, full: true },
        { name: 'eligibility', label: 'Eligibility', type: 'textarea', required: true, min: 5, full: true }
      ]
    }
  };

  const TABS = [['overview', 'Overview'], ['cases', 'All cases'], ['lawyers', 'Lawyers'], ['feedback', 'Feedback inbox'],
    ...Object.entries(SCHEMAS).map(([k, s]) => [k, s.label])];

  App.route('admin', {
    title: p => (TABS.find(t => t[0] === (p[0] || 'overview')) || ['', 'Admin'])[1],
    auth: 'admin',
    render(view, params, user) {
      const tab = TABS.some(t => t[0] === params[0]) ? params[0] : 'overview';
      view.innerHTML = `
        <div class="page-head"><div><p class="eyebrow">Administrator</p><h1>Admin panel</h1>
          <p class="muted">Manage shared content, view all cases and read feedback.</p></div></div>
        <nav class="tabs admin-tabs" aria-label="Admin sections">
          ${TABS.map(([k, label]) => `<a class="tab ${k === tab ? 'on' : ''}" href="#/admin/${k}" ${k === tab ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('')}
        </nav>
        <div id="admin-body"></div>`;
      const body = $('#admin-body');
      if (tab === 'overview') return adminOverview(body);
      if (tab === 'cases') return adminCases(body);
      if (tab === 'lawyers') return adminLawyers(body);
      if (tab === 'feedback') return adminFeedback(body);
      return crudEditor(body, tab, user);
    }
  });

  function adminOverview(body) {
    const users = Store.get('users').filter(u => u.role === 'lawyer');
    const cases = Store.get('cases');
    const fb = Store.get('feedback');
    const counts = [
      ['lawyers', users.length, 'Registered lawyers'],
      ['cases', cases.filter(c => c.status === 'Open').length, 'Open cases'],
      ['feedback', fb.filter(f => f.status === 'New').length, 'New feedback'],
      ['news', Store.get('news').length, 'News & blog posts'],
      ['forms', Store.get('forms').length, 'Model forms'],
      ['references', Store.get('references').length, 'Quick references']
    ];
    body.innerHTML = `<div class="stats">${counts.map(([k, n, l]) =>
      `<a class="stat card" href="#/admin/${k}"><span class="stat-num">${n}</span><span>${l}</span></a>`).join('')}</div>
      <section class="card prose">
        <h2>Admin tasks</h2>
        <ul>
          <li><a href="#/calendar">Calendar</a>: add court notices to any case (UML: Update calendar).</li>
          <li><a href="#/logbook">Log book</a>: add updates to any case (UML: Update logs).</li>
          <li>Use the tabs above to keep filing links, model forms, references, e-books, exams and news up to date.</li>
        </ul>
      </section>`;
  }

  function adminCases(body) {
    const cases = Store.get('cases').sort((a, b) => (a.nextHearing || '9999').localeCompare(b.nextHearing || '9999'));
    body.innerHTML = cases.length ? `<table class="table card">
      <thead><tr><th>Case</th><th>Attorney</th><th>Type</th><th>Status</th><th>Next hearing</th></tr></thead>
      <tbody>${cases.map(c => `<tr>
        <td data-label="Case"><a href="#/case/${encodeURIComponent(c.caseId)}">${esc(c.caseNum)}</a><br><small>${esc(c.title)}</small></td>
        <td data-label="Attorney">${esc(lawyerName(c.lawyerId))}</td>
        <td data-label="Type">${esc(c.caseType)} · ${esc(c.subType)}</td>
        <td data-label="Status">${esc(c.status)}</td>
        <td data-label="Next hearing">${fmtDate(c.nextHearing)}</td></tr>`).join('')}</tbody></table>`
      : `<div class="empty">No cases in the system yet.</div>`;
  }

  function adminLawyers(body) {
    const users = Store.get('users').filter(u => u.role === 'lawyer');
    const cases = Store.get('cases');
    body.innerHTML = `<p class="notice"><span class="tag tag-sim">Simulated</span> "Verified" means the bar number passed the format check at registration.</p>
      <table class="table card">
      <thead><tr><th>Name</th><th>Email</th><th>Country</th><th>Bar no.</th><th>Status</th><th>Cases</th><th>Joined</th></tr></thead>
      <tbody>${users.map(u => `<tr>
        <td data-label="Name">${esc(u.name)}</td><td data-label="Email">${esc(u.email)}</td>
        <td data-label="Country">${esc(u.country || '—')}</td>
        <td data-label="Licence no.">${esc(u.enrollment)}</td>
        <td data-label="Status">${u.verified ? '<span class="status status-open">Verified</span>' : '<span class="status status-closed">Pending</span>'}</td>
        <td data-label="Cases">${cases.filter(c => c.lawyerId === u.id).length}</td>
        <td data-label="Joined">${fmtDate(u.createdAt)}</td></tr>`).join('')}</tbody></table>`;
  }

  function adminFeedback(body) {
    let filter = 'All';
    const draw = () => {
      const list = Store.get('feedback').filter(f => filter === 'All' || f.status === filter).sort((a, b) => b.date.localeCompare(a.date));
      body.innerHTML = `<div class="toolbar">${chips(['All', 'New', 'Reviewed'], 'st')}</div>
        ${list.length ? `<ul class="log-list card">${list.map(f => `
          <li>
            <p class="meta">${fmtDate(f.date)} · ${esc(f.name)} · ${esc(f.category)} · ${'★'.repeat(f.rating)}${'☆'.repeat(5 - f.rating)}
              <span class="status status-${f.status === 'New' ? 'open' : 'disposed'}">${esc(f.status)}</span></p>
            <p>${esc(f.message)}</p>
            <div class="row-actions">
              ${f.status === 'New' ? `<button class="link-btn" data-rev="${esc(f.id)}">Mark reviewed</button>` : ''}
              <button class="link-btn danger" data-del="${esc(f.id)}">Delete</button>
            </div>
          </li>`).join('')}</ul>`
          : `<div class="empty small-empty">No feedback in this view.</div>`}`;
      $$('[data-st]', body).forEach(b => {
        const on = b.dataset.st === filter;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
        b.addEventListener('click', () => { filter = b.dataset.st; draw(); });
      });
      $$('[data-rev]', body).forEach(b => b.addEventListener('click', () => {
        const all = Store.get('feedback');
        all.find(f => f.id === b.dataset.rev).status = 'Reviewed';
        Store.set('feedback', all);
        toast('Marked as reviewed.');
        draw();
      }));
      $$('[data-del]', body).forEach(b => b.addEventListener('click', async () => {
        if (!await confirmDialog({ title: 'Delete this feedback?', confirmText: 'Delete', danger: true })) return;
        Store.set('feedback', Store.get('feedback').filter(f => f.id !== b.dataset.del));
        toast('Feedback deleted.');
        draw();
      }));
    };
    draw();
  }

  /** Generic add / edit / delete editor for admin-managed content. */
  function crudEditor(body, key, user) {
    const schema = SCHEMAS[key];
    let editing = null;
    const draw = () => {
      const items = Store.get(key);
      const item = editing ? items.find(i => i.id === editing) : null;
      body.innerHTML = `
        <div class="grid-2 admin-grid">
          <section class="card">
            <h2>${esc(schema.label)} <span class="muted">(${items.length})</span></h2>
            ${items.length ? `<ul class="admin-list">${items.map(i => `
              <li class="${i.id === editing ? 'editing' : ''}">
                <span><strong>${esc(i[schema.primary])}</strong><small class="muted">${esc(schema.secondary(i))}</small></span>
                <span class="row-actions">
                  <button class="link-btn" data-edit="${esc(i.id)}">Edit</button>
                  <button class="link-btn danger" data-del="${esc(i.id)}">Delete</button>
                </span>
              </li>`).join('')}</ul>` : `<div class="empty small-empty">Nothing here yet. Add the first ${schema.singular}.</div>`}
          </section>
          <form class="card" id="crud-form" novalidate>
            <h2>${item ? `Edit ${schema.singular}` : `Add ${schema.singular}`}</h2>
            <div class="form-alert" role="alert" hidden></div>
            <div class="grid-2">
              ${schema.fields.map(f => field({ ...f, value: item ? (f.list && Array.isArray(item[f.name]) ? item[f.name].join('\n') : item[f.name]) : (f.type === 'date' ? todayISO() : (f.name === 'author' ? user.name : '')) })).join('')}
            </div>
            <div class="form-foot"><span></span><div class="actions">
              ${item ? '<button type="button" class="btn btn-ghost" id="crud-cancel">Cancel</button>' : ''}
              <button class="btn" type="submit">${item ? 'Save changes' : 'Add ' + schema.singular}</button>
            </div></div>
          </form>
        </div>`;
      const form = $('#crud-form');
      $$('[data-edit]', body).forEach(b => b.addEventListener('click', () => { editing = b.dataset.edit; draw(); $('#crud-form').scrollIntoView({ behavior: 'smooth' }); }));
      $$('[data-del]', body).forEach(b => b.addEventListener('click', async () => {
        const it = items.find(i => i.id === b.dataset.del);
        if (!await confirmDialog({ title: `Delete “${it[schema.primary]}”?`, body: 'Lawyers will no longer see it.', confirmText: 'Delete', danger: true })) return;
        Store.set(key, Store.get(key).filter(i => i.id !== it.id));
        if (editing === it.id) editing = null;
        toast(`${schema.singular[0].toUpperCase() + schema.singular.slice(1)} deleted.`);
        draw();
      }));
      const cancel = $('#crud-cancel');
      if (cancel) cancel.addEventListener('click', () => { editing = null; draw(); });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const errors = {};
        const data = {};
        schema.fields.forEach(f => {
          const val = (form.elements[f.name].value || '').trim();
          data[f.name] = f.list ? val.split('\n').map(x => x.trim()).filter(Boolean)
            : f.type === 'number' ? (val === '' ? '' : Number(val)) : val;
          if (f.required && !val) errors[f.name] = `${f.label} is required.`;
          else if (f.min && val && val.length < f.min) errors[f.name] = `${f.label} needs at least ${f.min} characters.`;
          else if (f.type === 'url' && val && !/^https:\/\/[^\s.]+\.[^\s]+$/i.test(val)) errors[f.name] = 'Enter a full web address starting with https://';
          else if (f.type === 'number' && val && (!Number.isInteger(Number(val)) || Number(val) > new Date().getFullYear() || Number(val) < 1700)) errors[f.name] = `Enter a year between 1700 and ${new Date().getFullYear()}.`;
        });
        if (!showErrors(form, errors)) return;
        const all = Store.get(key);
        if (editing) {
          const i = all.findIndex(x => x.id === editing);
          all[i] = { ...all[i], ...data };
        } else {
          all.push({ id: uid(key.slice(0, 2).toUpperCase()), ...data });
        }
        if (!Store.set(key, all)) { toast('Could not save. Browser storage may be full.', 'error'); return; }
        toast(editing ? 'Changes saved.' : `${schema.singular[0].toUpperCase() + schema.singular.slice(1)} added. Lawyers can see it now.`);
        editing = null;
        draw();
      });
    };
    draw();
  }
})();
