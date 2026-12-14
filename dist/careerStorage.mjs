import {careerKey, validSaves} from './saveSchema.mjs';

let endpoint = '/api/career';
const phpFallbackEndpoint = './api/career.php';
const guest = () => globalThis.localStorage;
let user = null;
let entries = {};
let revision = 0;
let dirty = false;
let conflict = false;
let flying = null;
let stage = 'guest';
let serverEntries = {};
let online = true;
let queue = false;
let done = false;
let authMode = 'hosted';
let accountHandle = '';
let signInPath = '/auth/signin';
let signOutPath = '/auth/signout';
let lastSyncedAt = 0;
let lastError = '';

const cacheKey = () => 'afterhours-account-v1-' + user;

function remember() {
  if (user) {
    try {
      guest().setItem(cacheKey(), JSON.stringify({entries, revision, dirty, conflict}));
    } catch {}
  }
}

const announce = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('career-status'));
};

function readAuthHints(headers) {
  const mode = headers.get('x-auth-mode');
  const inUrl = headers.get('x-auth-signin');
  const outUrl = headers.get('x-auth-signout');
  const handle = headers.get('x-auth-user');
  if (mode) authMode = mode;
  if (handle) accountHandle = handle;
  if (inUrl && (inUrl.startsWith('/') || inUrl.startsWith('./'))) signInPath = inUrl;
  if (outUrl && (outUrl.startsWith('/') || outUrl.startsWith('./'))) signOutPath = outUrl;
}

async function probeCareerEndpoint(target) {
  const ctl = new AbortController();
  const deadline = setTimeout(() => ctl.abort(), 3200);
  try {
    return await fetch(target, {cache: 'no-store', signal: ctl.signal});
  } finally {
    clearTimeout(deadline);
  }
}

export async function initializeCareer() {
  try {
    let r = await probeCareerEndpoint(endpoint);
    if (r.status === 404 || r.status === 405 || !String(r.headers.get('content-type') || '').includes('json')) {
      const alt = await probeCareerEndpoint(phpFallbackEndpoint).catch(() => null);
      if (alt && (alt.status === 401 || (alt.ok && String(alt.headers.get('content-type') || '').includes('json')))) {
        endpoint = phpFallbackEndpoint;
        r = alt;
      }
    }
    readAuthHints(r.headers);
    if (r.status === 401) return;
    if (!r.ok) throw new Error('Unavailable');
    const p = await r.json();
    if (typeof p.account !== 'string' || !Number.isInteger(p.revision) || !validSaves(p.entries)) {
      throw new Error('Unavailable');
    }
    user = p.account;
    revision = p.revision;
    entries = serverEntries = p.entries;
    let backup = null;
    try {
      backup = JSON.parse(guest().getItem(cacheKey()));
    } catch {}
    if (backup?.dirty && validSaves(backup.entries)) {
      entries = backup.entries;
      dirty = true;
      if ((backup.conflict || backup.revision !== revision) && JSON.stringify(backup.entries) !== JSON.stringify(p.entries)) {
        conflict = true;
      } else if (JSON.stringify(backup.entries) === JSON.stringify(p.entries)) {
        dirty = false;
      }
    }
    stage = conflict ? 'conflict' : dirty ? 'pending' : 'synced';
    remember();
    if (dirty && !conflict) sync();
  } catch {
    online = false;
  } finally {
    done = true;
    announce();
  }
}

function sync() {
  if (!user || !dirty || conflict || flying) return flying || Promise.resolve();
  const draft = entries;
  const expected = revision;
  const body = JSON.stringify({revision: expected, entries: draft});
  stage = 'pending';
  announce();
  const promise = (async () => {
    try {
      const r = await fetch(endpoint, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body,
        keepalive: new TextEncoder().encode(body).length < 56000,
      });
      if (r.status === 409) {
        const p = await r.json();
        if (validSaves(p.entries)) {
          serverEntries = p.entries;
          revision = p.revision;
        }
        conflict = true;
        stage = 'conflict';
        return;
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      revision = (await r.json()).revision;
      serverEntries = draft;
      lastSyncedAt = Date.now();
      lastError = '';
      dirty = entries !== draft;
      stage = dirty ? 'pending' : 'synced';
    } catch (err) {
      stage = 'offline';
      lastError = err?.message ? 'Sync deferred (' + err.message + ')' : 'Save server unreachable';
    } finally {
      flying = null;
      remember();
      announce();
      if (dirty && stage === 'pending') sync();
    }
  })();
  flying = promise;
  return promise;
}

