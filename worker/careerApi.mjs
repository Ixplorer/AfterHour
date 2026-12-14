import {validSaves, maxSaveBytes} from '../dist/saveSchema.mjs';

const json = (value, status = 200) => Response.json(value, {
  status,
  headers: {
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Vary': 'Cookie',
  },
});

const lookup = (db, id) =>
  db.prepare('SELECT revision,saves_json FROM career_saves WHERE account_id = ?').bind(id).first();

const decode = row => (row ? {revision: row.revision, entries: JSON.parse(row.saves_json)} : {revision: 0, entries: {}});

async function accountId(id) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
  return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
}

export async function handleCareerApi(request, env, url) {
  const id = request.headers.get('oai-authenticated-user-id');
  if (!id) return json({error: 'Sign in required'}, 401);
  if (!env?.DB) return json({error: 'Save storage unavailable'}, 503);
  if (request.method === 'GET') {
    return json({account: await accountId(id), ...decode(await lookup(env.DB, id))});
  }
  if (request.method !== 'PUT') return json({error: 'Method not allowed'}, 405);
  if (
    request.headers.get('origin') !== url.origin ||
    !/^application\/json(?:;|$)/i.test(request.headers.get('content-type') ?? '')
  ) {
    return json({error: 'Same-origin JSON required'}, 403);
  }
  if (Number(request.headers.get('content-length') ?? 0) > maxSaveBytes) {
    return json({error: 'Save exceeds limit'}, 413);
  }
  let data;
  try {
    const reader = request.body?.getReader();
    if (!reader) return json({error: 'Missing save'}, 400);
    const decoder = new TextDecoder();
    let raw = '';
    let size = 0;
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      if ((size += value.byteLength) > maxSaveBytes) {
        await reader.cancel();
        return json({error: 'Save exceeds limit'}, 413);
      }
      raw += decoder.decode(value, {stream: true});
    }
    data = JSON.parse(raw + decoder.decode());
  } catch {
    return json({error: 'Malformed save'}, 400);
  }
  if (!data || !Number.isSafeInteger(data.revision) || data.revision < 0 || !validSaves(data.entries)) {
    return json({error: 'Invalid save'}, 400);
  }
  const next = data.revision + 1;
  const entry = JSON.stringify(data.entries);
  const res =
    data.revision === 0
      ? await env.DB.prepare(
          'INSERT INTO career_saves (account_id,revision,saves_json) VALUES (?,1,?) ON CONFLICT(account_id) DO NOTHING'
        )
          .bind(id, entry)
          .run()
      : await env.DB.prepare('UPDATE career_saves SET revision=?,saves_json=? WHERE account_id=? AND revision=?')
          .bind(next, entry, id, data.revision)
          .run();
  return res.meta?.changes === 1 ? json({revision: next}) : json(decode(await lookup(env.DB, id)), 409);
}
