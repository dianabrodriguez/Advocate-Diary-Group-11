/* =====================================================================
   Advocate Diary — cases, log book and calendar            (Person 2)
   UML: Add case → [Civil | Criminal] → Add details → Update in view page,
        Update details, Delete case, Set reminders, Upload documents,
        Update logs, Update calendar, View case details and logs.
   Interview: FR-01, FR-02, FR-05, FR-07, BR-03, BR-05, IR-03.
   ===================================================================== */
(function () {
  'use strict';
  const { $, $$, esc, fmtDate, fmtSize, relDay, todayISO, uid, toast, modal, confirmDialog,
          showErrors, clearErrors, field, autosave, restoreDraft, clearDraft, casesFor, lawyerName, go } = App;

  const SUBTYPES = {
    Civil: ['Property', 'Contract', 'Family', 'Consumer', 'Personal injury', 'Employment', 'Civil rights', 'Other civil'],
    Criminal: ['Pretrial release', 'Trial', 'Fraud', 'Plea negotiation', 'Appeal', 'Post-conviction', 'Other criminal']
  };
  const STATUSES = ['Open', 'Adjourned', 'Disposed', 'Closed'];
  const CASE_NUM_RE = /^[A-Za-z0-9()\/.:\-\s]{3,40}$/;
  const BLOCKED_EXT = ['exe', 'bat', 'cmd', 'sh', 'msi', 'com', 'scr', 'js', 'vbs'];
  const MAX_FILE = 5 * 1024 * 1024;      // reject above 5 MB
  const MAX_STORED = 1.5 * 1024 * 1024;  // keep file contents only up to 1.5 MB (browser storage is small)

  function findCase(user, id) {
    return casesFor(user).find(c => c.caseId === id);
  }
  function typeTag(c) {
    return `<span class="tag ${c.caseType === 'Criminal' ? 'tag-crim' : 'tag-civil'}">${esc(c.caseType)}</span>`;
  }
  function statusTag(s) {
    return `<span class="status status-${esc(s.toLowerCase())}">${esc(s)}</span>`;
  }

  /* ---------------- My cases: list, filter, search ---------------- */
  App.route('cases', {
    title: p => (p[0] === 'new' ? 'Add case' : p[0] === 'edit' ? 'Edit case' : 'My cases'),
    auth: 'lawyer',
    render(view, params, user) {
      if (params[0] === 'new') return caseForm(view, user, null);
      if (params[0] === 'edit') {
        const c = findCase(user, params[1]);
        if (!c) return notFound(view);
        return caseForm(view, user, c);
      }
      view.innerHTML = `
        <div class="page-head">
          <div><h1>My cases</h1><p class="muted">Every case you have added, with its next hearing.</p></div>
          <div class="actions"><a class="btn" href="#/cases/new">+ Add case</a></div>
        </div>
        <div class="toolbar">
          <input type="search" id="case-q" placeholder="Search by number, title, client or court" aria-label="Search cases">
          <div class="chips" role="group" aria-label="Filter by case type">
            ${['All', 'Civil', 'Criminal'].map((t, i) => `<button class="chip ${i ? '' : 'on'}" data-type="${t}" aria-pressed="${!i}">${t} <span class="chip-count">${casesFor(user).filter(c => t === 'All' || c.caseType === t).length}</span></button>`).join('')}
          </div>
          <select id="case-status" aria-label="Filter by status">
            <option value="">All statuses</option>${STATUSES.map(s => `<option>${s}</option>`).join('')}
          </select>
          <select id="case-sort" aria-label="Sort">
            <option value="hearing">Sort: next hearing</option>
            <option value="newest">Sort: newest filed</option>
            <option value="title">Sort: title A–Z</option>
          </select>
        </div>
        <p class="muted small" id="case-count" aria-live="polite"></p>
        <div id="case-list" class="case-list"></div>`;

      let type = 'All';
      const draw = () => {
        const q = $('#case-q').value.trim().toLowerCase();
        const status = $('#case-status').value;
        const sort = $('#case-sort').value;
        let list = casesFor(user).filter(c =>
          (type === 'All' || c.caseType === type) &&
          (!status || c.status === status) &&
          (!q || [c.caseNum, c.title, c.client, c.court, c.subType].join(' ').toLowerCase().includes(q)));
        list.sort((a, b) => {
          if (sort === 'newest') return b.caseDate.localeCompare(a.caseDate);
          if (sort === 'title') return a.title.localeCompare(b.title);
          return (a.nextHearing || '9999').localeCompare(b.nextHearing || '9999');
        });
        const total = casesFor(user).length;
        $('#case-count').textContent = `Showing ${list.length} of ${total} case${total === 1 ? '' : 's'}`;
        const box = $('#case-list');
        if (!total) {
          box.innerHTML = `<div class="empty"><h2>No cases yet</h2><p>Add your first case to start your diary.</p><a class="btn" href="#/cases/new">+ Add case</a></div>`;
          return;
        }
        if (!list.length) {
          box.innerHTML = `<div class="empty"><h2>No matching cases</h2><p>Try a different search or clear the filters.</p></div>`;
          return;
        }
        box.innerHTML = list.map(c => `
          <a class="case-row card" href="#/case/${encodeURIComponent(c.caseId)}">
            <div class="case-main">
              <p class="meta">${typeTag(c)} ${esc(c.subType)} · ${esc(c.caseNum)}</p>
              <h3>${esc(c.title)}</h3>
              <p class="muted">${esc(c.court)} · Client: ${esc(c.client || '—')}</p>
            </div>
            <div class="case-side">
              ${statusTag(c.status)}
              <p class="next">${c.nextHearing ? `<strong>${relDay(c.nextHearing)}</strong><small>Next hearing ${fmtDate(c.nextHearing)}</small>` : '<small>No hearing set</small>'}</p>
            </div>
          </a>`).join('');
      };
      $('#case-q').addEventListener('input', draw);
      $('#case-status').addEventListener('change', draw);
      $('#case-sort').addEventListener('change', draw);
      $$('.chip', view).forEach(b => b.addEventListener('click', () => {
        $$('.chip', view).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
        type = b.dataset.type; draw();
      }));
      draw();
    }
  });

  function notFound(view) {
    view.innerHTML = `<div class="empty"><h2>Case not found</h2><p>It may have been deleted, or it belongs to another account.</p><a class="btn" href="#/cases">Back to my cases</a></div>`;
  }

  /* ---------------- Add / edit case form (activity diagram 2) ---------------- */
  function caseForm(view, user, existing) {
    const draftKey = existing ? `case-edit-${existing.caseId}` : 'case-new';
    const c = existing || {};
    view.innerHTML = `
      <div class="page-head"><div>
        <a class="back" href="${existing ? '#/case/' + encodeURIComponent(c.caseId) : '#/cases'}">← Back</a>
        <h1>${existing ? 'Edit case' : 'Add a case'}</h1>
        <p class="muted">Fields marked * are required.</p></div></div>
      <form id="case-form" class="card form-card" novalidate>
        <div class="form-alert" role="alert" hidden></div>
        <fieldset class="field">
          <legend>1. Case type <span class="req" aria-hidden="true">*</span></legend>
          <div class="segmented">
            ${['Civil', 'Criminal'].map(t => `<label><input type="radio" name="caseType" value="${t}" ${c.caseType === t ? 'checked' : ''}><span>${t}</span></label>`).join('')}
          </div>
          <small class="field-error" data-for="caseType"></small>
        </fieldset>
        <h3 class="form-step">2. Case details</h3>
        <div class="grid-2">
          ${field({ name: 'subType', label: 'Category', type: 'select', required: true, options: SUBTYPES[c.caseType] || [], value: c.subType, hint: 'Choose the case type first' })}
          ${field({ name: 'caseNum', label: 'Case number', required: true, value: c.caseNum, hint: 'e.g. 8:26-cv-01234 or 26-CA-001245' })}
          ${field({ name: 'title', label: 'Case title', required: true, value: c.title, hint: 'e.g. Harris v. Bayview Homes LLC' })}
          ${field({ name: 'client', label: 'Client name', required: true, value: c.client })}
          ${field({ name: 'court', label: 'Court', required: true, value: c.court, full: true })}
          ${field({ name: 'caseDate', label: 'Filing date', type: 'date', required: true, value: c.caseDate, attrs: `max="${todayISO()}"` })}
          ${field({ name: 'nextHearing', label: 'Next hearing', type: 'date', value: c.nextHearing, hint: 'Shows on your calendar' })}
          ${field({ name: 'status', label: 'Status', type: 'select', required: true, options: STATUSES, value: c.status || 'Open' })}
          ${field({ name: 'notes', label: 'Notes', type: 'textarea', value: c.notes, full: true, attrs: 'maxlength="1000"' })}
        </div>
        <div class="form-foot">
          <span class="autosave-status muted small" aria-live="polite"></span>
          <div class="actions">
            <a class="btn btn-ghost" href="${existing ? '#/case/' + encodeURIComponent(c.caseId) : '#/cases'}" id="cancel-case">Cancel</a>
            <button class="btn" type="submit">${existing ? 'Save changes' : 'Add case'}</button>
          </div>
        </div>
      </form>`;

    const form = $('#case-form');
    const fillSubtypes = (keep) => {
      const type = form.caseType.value;
      const sel = form.subType;
      const current = keep || sel.value;
      sel.innerHTML = `<option value="">${type ? 'Select…' : 'Choose the case type first'}</option>` +
        (SUBTYPES[type] || []).map(s => `<option ${s === current ? 'selected' : ''}>${esc(s)}</option>`).join('');
      sel.disabled = !type;
    };
    fillSubtypes(c.subType);
    if (restoreDraft(form, draftKey)) {
      const saved = form.subType.value;
      fillSubtypes(saved);
      try {
        const d = JSON.parse(localStorage.getItem('advdiary.draft.' + draftKey));
        if (d && d.subType) form.subType.value = d.subType;
      } catch (e) { /* ignore */ }
      form.querySelector('.autosave-status').textContent = 'Unsaved draft restored.';
      toast('We restored your unsaved draft.', 'info');
    }
    $$('input[name="caseType"]', form).forEach(r => r.addEventListener('change', () => fillSubtypes('')));
    autosave(form, draftKey);
    $('#cancel-case').addEventListener('click', () => clearDraft(draftKey));

    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = n => (form.elements[n].value || '').trim();
      const errors = {};
      const all = Store.get('cases');
      if (!form.caseType.value) errors.caseType = 'Choose Civil or Criminal.';
      if (!v('subType')) errors.subType = 'Choose a category.';
      if (!v('caseNum')) errors.caseNum = 'Enter the case number.';
      else if (!CASE_NUM_RE.test(v('caseNum')) || !/\d/.test(v('caseNum'))) errors.caseNum = 'Use 3–40 letters, numbers, spaces or ( ) / - . : and include at least one number.';
      else if (all.some(x => x.lawyerId === user.id && x.caseNum.toLowerCase() === v('caseNum').toLowerCase() && x.caseId !== c.caseId))
        errors.caseNum = 'You already have a case with this number.';
      if (v('title').length < 3) errors.title = 'Enter a case title (at least 3 characters).';
      if (v('client').length < 2) errors.client = 'Enter the client name.';
      if (v('court').length < 3) errors.court = 'Enter the court.';
      if (!v('caseDate')) errors.caseDate = 'Enter the filing date.';
      else if (v('caseDate') > todayISO()) errors.caseDate = 'Filing date cannot be in the future.';
      if (v('nextHearing') && v('caseDate') && v('nextHearing') < v('caseDate')) errors.nextHearing = 'Next hearing cannot be before the filing date.';
      if (!v('status')) errors.status = 'Choose a status.';
      if (!showErrors(form, errors)) return;

      const data = {
        caseType: form.caseType.value, subType: v('subType'), caseNum: v('caseNum'), title: v('title'),
        client: v('client'), court: v('court'), caseDate: v('caseDate'), nextHearing: v('nextHearing'),
        status: v('status'), notes: v('notes')
      };
      let id;
      if (existing) {
        const i = all.findIndex(x => x.caseId === existing.caseId);
        all[i] = { ...all[i], ...data };
        id = existing.caseId;
      } else {
        id = 'C-' + (Math.max(1000, ...all.map(x => parseInt(String(x.caseId).replace(/\D/g, ''), 10) || 0)) + 1);
        all.push({ caseId: id, lawyerId: user.id, ...data });
      }
      if (!Store.set('cases', all)) { toast('Could not save. Browser storage may be full.', 'error'); return; }
      clearDraft(draftKey);
      toast(existing ? 'Case updated.' : `Case added${data.nextHearing ? ' and its hearing was added to your calendar' : ''}.`);
      go('case/' + encodeURIComponent(id));
    });
  }

  /* ---------------- Case detail: documents, reminders, logs, share, delete ---------------- */
  App.route('case', {
    title: 'Case details',
    auth: true,
    render(view, params, user) {
      const c = findCase(user, params[0]);
      if (!c) return notFound(view);
      const isOwner = user.role === 'lawyer';
      view.innerHTML = `
        <div class="page-head">
          <div>
            <a class="back" href="${isOwner ? '#/cases' : '#/admin/cases'}">← ${isOwner ? 'My cases' : 'All cases'}</a>
            <p class="meta">${typeTag(c)} ${esc(c.subType)} · ${esc(c.caseNum)} ${statusTag(c.status)}</p>
            <h1>${esc(c.title)}</h1>
            ${!isOwner ? `<p class="muted">Attorney: ${esc(lawyerName(c.lawyerId))}</p>` : ''}
          </div>
          <div class="actions">
            ${isOwner ? `<a class="btn btn-ghost" href="#/cases/edit/${encodeURIComponent(c.caseId)}">Edit</a>
            <button class="btn btn-ghost" id="share-btn" type="button">Share</button>
            <button class="btn btn-danger" id="delete-btn" type="button">Delete</button>` : ''}
          </div>
        </div>
        <section class="card details">
          <dl class="detail-grid">
            <div><dt>Client</dt><dd>${esc(c.client || '—')}</dd></div>
            <div><dt>Court</dt><dd>${esc(c.court)}</dd></div>
            <div><dt>Filed</dt><dd>${fmtDate(c.caseDate)}</dd></div>
            <div><dt>Next hearing</dt><dd>${c.nextHearing ? `${fmtDate(c.nextHearing)} <small class="muted">(${relDay(c.nextHearing)})</small>` : '—'}</dd></div>
          </dl>
          ${c.notes ? `<p class="notes">${esc(c.notes)}</p>` : ''}
        </section>
        <div class="tabs" role="tablist" aria-label="Case sections">
          <button role="tab" class="tab on" aria-selected="true" data-tab="logs" id="tab-logs">Log book</button>
          <button role="tab" class="tab" aria-selected="false" data-tab="docs" id="tab-docs">Documents</button>
          <button role="tab" class="tab" aria-selected="false" data-tab="rem" id="tab-rem">Reminders</button>
        </div>
        <section class="card tab-panel" role="tabpanel" id="panel"></section>`;

      const panels = { logs: drawLogs, docs: drawDocs, rem: drawReminders };
      let active = sessionStorage.getItem('advdiary.caseTab') || 'logs';
      const show = name => {
        active = name;
        sessionStorage.setItem('advdiary.caseTab', name);
        $$('.tab', view).forEach(t => {
          const on = t.dataset.tab === name;
          t.classList.toggle('on', on); t.setAttribute('aria-selected', on);
        });
        $('#panel').setAttribute('aria-labelledby', 'tab-' + name);
        panels[name]($('#panel'), c, user);
      };
      $$('.tab', view).forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
      show(panels[active] ? active : 'logs');

      if (isOwner) {
        $('#share-btn').addEventListener('click', () => shareCase(c));
        $('#delete-btn').addEventListener('click', async () => {
          const ok = await confirmDialog({
            title: `Delete ${c.caseNum}?`,
            body: 'This permanently removes the case with all of its log entries, reminders and documents. This cannot be undone.',
            confirmText: 'Delete case', danger: true
          });
          if (!ok) return;
          Store.set('cases', Store.get('cases').filter(x => x.caseId !== c.caseId));
          ['logs', 'reminders', 'documents', 'events'].forEach(k =>
            Store.set(k, Store.get(k).filter(x => x.caseId !== c.caseId)));
          toast('Case deleted.');
          go('cases');
        });
      }
    }
  });

  /* ---- Log entries for one case (UML: Update logs) ---- */
  function drawLogs(panel, c, user) {
    const logs = Store.get('logs').filter(l => l.caseId === c.caseId).sort((a, b) => b.date.localeCompare(a.date));
    panel.innerHTML = `
      <form id="log-form" class="inline-form" novalidate>
        <div class="form-alert" role="alert" hidden></div>
        <div class="grid-log">
          ${field({ name: 'date', label: 'Date', type: 'date', required: true, value: todayISO() })}
          ${field({ name: 'entry', label: 'What happened / what is next', type: 'textarea', required: true, attrs: 'rows="2" maxlength="800"' })}
        </div>
        <div class="form-foot"><span class="autosave-status muted small"></span><button class="btn btn-sm" type="submit">Add log entry</button></div>
      </form>
      ${logs.length ? `<ul class="log-list">${logs.map(l => `
        <li>
          <p class="meta">${fmtDate(l.date)} · ${esc(l.author)}</p>
          <p>${esc(l.entry)}</p>
          ${l.author === user.name ? `<button class="link-btn danger" data-del="${esc(l.id)}">Delete</button>` : ''}
        </li>`).join('')}</ul>`
        : `<div class="empty small-empty">No log entries for this case yet.</div>`}`;
    const form = $('#log-form', panel);
    const key = 'log-' + c.caseId;
    restoreDraft(form, key);
    autosave(form, key);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const errors = {};
      if (!form.date.value) errors.date = 'Choose a date.';
      if (form.entry.value.trim().length < 5) errors.entry = 'Write at least 5 characters.';
      if (!showErrors(form, errors)) return;
      const all = Store.get('logs');
      all.push({ id: uid('LG'), caseId: c.caseId, date: form.date.value, entry: form.entry.value.trim(), author: user.name });
      Store.set('logs', all);
      clearDraft(key);
      toast('Log entry added.');
      drawLogs(panel, c, user);
    });
    $$('[data-del]', panel).forEach(b => b.addEventListener('click', async () => {
      if (!await confirmDialog({ title: 'Delete this log entry?', confirmText: 'Delete', danger: true })) return;
      Store.set('logs', Store.get('logs').filter(l => l.id !== b.dataset.del));
      toast('Log entry deleted.');
      drawLogs(panel, c, user);
    }));
  }

  /* ---- Documents (UML: Upload documents; interview IR-03, BR-03) ---- */
  function drawDocs(panel, c, user) {
    const docs = Store.get('documents').filter(d => d.caseId === c.caseId).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
    const canEdit = true; // Lawyer and Admin both upload (UML: Admin is responsible for uploading documents)
    panel.innerHTML = `
      ${canEdit ? `
      <div class="upload">
        <label class="dropzone" for="file-input">
          <strong>Choose files to upload</strong>
          <span class="muted small">PDF, Word, images, spreadsheets and most other types. Up to 5 MB each.</span>
          <input type="file" id="file-input" multiple>
        </label>
        <p class="notice small"><span class="tag tag-sim">Demo limit</span> Files are kept in this browser. Files over 1.5 MB are listed by name only, because browser storage is small.</p>
      </div>` : ''}
      ${docs.length ? `<table class="table">
        <thead><tr><th>File</th><th>Size</th><th>Uploaded</th><th>By</th><th><span class="sr-only">Actions</span></th></tr></thead>
        <tbody>${docs.map(d => `<tr>
          <td data-label="File">📄 ${esc(d.name)} ${d.sample ? '<span class="tag tag-sim">sample</span>' : ''}</td>
          <td data-label="Size">${fmtSize(d.size)}</td>
          <td data-label="Uploaded">${fmtDate(d.uploadedAt)}</td>
          <td data-label="By">${esc(d.uploadedBy || (d.sample ? 'Sample' : '—'))}</td>
          <td class="row-actions">
            ${d.dataUrl ? `<a class="link-btn" href="${d.dataUrl}" download="${esc(d.name)}">Download</a>` : '<span class="muted small">Name only</span>'}
            ${canEdit ? `<button class="link-btn danger" data-del="${esc(d.id)}">Delete</button>` : ''}
          </td></tr>`).join('')}</tbody></table>`
        : `<div class="empty small-empty">No documents uploaded for this case.</div>`}`;

    const input = $('#file-input', panel);
    if (input) input.addEventListener('change', async () => {
      const files = [...input.files];
      if (!files.length) return;
      const all = Store.get('documents');
      let added = 0;
      for (const f of files) {
        const ext = (f.name.split('.').pop() || '').toLowerCase();
        if (BLOCKED_EXT.includes(ext)) { toast(`"${f.name}" was not uploaded: program files are not allowed.`, 'error'); continue; }
        if (f.size === 0) { toast(`"${f.name}" is empty and was not uploaded.`, 'error'); continue; }
        if (f.size > MAX_FILE) { toast(`"${f.name}" is larger than 5 MB and was not uploaded.`, 'error'); continue; }
        const doc = { id: uid('D'), caseId: c.caseId, name: f.name, type: f.type || 'unknown', size: f.size, uploadedAt: todayISO(), uploadedBy: user.name, dataUrl: null };
        if (f.size <= MAX_STORED) {
          doc.dataUrl = await new Promise(res => {
            const r = new FileReader();
            r.onload = () => res(r.result);
            r.onerror = () => res(null);
            r.readAsDataURL(f);
          });
        }
        all.push(doc);
        if (!Store.set('documents', all)) {
          doc.dataUrl = null; // storage full: keep the name only
          if (!Store.set('documents', all)) { all.pop(); toast('Browser storage is full. Delete some documents and try again.', 'error'); break; }
          toast(`"${f.name}" saved by name only: browser storage is full.`, 'info');
        }
        added++;
      }
      if (added) toast(`${added} document${added > 1 ? 's' : ''} uploaded.`);
      drawDocs(panel, c, user);
    });
    $$('[data-del]', panel).forEach(b => b.addEventListener('click', async () => {
      if (!await confirmDialog({ title: 'Delete this document?', confirmText: 'Delete', danger: true })) return;
      Store.set('documents', Store.get('documents').filter(d => d.id !== b.dataset.del));
      toast('Document deleted.');
      drawDocs(panel, c, user);
    }));
  }

  /* ---- Reminders (UML: Set reminders → Update calendar) ---- */
  function drawReminders(panel, c, user) {
    const rems = Store.get('reminders').filter(r => r.caseId === c.caseId).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const canEdit = user.role === 'lawyer';
    panel.innerHTML = `
      ${canEdit ? `<form id="rem-form" class="inline-form" novalidate>
        <div class="form-alert" role="alert" hidden></div>
        <div class="grid-3">
          ${field({ name: 'text', label: 'Reminder', required: true, attrs: 'maxlength="140" placeholder="e.g. File written statement"' })}
          ${field({ name: 'date', label: 'Date', type: 'date', required: true, attrs: `min="${todayISO()}"` })}
          ${field({ name: 'time', label: 'Time', type: 'time', value: '09:00' })}
        </div>
        <div class="form-foot"><span class="muted small">Reminders appear on your calendar and overview.</span><button class="btn btn-sm" type="submit">Set reminder</button></div>
      </form>` : ''}
      ${rems.length ? `<ul class="rem-list">${rems.map(r => `
        <li class="${r.done ? 'done' : ''} ${!r.done && r.date < todayISO() ? 'overdue' : ''}">
          ${canEdit ? `<label><input type="checkbox" data-done="${esc(r.id)}" ${r.done ? 'checked' : ''}> <span class="sr-only">Mark done</span></label>` : ''}
          <span class="rem-text"><strong>${esc(r.text)}</strong><small>${fmtDate(r.date)}${r.time ? ' · ' + esc(r.time) : ''} ${!r.done && r.date < todayISO() ? '<span class="tag tag-danger">Overdue</span>' : ''}</small></span>
          ${canEdit ? `<button class="link-btn danger" data-del="${esc(r.id)}">Delete</button>` : ''}
        </li>`).join('')}</ul>`
        : `<div class="empty small-empty">No reminders for this case.</div>`}`;

    const form = $('#rem-form', panel);
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const errors = {};
      if (form.text.value.trim().length < 3) errors.text = 'Describe the reminder (at least 3 characters).';
      if (!form.date.value) errors.date = 'Choose a date.';
      else if (form.date.value < todayISO()) errors.date = 'Reminder date cannot be in the past.';
      if (!showErrors(form, errors)) return;
      const all = Store.get('reminders');
      all.push({ id: uid('R'), caseId: c.caseId, text: form.text.value.trim(), date: form.date.value, time: form.time.value, done: false });
      Store.set('reminders', all);
      toast('Reminder set and added to your calendar.');
      drawReminders(panel, c, user);
    });
    $$('[data-done]', panel).forEach(cb => cb.addEventListener('change', () => {
      const all = Store.get('reminders');
      const r = all.find(x => x.id === cb.dataset.done);
      if (r) { r.done = cb.checked; Store.set('reminders', all); }
      toast(cb.checked ? 'Reminder marked as done.' : 'Reminder re-opened.');
      drawReminders(panel, c, user);
    }));
    $$('[data-del]', panel).forEach(b => b.addEventListener('click', async () => {
      if (!await confirmDialog({ title: 'Delete this reminder?', confirmText: 'Delete', danger: true })) return;
      Store.set('reminders', Store.get('reminders').filter(r => r.id !== b.dataset.del));
      toast('Reminder deleted.');
      drawReminders(panel, c, user);
    }));
  }

  /* ---- Share a case (interview FR-07) — simulated ---- */
  async function shareCase(c) {
    const text = [
      `Case: ${c.title}`,
      `Number: ${c.caseNum} (${c.caseType} · ${c.subType})`,
      `Court: ${c.court}`,
      `Status: ${c.status}`,
      `Filed: ${fmtDate(c.caseDate)}`,
      `Next hearing: ${c.nextHearing ? fmtDate(c.nextHearing) : 'not set'}`,
      '— Shared from Advocate Diary (class demo)'
    ].join('\n');
    const copy = await modal({
      title: 'Share case summary',
      html: `<p class="muted small"><span class="tag tag-sim">Simulated</span> Sharing copies this summary so you can paste it into an email or message. Nothing is sent from this site, and client notes are left out.</p>
             <pre class="share-box">${esc(text)}</pre>`,
      confirmText: 'Copy summary', cancelText: 'Close'
    });
    if (!copy) return;
    try {
      await navigator.clipboard.writeText(text);
      toast('Case summary copied to clipboard.');
    } catch (e) {
      App.download(`${c.caseNum.replace(/[^\w-]+/g, '_')}_summary.txt`, text);
      toast('Clipboard is blocked here, so the summary was downloaded as a file instead.', 'info');
    }
  }

  /* ---------------- Log book: all entries (prototype "Digital diary") ---------------- */
  App.route('logbook', {
    title: 'Log book',
    auth: true,
    render(view, _p, user) {
      const cases = casesFor(user);
      const ids = new Set(cases.map(c => c.caseId));
      const isAdmin = user.role === 'admin';
      view.innerHTML = `
        <div class="page-head"><div><h1>Log book</h1>
          <p class="muted">${isAdmin ? 'Add court notices and updates to any case (UML: Admin updates logs).' : 'Your digital diary of what happened in each case.'}</p></div></div>
        ${cases.length ? `
        <form id="lb-form" class="card inline-form" novalidate>
          <h2>New entry</h2>
          <div class="form-alert" role="alert" hidden></div>
          <div class="grid-3">
            ${field({ name: 'caseId', label: 'Case', type: 'select', required: true, options: [] })}
            ${field({ name: 'date', label: 'Date', type: 'date', required: true, value: todayISO() })}
          </div>
          ${field({ name: 'entry', label: 'Entry', type: 'textarea', required: true, attrs: 'rows="2" maxlength="800"' })}
          <div class="form-foot"><span class="autosave-status muted small"></span><button class="btn btn-sm" type="submit">Add entry</button></div>
        </form>` : `<div class="empty"><h2>No cases yet</h2><p>Add a case before writing log entries.</p><a class="btn" href="#/cases/new">+ Add case</a></div>`}
        <div class="toolbar">
          <input type="search" id="lb-q" placeholder="Search entries" aria-label="Search log entries">
          <select id="lb-case" aria-label="Filter by case"><option value="">All cases</option></select>
        </div>
        <div id="lb-list"></div>`;

      const opts = cases.map(c => `<option value="${esc(c.caseId)}">${esc(c.caseNum)} — ${esc(c.title)}</option>`).join('');
      $('#lb-case').insertAdjacentHTML('beforeend', opts);
      const form = $('#lb-form');
      if (form) {
        form.caseId.innerHTML = `<option value="">Select…</option>` + opts;
        restoreDraft(form, 'logbook');
        autosave(form, 'logbook');
        form.addEventListener('submit', e => {
          e.preventDefault();
          const errors = {};
          if (!form.caseId.value) errors.caseId = 'Choose a case.';
          if (!form.date.value) errors.date = 'Choose a date.';
          if (form.entry.value.trim().length < 5) errors.entry = 'Write at least 5 characters.';
          if (!showErrors(form, errors)) return;
          const all = Store.get('logs');
          all.push({ id: uid('LG'), caseId: form.caseId.value, date: form.date.value, entry: form.entry.value.trim(), author: user.name });
          Store.set('logs', all);
          clearDraft('logbook');
          form.entry.value = '';
          clearErrors(form);
          toast('Log entry added.');
          draw();
        });
      }
      const draw = () => {
        const q = $('#lb-q').value.trim().toLowerCase();
        const cid = $('#lb-case').value;
        const byId = Object.fromEntries(cases.map(c => [c.caseId, c]));
        const logs = Store.get('logs').filter(l => ids.has(l.caseId) && (!cid || l.caseId === cid) &&
          (!q || (l.entry + ' ' + (byId[l.caseId] || {}).title).toLowerCase().includes(q)))
          .sort((a, b) => b.date.localeCompare(a.date));
        $('#lb-list').innerHTML = logs.length ? `<ul class="log-list card">${logs.map(l => `
          <li><p class="meta">${fmtDate(l.date)} · <a href="#/case/${encodeURIComponent(l.caseId)}">${esc(byId[l.caseId].caseNum)} — ${esc(byId[l.caseId].title)}</a> · ${esc(l.author)}</p>
          <p>${esc(l.entry)}</p></li>`).join('')}</ul>`
          : `<div class="empty small-empty">No log entries match.</div>`;
      };
      $('#lb-q').addEventListener('input', draw);
      $('#lb-case').addEventListener('change', draw);
      draw();
    }
  });

  /* ---------------- Calendar (UML: Update calendar) ---------------- */
  let calMonth = null; // remembers the month while navigating

  App.route('calendar', {
    title: 'Calendar',
    auth: true,
    wide: true,
    render(view, _p, user) {
      const isAdmin = user.role === 'admin';
      if (!calMonth) { const d = new Date(); calMonth = new Date(d.getFullYear(), d.getMonth(), 1); }
      const cases = casesFor(user);
      const ids = new Set(cases.map(c => c.caseId));
      const byId = Object.fromEntries(cases.map(c => [c.caseId, c]));

      const events = () => {
        const list = [];
        cases.forEach(c => { if (c.nextHearing && c.status !== 'Disposed' && c.status !== 'Closed') list.push({ date: c.nextHearing, kind: 'hearing', label: `Hearing: ${c.caseNum}`, detail: c.title, caseId: c.caseId }); });
        Store.get('reminders').forEach(r => { if (ids.has(r.caseId) && !r.done) list.push({ date: r.date, kind: 'reminder', label: r.text, detail: `${byId[r.caseId].caseNum}${r.time ? ' · ' + r.time : ''}`, caseId: r.caseId }); });
        Store.get('events').forEach(e => { if (ids.has(e.caseId)) list.push({ date: e.date, kind: 'court', label: e.title, detail: `${byId[e.caseId].caseNum} · by ${e.createdBy}`, caseId: e.caseId, id: e.id }); });
        return list;
      };

      view.innerHTML = `
        <div class="page-head"><div><h1>Calendar</h1>
          <p class="muted">${isAdmin ? 'Hearings and reminders across all attorneys. Add court notices below.' : 'Hearing dates, reminders and court notices for your cases.'}</p></div></div>
        <div class="cal-layout">
          <section class="card cal-card">
            <div class="cal-head">
              <button class="icon-btn" id="cal-prev" aria-label="Previous month">‹</button>
              <h2 id="cal-title" aria-live="polite"></h2>
              <button class="icon-btn" id="cal-next" aria-label="Next month">›</button>
              <button class="btn btn-sm btn-ghost" id="cal-today">Today</button>
            </div>
            <div class="legend"><span class="dot hearing"></span>Hearing <span class="dot reminder"></span>Reminder <span class="dot court"></span>Court notice</div>
            <div class="cal-grid" id="cal-grid" role="grid"></div>
          </section>
          <aside class="cal-side">
            <section class="card"><h2 id="day-title">This month</h2><div id="day-list"></div></section>
            ${isAdmin ? `
            <form class="card" id="ev-form" novalidate>
              <h2>Add court notice</h2>
              <div class="form-alert" role="alert" hidden></div>
              ${field({ name: 'caseId', label: 'Case', type: 'select', required: true, options: [] })}
              ${field({ name: 'date', label: 'Date', type: 'date', required: true })}
              ${field({ name: 'title', label: 'Notice', required: true, attrs: 'maxlength="100" placeholder="e.g. Hearing moved to Court No. 4"' })}
              <button class="btn btn-sm" type="submit">Add to calendar</button>
            </form>` : ''}
          </aside>
        </div>`;

      let selected = null;
      const draw = () => {
        const all = events();
        const y = calMonth.getFullYear(), m = calMonth.getMonth();
        $('#cal-title').textContent = calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        const first = new Date(y, m, 1);
        const start = (first.getDay() + 6) % 7; // Monday first
        const days = new Date(y, m + 1, 0).getDate();
        const today = todayISO();
        let html = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="cal-dow" role="columnheader">${d}</div>`).join('');
        for (let i = 0; i < start; i++) html += `<div class="cal-cell blank" aria-hidden="true"></div>`;
        for (let d = 1; d <= days; d++) {
          const iso = Store.iso(new Date(y, m, d));
          const evs = all.filter(e => e.date === iso);
          html += `<button class="cal-cell ${iso === today ? 'today' : ''} ${iso === selected ? 'sel' : ''}" data-date="${iso}"
                    aria-label="${fmtDate(iso)}: ${evs.length} item${evs.length === 1 ? '' : 's'}">
            <span class="cal-num">${d}</span>
            <span class="cal-evs">${evs.slice(0, 3).map(e => `<span class="ev ${e.kind}">${esc(e.label)}</span>`).join('')}${evs.length > 3 ? `<span class="more">+${evs.length - 3}</span>` : ''}</span>
          </button>`;
        }
        $('#cal-grid').innerHTML = html;
        $$('.cal-cell[data-date]', view).forEach(b => b.addEventListener('click', () => { selected = b.dataset.date; draw(); }));

        const monthPrefix = `${y}-${String(m + 1).padStart(2, '0')}`;
        const list = (selected ? all.filter(e => e.date === selected) : all.filter(e => e.date.startsWith(monthPrefix)))
          .sort((a, b) => a.date.localeCompare(b.date));
        $('#day-title').textContent = selected ? fmtDate(selected) : 'This month';
        $('#day-list').innerHTML = (list.length ? `<ul class="agenda">${list.map(e => `
          <li><span class="agenda-date"><strong>${fmtDate(e.date)}</strong><small>${relDay(e.date)}</small></span>
          <span class="agenda-body"><span class="dot ${e.kind}"></span><a href="#/case/${encodeURIComponent(e.caseId)}">${esc(e.label)}</a><small class="muted">${esc(e.detail)}</small>
          ${isAdmin && e.id ? `<button class="link-btn danger" data-ev="${esc(e.id)}">Remove</button>` : ''}</span></li>`).join('')}</ul>`
          : `<div class="empty small-empty">${selected ? 'Nothing on this day.' : 'Nothing scheduled this month.'}</div>`) +
          (selected ? `<button class="link-btn" id="show-month">Show the whole month</button>` : '');
        const sm = $('#show-month');
        if (sm) sm.addEventListener('click', () => { selected = null; draw(); });
        $$('[data-ev]', view).forEach(b => b.addEventListener('click', async () => {
          if (!await confirmDialog({ title: 'Remove this court notice?', confirmText: 'Remove', danger: true })) return;
          Store.set('events', Store.get('events').filter(x => x.id !== b.dataset.ev));
          toast('Court notice removed.');
          draw();
        }));
      };
      $('#cal-prev').addEventListener('click', () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); selected = null; draw(); });
      $('#cal-next').addEventListener('click', () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); selected = null; draw(); });
      $('#cal-today').addEventListener('click', () => { const d = new Date(); calMonth = new Date(d.getFullYear(), d.getMonth(), 1); selected = todayISO(); draw(); });

      const form = $('#ev-form');
      if (form) {
        form.caseId.innerHTML = '<option value="">Select…</option>' + cases.filter(c => c.status !== 'Disposed' && c.status !== 'Closed')
          .map(c => `<option value="${esc(c.caseId)}">${esc(c.caseNum)} — ${esc(lawyerName(c.lawyerId))}</option>`).join('');
        form.addEventListener('submit', e => {
          e.preventDefault();
          const errors = {};
          if (!form.caseId.value) errors.caseId = 'Choose a case.';
          if (!form.date.value) errors.date = 'Choose a date.';
          if (form.elements.title.value.trim().length < 5) errors.title = 'Describe the notice (at least 5 characters).';
          if (!showErrors(form, errors)) return;
          const all = Store.get('events');
          all.push({ id: uid('E'), caseId: form.caseId.value, date: form.date.value, title: form.elements.title.value.trim(), createdBy: user.name });
          Store.set('events', all);
          toast('Court notice added. The attorney will see it on their calendar.');
          const d = new Date(form.date.value + 'T00:00:00');
          calMonth = new Date(d.getFullYear(), d.getMonth(), 1);
          selected = form.date.value;
          form.reset();
          draw();
        });
      }
      draw();
    }
  });
})();