function schedule() {
  if (queue) return;
  queue = true;
  queueMicrotask(() => {
    queue = false;
    sync();
  });
}

export function careerCheckpoint() {
  if (!user || !dirty || conflict) return Promise.resolve();
  return Promise.race([
    (async () => {
      await sync();
      if (dirty && stage === 'pending') await sync();
    })(),
    new Promise(resolve => setTimeout(resolve, 1600)),
  ]);
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (dirty && !conflict) sync();
  });
}

export const careerStorage = {
  getItem(k) {
    if (!careerKey.test(k)) return null;
    return user ? entries[k] ?? null : guest().getItem(k);
  },
  setItem(k, v) {
    if (!careerKey.test(k) || typeof v !== 'string') return;
    if (!user) {
      guest().setItem(k, v);
      return;
    }
    if (entries[k] === v) return;
    const next = {...entries, [k]: v};
    if (!validSaves(next)) {
      stage = 'offline';
      announce();
      return;
    }
    entries = next;
    dirty = true;
    remember();
    schedule();
  },
};

const label = {
  guest: 'Guest progress is saved on this browser.',
  synced: 'Account save is on. Career checkpoints sync automatically.',
  pending: 'Saving career progress…',
  offline: 'Account save is offline. Your checkpoint is kept in this browser.',
  conflict: 'A different session saved first. Your current progress is still in this browser.',
};

function guestEntries() {
  try {
    const s = guest();
    const out = {};
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (careerKey.test(k)) out[k] = s.getItem(k);
    }
    return validSaves(out) ? out : {};
  } catch {
    return {};
  }
}

export function exportCareerSnapshot() {
  const source = user ? entries : guestEntries();
  const safe = {};
  for (const [k, v] of Object.entries(source)) {
    if (careerKey.test(k) && typeof v === 'string') safe[k] = v;
  }
  return JSON.stringify({version: 1, exportedAt: new Date().toISOString(), entries: safe}, null, 2);
}

export async function importCareerSnapshot(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {ok: false, error: 'That file is not valid JSON.'};
  }
  const incoming = parsed?.entries && typeof parsed.entries === 'object' ? parsed.entries : parsed;
  if (!validSaves(incoming) || Object.keys(incoming).length === 0) {
    return {ok: false, error: 'No valid After Hours career save entries were found.'};
  }
  for (const [k, v] of Object.entries(incoming)) {
    careerStorage.setItem(k, v);
  }
  await careerCheckpoint();
  return {ok: true, count: Object.keys(incoming).length};
}

export function downloadCareerBackup() {
  const blob = new Blob([exportCareerSnapshot()], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'afterhours-abuja-save-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function pickCareerBackup(onDone) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    const res = await importCareerSnapshot(await file.text());
    onDone?.(res);
  };
  input.click();
}

export function careerStatus() {
  const active = user ? entries : guestEntries();
  return {
    user,
    accountHandle: accountHandle || (user ? user.slice(0, 8) : ''),
    stage,
    revision,
    slotCount: Object.keys(active).length,
    dirty,
    conflict,
    online,
    authMode,
    lastSyncedAt,
    lastError,
  };
}

export async function mergeGuestSaves(overwrite = false) {
  const local = guestEntries();
  const keys = Object.keys(local);
  if (!keys.length) return {ok: false, count: 0, error: 'No browser guest saves found.'};
  if (!user) return {ok: true, count: keys.length};
  const next = {...entries};
  let merged = 0;
  for (const [k, v] of Object.entries(local)) {
    if (overwrite || !next[k]) {next[k] = v; merged++;}
  }
  if (!merged) return {ok: true, count: 0};
  if (!validSaves(next)) return {ok: false, count: 0, error: 'Merged saves exceed save size limit.'};
  entries = next;
  dirty = true;
  remember();
  await sync();
  return {ok: true, count: merged};
}

