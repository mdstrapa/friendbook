// ── STATE ──────────────────────────────────────────────────────────────
let friends = JSON.parse(localStorage.getItem('friendbook') || '[]');
let editingId = null;
let deleteTargetId = null;

const GENRE_LABELS = {
    rock:'Rock', jazz:'Jazz', pop:'Pop', classical:'Classical',
    hiphop:'Hip-Hop', electronic:'Electronic', country:'Country',
    rb:'R&B', folk:'Folk', metal:'Metal', blues:'Blues',
    reggae:'Reggae', other:'Other'
};

const AVATAR_COLORS = [
    '#c8472a','#2a6b5e','#c9a84c','#1a4f8a','#6b1e4c',
    '#3d6b2e','#7a3a1a','#2e4a7a','#5e2a6b','#1e6b4c'
];

// ── STORAGE ──────────────────────────────────────────────────────────
function save() {
    localStorage.setItem('friendbook', JSON.stringify(friends));
}

// ── RENDER ───────────────────────────────────────────────────────────
function getAvatarColor(name) {
    let hash = 0;
    for (let c of name) hash = (hash << 5) - hash + c.charCodeAt(0);
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(f) {
    return ((f.firstname[0] || '') + (f.surname[0] || '')).toUpperCase();
}

function renderList() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const list = document.getElementById('friendsList');
    const filtered = friends.filter(f =>
        (f.firstname + ' ' + f.surname + ' ' + f.email).toLowerCase().includes(q)
    );

    document.getElementById('headerCount').textContent = friends.length;

    if (filtered.length === 0) {
        list.innerHTML = `
        <div class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <p>${friends.length === 0 ? 'No friends yet' : 'No results found'}</p>
          <small>${friends.length === 0 ? 'Add your first friend using the form →' : 'Try a different search term'}</small>
        </div>`;
        return;
    }

    list.innerHTML = filtered.map(f => {
        const color = getAvatarColor(f.firstname + f.surname);
        const genreClass = f.genre ? `g-${f.genre}` : 'g-other';
        const genreLabel = GENRE_LABELS[f.genre] || 'Other';
        return `
        <div class="friend-card" onclick="editFriend('${f.id}')">
          <div class="avatar" style="background:${color}">${initials(f)}</div>
          <div class="friend-info">
            <div class="friend-name">${esc(f.firstname)} ${esc(f.surname)}</div>
            <div class="friend-meta">
              <span>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                ${esc(f.email)}
              </span>
              ${f.phone ? `<span><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>${esc(f.phone)}</span>` : ''}
            </div>
            <span class="genre-badge ${genreClass}">${genreLabel}</span>
          </div>
          <div class="card-actions">
            <button class="btn-icon edit" onclick="event.stopPropagation();editFriend('${f.id}')" title="Edit">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon delete" onclick="event.stopPropagation();openDeleteModal('${f.id}')" title="Remove">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </div>`;
    }).join('');
}

function esc(str) {
    return (str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── FORM ─────────────────────────────────────────────────────────────
function resetForm() {
    editingId = null;
    document.getElementById('formTitle').textContent = 'Add a Friend';
    document.getElementById('formSubtitle').textContent = 'New record';
    document.getElementById('firstname').value = '';
    document.getElementById('surname').value = '';
    document.getElementById('email').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('genre').value = '';
    document.getElementById('notes').value = '';
    clearErrors();
    document.getElementById('firstname').focus();
}

function editFriend(id) {
    const f = friends.find(x => x.id === id);
    if (!f) return;
    editingId = id;
    document.getElementById('formTitle').textContent = 'Edit Friend';
    document.getElementById('formSubtitle').textContent = `${f.firstname} ${f.surname}`;
    document.getElementById('firstname').value = f.firstname;
    document.getElementById('surname').value = f.surname;
    document.getElementById('email').value = f.email;
    document.getElementById('phone').value = f.phone || '';
    document.getElementById('genre').value = f.genre || '';
    document.getElementById('notes').value = f.notes || '';
    clearErrors();
    document.querySelector('.form-panel').scrollTop = 0;
}

function clearErrors() {
    ['firstname','surname','email','genre'].forEach(id => {
        document.getElementById(`f-${id}`)?.classList.remove('has-error');
    });
}

function validate() {
    let ok = true;
    const fields = [
        { id:'firstname', check: v => v.trim().length > 0 },
        { id:'surname',   check: v => v.trim().length > 0 },
        { id:'email',     check: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
        { id:'genre',     check: v => v !== '' },
    ];
    clearErrors();
    fields.forEach(({ id, check }) => {
        const val = document.getElementById(id).value;
        if (!check(val)) {
            document.getElementById(`f-${id}`).classList.add('has-error');
            ok = false;
        }
    });
    return ok;
}

function saveFriend() {
    if (!validate()) { showToast('Please fix the highlighted fields', 'error'); return; }

    const data = {
        firstname: document.getElementById('firstname').value.trim(),
        surname:   document.getElementById('surname').value.trim(),
        email:     document.getElementById('email').value.trim(),
        phone:     document.getElementById('phone').value.trim(),
        genre:     document.getElementById('genre').value,
        notes:     document.getElementById('notes').value.trim(),
    };

    if (editingId) {
        const idx = friends.findIndex(x => x.id === editingId);
        friends[idx] = { ...friends[idx], ...data };
        showToast('Friend updated ✓', 'success');
    } else {
        friends.unshift({ id: Date.now().toString(), ...data });
        showToast('Friend added ✓', 'success');
    }

    save();
    renderList();
    resetForm();
}

// ── DELETE ────────────────────────────────────────────────────────────
function openDeleteModal(id) {
    deleteTargetId = id;
    const f = friends.find(x => x.id === id);
    document.getElementById('deleteModalText').textContent =
        `This will permanently remove ${f ? f.firstname + ' ' + f.surname : 'this friend'} from your list.`;
    document.getElementById('deleteModal').classList.add('active');
}

function closeModal() {
    deleteTargetId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

function confirmDelete() {
    if (!deleteTargetId) return;
    friends = friends.filter(x => x.id !== deleteTargetId);
    if (editingId === deleteTargetId) resetForm();
    save();
    renderList();
    closeModal();
    showToast('Friend removed', 'error');
}

// ── TOAST ─────────────────────────────────────────────────────────────
function showToast(msg, type = '') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = `toast ${type} show`;
    setTimeout(() => t.className = `toast ${type}`, 2500);
}

// ── KEYBOARD ──────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal();
        if (editingId) resetForm();
    }
});

document.getElementById('deleteModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
});

// ── INIT ──────────────────────────────────────────────────────────────
renderList();