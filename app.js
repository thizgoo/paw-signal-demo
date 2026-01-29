const STORAGE_KEY = 'paw_signal_demo_signals';

function loadSignals() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveSignals(signals) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(signals));
}

function addSignal({ ownerNote, mediaUrl }) {
  const signals = loadSignals();
  const id = Date.now().toString();
  signals.push({
    id,
    ownerNote,
    mediaUrl,
    status: 'new',
    interpretation: null
  });
  saveSignals(signals);
  return id;
}

function updateInterpretation(id, interpretation) {
  const signals = loadSignals();
  const idx = signals.findIndex(s => s.id === id);
  if (idx !== -1) {
    signals[idx].interpretation = interpretation;
    signals[idx].status = 'interpreted';
    saveSignals(signals);
  }
}

function groupByTagsForGuide() {
  const signals = loadSignals().filter(s => s.status === 'interpreted' && s.interpretation);
  const guide = {};
  signals.forEach(s => {
    const tags = (s.interpretation.tags || ['(untagged)']);
    tags.forEach(tag => {
      const t = tag.trim() || '(untagged)';
      if (!guide[t]) guide[t] = [];
      guide[t].push(s);
    });
  });
  return guide;
}

// OWNER PAGE
if (document.getElementById('owner-upload-form')) {
  const form = document.getElementById('owner-upload-form');
  const listEl = document.getElementById('owner-signal-list');
  const guideEl = document.getElementById('owner-guide-list');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ownerNote = document.getElementById('owner-note').value.trim();
    const mediaUrl = document.getElementById('media-url').value.trim();
    if (!ownerNote || !mediaUrl) return;

    addSignal({ ownerNote, mediaUrl });
    form.reset();
    renderOwnerSignals();
    renderGuide();
  });

  function renderOwnerSignals() {
    const signals = loadSignals().slice().reverse();
    listEl.innerHTML = '';
    if (signals.length === 0) {
      listEl.innerHTML = '<li class="signal-item">No signals logged yet.</li>';
      return;
    }
    signals.forEach(s => {
      const li = document.createElement('li');
      li.className = 'signal-item';
      li.innerHTML = `
        <img src="${s.mediaUrl}" alt="pet" class="thumb" onerror="this.style.display='none'" />
        <div><strong>Behavior:</strong> ${s.ownerNote}</div>
        <div><strong>Status:</strong> ${s.status === 'interpreted' ? 'Has interpretation' : 'Waiting for interpretation'}</div>
        ${
          s.interpretation
            ? `<div><strong>Likely meaning:</strong> ${s.interpretation.likelyMeaning}</div>`
            : ''
        }
      `;
      listEl.appendChild(li);
    });
  }

  function renderGuide() {
    const guide = groupByTagsForGuide();
    guideEl.innerHTML = '';
    const tags = Object.keys(guide);
    if (tags.length === 0) {
      guideEl.innerHTML = '<li>No patterns yet. Once a few signals are interpreted, they will appear here grouped by tags.</li>';
      return;
    }
    tags.forEach(tag => {
      const signals = guide[tag];
      const latest = signals[signals.length - 1];
      const li = document.createElement('li');
      li.className = 'signal-item';
      li.innerHTML = `
        <strong>${tag}</strong> – usually means: ${latest.interpretation.likelyMeaning}
        <br /><small>Based on ${signals.length} signal(s).</small>
      `;
      guideEl.appendChild(li);
    });
  }

  renderOwnerSignals();
  renderGuide();
}

// ADMIN PAGE
if (document.getElementById('admin-signal-list')) {
  const listEl = document.getElementById('admin-signal-list');
  const detailSection = document.getElementById('admin-detail');
  const mediaEl = document.getElementById('admin-media');
  const ownerNoteEl = document.getElementById('admin-owner-note');
  const interpretForm = document.getElementById('admin-interpret-form');

  let currentSignalId = null;

  function renderAdminList() {
    const signals = loadSignals().filter(s => s.status === 'new');
    listEl.innerHTML = '';
    if (signals.length === 0) {
      listEl.innerHTML = '<li class="signal-item">No new signals. Owners can add some from the Owner view.</li>';
      detailSection.style.display = 'none';
      return;
    }
    signals.forEach(s => {
      const li = document.createElement('li');
      li.className = 'signal-item';
      li.innerHTML = `
        <img src="${s.mediaUrl}" alt="pet" class="thumb" onerror="this.style.display='none'" />
        <div><strong>Behavior:</strong> ${s.ownerNote}</div>
        <button class="btn" data-id="${s.id}">Interpret</button>
      `;
      listEl.appendChild(li);
    });

    listEl.querySelectorAll('button[data-id]').forEach(btn => {
      btn.addEventListener('click', () => openSignal(btn.getAttribute('data-id')));
    });
  }

  function openSignal(id) {
    const signals = loadSignals();
    