export function renderCareerAccount(panel) {
  if (!panel) return;
  function render() {
    const text = document.createElement('p');
    text.setAttribute('role', 'status');
    const slots = Object.keys(user ? entries : guestEntries()).length;
    const localNote = authMode === 'local' && user && stage === 'synced'
      ? `XAMPP account synced (${accountHandle || 'local-player'} · Rev #${revision} · ${slots} ${slots === 1 ? 'save' : 'saves'}).`
      : null;
    const hostedNote = user && stage === 'synced'
      ? `Cloud account synced (Rev #${revision} · ${slots} ${slots === 1 ? 'save' : 'saves'}).`
      : null;
    const baseErr = !user && typeof location !== 'undefined' ? new URLSearchParams(location.search).get('auth_error') : '';
    const errHint = baseErr === 'invalid_pin' ? 'Incorrect passcode for that local profile.' : baseErr === 'invalid_handle' ? 'Profile names must be 3–32 characters (letters, numbers, - or _).' : lastError;
    text.textContent = errHint ? `${localNote ?? hostedNote ?? label[stage]} · ${errHint}` : !online && !user
      ? `Account sync is offline. Guest saves stay in this browser (${slots} local).`
      : localNote ?? hostedNote ?? label[stage];
    panel.replaceChildren(text);
    const link = (name, href) => {
      const a = document.createElement('a');
      a.textContent = name;
      a.href = href;
      a.target = '_top';
      panel.append(a);
    };
    const btn = (name, action) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.onclick = action;
      panel.append(b);
    };
    if (!user) {
      if (online) {
        const basePath = typeof location !== 'undefined' ? location.pathname : '/';
        const returnTarget = encodeURIComponent(basePath + '?mode=story');
        const joiner = signInPath.includes('?') ? '&' : '?';
        if (authMode === 'local') {
          const row = document.createElement('form');
          row.method = 'POST';
          row.action = `${signInPath}${joiner}return_to=${returnTarget}`;
          row.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';
          const inp = document.createElement('input');
          inp.type = 'text';inp.id = 'careerHandle';inp.name = 'handle';inp.autocomplete = 'username';
          inp.placeholder = 'Profile name (3+ chars, e.g. amina)';inp.maxLength = 32;
          inp.style.cssText = 'flex:1;min-width:130px;padding:7px 9px;border-radius:8px;border:1px solid #7d9f9d7d;background:#101a26;color:#f4e7cc;font:inherit';
          const pin = document.createElement('input');
          pin.type = 'password';pin.id = 'careerPin';pin.name = 'pin';pin.autocomplete = 'current-password';
          pin.placeholder = 'Optional PIN (4+ chars)';pin.maxLength = 16;
          pin.style.cssText = 'width:135px;padding:7px 9px;border-radius:8px;border:1px solid #7d9f9d7d;background:#101a26;color:#f4e7cc;font:inherit';
          const submit = document.createElement('button');
          submit.type = 'submit';submit.textContent = 'Enable local sync';
          row.onsubmit = e => {
            const clean = inp.value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
            if (clean.length < 3) {
              e.preventDefault();
              text.textContent = 'Enter a valid profile name (at least 3 letters or numbers).';
              inp.focus();
              return;
            }
            inp.value = clean;
            const pinVal = pin.value.trim();
            if (pinVal.length < 4) pin.value = '';
          };
          row.append(inp, pin, submit);
          panel.append(row);
        } else {
          link('Sign in to save online', `${signInPath}${joiner}return_to=${returnTarget}`);
        }
      }
    } else {
      const guestCount = Object.keys(guestEntries()).length;
      if (done && !dirty && guestCount) {
        btn(revision === 0 ? 'Import this browser’s guest career' : `Merge ${guestCount} guest save(s) into account`, async () => {
          const res = await mergeGuestSaves(revision === 0);
          if (res.ok && res.count > 0 && stage === 'synced') location.reload();
          else text.textContent = res.ok ? 'Account already holds newer versions of those saves.' : res.error;
        });
      }
      if (stage === 'offline' || dirty) btn('Sync checkpoint now', () => sync());
      if (conflict) {
        btn('Load saved account career instead', () => {
          if (!window.confirm('Replace the unsynced progress in this browser with the saved account checkpoint?')) return;
          entries = serverEntries;
          dirty = false;
          conflict = false;
          remember();
          location.reload();
        });
      }
      const basePath = typeof location !== 'undefined' ? location.pathname : '/';
      const joiner = signOutPath.includes('?') ? '&' : '?';
      link(authMode === 'local' ? 'Switch / use browser guest saves' : 'Sign out', `${signOutPath}${joiner}return_to=${encodeURIComponent(basePath)}`);
    }
    btn('Export save (.json)', () => downloadCareerBackup());
    btn('Import save (.json)', () =>
      pickCareerBackup(res => {
        if (!res.ok) text.textContent = res.error;
        else location.reload();
      })
    );
  }
  if (typeof window !== 'undefined') window.addEventListener('career-status', render);
  render();
}
