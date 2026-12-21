#!/usr/bin/env node
// Full data export: every table, every sign-in account and every uploaded file, into ONE encrypted file.
// The file holds customer health details, so it is always encrypted (AES-256-GCM, key from your passphrase).
//
//   Make a backup:   BACKUP_PASSPHRASE="long secret" node scripts/backup-data.mjs --env path/to/.dev.vars --out ./backups
//   Check a backup:  BACKUP_PASSPHRASE="long secret" node scripts/backup-data.mjs --check backups/lovebiteee-....bak
//   Unlock to JSON:  BACKUP_PASSPHRASE="long secret" node scripts/backup-data.mjs --decrypt backups/lovebiteee-....bak --to data.json
//
// Instead of --env you can set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Read-only: it never writes to the database.
// Not included: password hashes (Supabase never returns them) and the temporary table rate_limits.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto';

const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const pass = process.env.BACKUP_PASSPHRASE;
if (!pass || pass.length < 12) { console.error('Set BACKUP_PASSPHRASE to a long secret (12+ characters). Keep it safe: without it the backup cannot be opened.'); process.exit(2); }
const MAGIC = Buffer.from('LBBK1');

function seal(buf) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(pass, salt, 32);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([MAGIC, salt, iv, c.getAuthTag(), enc]);
}
function open(file) {
  const b = fs.readFileSync(file);
  if (!b.subarray(0, 5).equals(MAGIC)) throw new Error('Not a Love biteee backup file.');
  const salt = b.subarray(5, 21), iv = b.subarray(21, 33), tag = b.subarray(33, 49), enc = b.subarray(49);
  const d = crypto.createDecipheriv('aes-256-gcm', crypto.scryptSync(pass, salt, 32), iv); d.setAuthTag(tag);
  try { return JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(enc), d.final()])).toString('utf8')); }
  catch { throw new Error('Wrong passphrase, or the file is damaged.'); }
}
const summary = (data) => Object.entries(data.counts).map(([k, v]) => `  ${k}: ${v}`).join('\n');

if (arg('check') || arg('decrypt')) {
  const f = arg('check') || arg('decrypt'); let data;
  try { data = open(f); } catch (e) { console.error('Cannot open: ' + e.message); process.exit(1); }
  console.log(`OK. Made ${data.madeAt} from ${data.project}\n${summary(data)}`);
  if (arg('decrypt')) { fs.writeFileSync(arg('to') || 'backup.json', JSON.stringify(data, null, 1)); console.log('Unlocked to ' + (arg('to') || 'backup.json') + ' (plain text: keep it private, delete it after use).'); }
  process.exit(0);
}

// ---- make a backup ----
const env = { ...process.env };
if (arg('env')) for (const l of fs.readFileSync(arg('env'), 'utf8').split(/\r?\n/)) { const i = l.indexOf('='); if (i > 0 && !l.startsWith('#')) env[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, ''); }
const URL_ = (env.SUPABASE_URL || '').replace(/\/$/, ''), KEY = env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !KEY) { console.error('Need --env <file> or SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'); process.exit(2); }
const H = { apikey: KEY, authorization: 'Bearer ' + KEY };
const get = async (p, extra = {}) => { const r = await fetch(URL_ + p, { headers: { ...H, ...extra } }); if (!r.ok) throw new Error(`${p} -> ${r.status} ${(await r.text()).slice(0, 120)}`); return r; };

const spec = await (await get('/rest/v1/')).json();
const tables = Object.keys(spec.definitions || {}).filter((t) => t !== 'rate_limits').sort();
if (!tables.length) throw new Error('No tables found: is the key a service-role key?');
const data = { format: 1, madeAt: new Date().toISOString(), project: new URL(URL_).hostname.split('.')[0], counts: {}, tables: {}, authUsers: [], files: [] };

for (const t of tables) {
  const rows = []; let total = null;
  for (let from = 0; ; from += 1000) {
    const r = await get(`/rest/v1/${t}?select=*`, { range: `${from}-${from + 999}`, prefer: 'count=exact' });
    total = Number((r.headers.get('content-range') || '').split('/')[1]);
    const part = await r.json(); rows.push(...part);
    if (part.length < 1000) break;
  }
  if (Number.isFinite(total) && total !== rows.length) throw new Error(`${t}: read ${rows.length} rows but the table has ${total}. Run again.`);
  data.tables[t] = rows; data.counts[t] = rows.length;
}
for (let page = 1; ; page++) {
  const j = await (await get(`/auth/v1/admin/users?page=${page}&per_page=200`)).json();
  data.authUsers.push(...(j.users || [])); if ((j.users || []).length < 200) break;
}
data.counts['auth users'] = data.authUsers.length;
const buckets = await (await get('/storage/v1/bucket')).json();
for (const b of buckets) {
  const walk = async (prefix) => {
    for (let offset = 0; ; offset += 100) {
      const r = await fetch(`${URL_}/storage/v1/object/list/${b.name}`, { method: 'POST', headers: { ...H, 'content-type': 'application/json' }, body: JSON.stringify({ prefix, limit: 100, offset }) });
      if (!r.ok) throw new Error(`list ${b.name} -> ${r.status}`);
      const items = await r.json();
      for (const it of items) {
        if (!it.id) { await walk(prefix + it.name + '/'); continue; } // folder
        const name = prefix + it.name; const f = await get(`/storage/v1/object/${b.name}/${name.split('/').map(encodeURIComponent).join('/')}`);
        data.files.push({ bucket: b.name, name, type: it.metadata?.mimetype || null, base64: Buffer.from(await f.arrayBuffer()).toString('base64') });
      }
      if (items.length < 100) break;
    }
  };
  await walk('');
}
data.counts['uploaded files'] = data.files.length;

const outDir = arg('out') || 'backups'; fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, `lovebiteee-${data.project}-${data.madeAt.replace(/[:.]/g, '-')}.bak`);
fs.writeFileSync(file, seal(zlib.gzipSync(Buffer.from(JSON.stringify(data)))));
const back = open(file); // prove it opens and matches before we call it done
for (const k of Object.keys(data.counts)) if (back.counts[k] !== data.counts[k]) throw new Error('Check failed on ' + k);
console.log(`Backup written and checked: ${file} (${(fs.statSync(file).size / 1024).toFixed(0)} KB)\n${summary(data)}`);
