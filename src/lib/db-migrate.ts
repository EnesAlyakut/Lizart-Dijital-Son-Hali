import { slugify } from './format';
import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { MESSAGES } from './messages';
import { flattenMsg } from './i18n';
import { REFERENCES, refShot } from './references';

// ---------- Şema sürümleri (PRAGMA user_version) ----------
// Her sürüm bir kez, sırayla ve tek işlem içinde uygulanır. Var olan sürümler asla değiştirilmez; yeni değişiklik = yeni satır.
const MIGRATIONS: (string | ((d: DatabaseSync) => void))[] = [
  // 1: görseller, sabit site yazıları, referanslar
  `CREATE TABLE IF NOT EXISTS media (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     path TEXT NOT NULL UNIQUE CHECK (path GLOB 'img/*' OR path GLOB 'media/*'),
     mime TEXT NOT NULL CHECK (mime IN ('image/png','image/jpeg','image/webp','image/svg+xml','image/avif')),
     size INTEGER NOT NULL CHECK (size > 0),
     width INTEGER, height INTEGER,
     alt_tr TEXT NOT NULL DEFAULT '', alt_en TEXT NOT NULL DEFAULT '',
     sha256 TEXT NOT NULL,
     data BLOB NOT NULL,
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE INDEX IF NOT EXISTS media_created ON media(created_at);
   CREATE TABLE IF NOT EXISTS ui_texts (
     key TEXT PRIMARY KEY,
     tr TEXT NOT NULL DEFAULT '', en TEXT NOT NULL DEFAULT '',
     updated_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS refs (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     slug TEXT NOT NULL UNIQUE,
     data TEXT NOT NULL CHECK (json_valid(data)),
     sort INTEGER NOT NULL DEFAULT 0,
     published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0,1)));
   CREATE INDEX IF NOT EXISTS refs_sort ON refs(sort, id);`,
  // 2: üç yeni referans sona eklenir (yalnızca dolu veritabanında; boş kurulumda seedRefs tümünü ekler). Görselleri public/img/referanslar'dan içe aktarılır.
  `INSERT INTO refs (slug, data, sort, published) SELECT 'alfadentclinic', '{"name":"Alfadent Clinic","sector":"Diş kliniği","sectorEn":"Dental clinic","url":"https://www.alfadentclinic.com/","group":"saglik","shots":{"pc":["/img/referanslar/alfadentclinic-pc-1.jpg","/img/referanslar/alfadentclinic-pc-2.jpg"],"mobil":["/img/referanslar/alfadentclinic-mobil-1.jpg","/img/referanslar/alfadentclinic-mobil-2.jpg"]}}', (SELECT MAX(sort) + 10 FROM refs), 1 WHERE EXISTS (SELECT 1 FROM refs) AND NOT EXISTS (SELECT 1 FROM refs WHERE slug = 'alfadentclinic');
   INSERT INTO refs (slug, data, sort, published) SELECT 'urgendis', '{"name":"Ürgen Diş Polikliniği","sector":"Ağız ve diş sağlığı polikliniği","sectorEn":"Oral and dental health clinic","url":"https://urgendis.com/","group":"saglik","shots":{"pc":["/img/referanslar/urgendis-pc-1.jpg","/img/referanslar/urgendis-pc-2.jpg"],"mobil":["/img/referanslar/urgendis-mobil-1.jpg","/img/referanslar/urgendis-mobil-2.jpg"]}}', (SELECT MAX(sort) + 10 FROM refs), 1 WHERE EXISTS (SELECT 1 FROM refs) AND NOT EXISTS (SELECT 1 FROM refs WHERE slug = 'urgendis');
   INSERT INTO refs (slug, data, sort, published) SELECT 'itcdent', '{"name":"İTC Diş Kliniği","sector":"Diş kliniği","sectorEn":"Dental clinic","url":"https://itcdent.com/","group":"saglik","shots":{"pc":["/img/referanslar/itcdent-pc-1.jpg","/img/referanslar/itcdent-pc-2.jpg"],"mobil":["/img/referanslar/itcdent-mobil-1.jpg","/img/referanslar/itcdent-mobil-2.jpg"]}}', (SELECT MAX(sort) + 10 FROM refs), 1 WHERE EXISTS (SELECT 1 FROM refs) AND NOT EXISTS (SELECT 1 FROM refs WHERE slug = 'itcdent');`,
  // 3: İngilizce adı olan hizmet, proje ve yazılara İngilizce kısa ad (en.slug) İngilizce addan üretilir; sonradan panelden değiştirilebilir.
  (d) => {
    for (const [table, key] of [['services', 'title'], ['projects', 'title'], ['posts', 'title']] as const) {
      const rows = d.prepare(`SELECT id, slug, data FROM ${table}`).all() as { id: number; slug: string; data: string }[];
      const items = rows.map((r) => ({ ...r, json: JSON.parse(r.data) as { en?: Record<string, string> } }));
      const used = new Set(items.flatMap((x) => [x.slug, x.json.en?.slug ?? '']));
      for (const x of items) {
        const e = slugify(x.json.en?.[key] ?? '');
        if (!e || x.json.en!.slug || used.has(e)) continue;
        used.add(e);
        x.json.en!.slug = e;
        d.prepare(`UPDATE ${table} SET data = ? WHERE id = ?`).run(JSON.stringify(x.json), x.id);
      }
    }
  },
  // 4: referans görselleri yenilendi (v2), sıra "en iyiler başta" oldu, yeni referanslar eklendi. Boş kurulumda seedRefs aynısını yapar.
  // Panelden yüklenmiş (/media/...) görseller ve listede olmayan kayıtlar korunur.
  (d) => {
    const rows = d.prepare('SELECT slug, data FROM refs').all() as { slug: string; data: string }[];
    if (!rows.length) return;
    REFERENCES.forEach(({ slug, ...rest }, i) => {
      const old = rows.find((x) => x.slug === slug);
      const json = old ? (JSON.parse(old.data) as { shots?: { pc?: string[]; mobil?: string[] } }) : { ...rest, shots: {} };
      const keep = (list: string[] | undefined, kind: 'pc' | 'mobil') => (list?.[0]?.startsWith('/media/') ? [list[0]] : [refShot(slug, kind)]);
      json.shots = { pc: keep(json.shots?.pc, 'pc'), mobil: keep(json.shots?.mobil, 'mobil') };
      if (old) d.prepare('UPDATE refs SET data = ?, sort = ? WHERE slug = ?').run(JSON.stringify(json), (i + 1) * 10, slug);
      else d.prepare('INSERT INTO refs (slug, data, sort, published) VALUES (?, ?, ?, 1)').run(slug, JSON.stringify(json), (i + 1) * 10);
    });
  },
];
export const SCHEMA_VERSION = MIGRATIONS.length;

const nowIso = () => new Date().toISOString();

export function migrate(d: DatabaseSync) {
  const cur = (d.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  for (let v = cur; v < MIGRATIONS.length; v++) {
    d.exec('BEGIN');
    try { const m = MIGRATIONS[v]; if (typeof m === 'string') d.exec(m); else m(d); d.exec(`PRAGMA user_version = ${v + 1}`); d.exec('COMMIT'); }
    catch (e) { d.exec('ROLLBACK'); throw e; }
  }
}

// ---------- Görsel boyutu (PNG, JPEG, WebP başlıklarından; ek paket gerekmez) ----------
export function imageSize(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (i: number) => (b[i] << 8) | b[i + 1], le16 = (i: number) => b[i] | (b[i + 1] << 8), le24 = (i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
  if (b[0] === 0x89 && b[1] === 0x50) return { width: (u16(16) << 16) | u16(18), height: (u16(20) << 16) | u16(22) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], len = u16(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: u16(i + 5), width: u16(i + 7) };
      i += 2 + len;
    }
    return null;
  }
  if (b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) {
    const kind = String.fromCharCode(b[12], b[13], b[14], b[15]);
    if (kind === 'VP8X') return { width: le24(24) + 1, height: le24(27) + 1 };
    if (kind === 'VP8L') { const n = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24); return { width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1 }; }
    if (kind === 'VP8 ') return { width: le16(26) & 0x3fff, height: le16(28) & 0x3fff };
  }
  return null;
}
// Kendi kendini sınama: 1x1 PNG başlığı
if (process.env.NODE_ENV !== 'production') {
  const png = Buffer.from('89504e470d0a1a0a0000000d494844520000000300000002', 'hex');
  const s = imageSize(png);
  if (!s || s.width !== 3 || s.height !== 2) throw new Error('imageSize PNG hatalı');
}

export const MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', avif: 'image/avif' };

export function insertMedia(d: DatabaseSync, p: { path: string; data: Uint8Array; altTr?: string; altEn?: string }) {
  const ext = p.path.split('.').pop()!.toLowerCase();
  const dim = imageSize(p.data);
  const t = nowIso();
  d.prepare(`INSERT INTO media (path, mime, size, width, height, alt_tr, alt_en, sha256, data, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(path) DO UPDATE SET mime=excluded.mime, size=excluded.size, width=excluded.width, height=excluded.height,
               sha256=excluded.sha256, data=excluded.data, updated_at=excluded.updated_at`)
    .run(p.path, MIME[ext], p.data.byteLength, dim?.width ?? null, dim?.height ?? null, p.altTr ?? '', p.altEn ?? '',
      crypto.createHash('sha256').update(p.data).digest('hex'), p.data, t, t);
}

// ---------- Tohumlama: eksik olanı ekler, var olanın üzerine yazmaz ----------
// public/img altındaki görseller ve public/og.png veritabanına alınır (adresleri aynı kalır: /img/...).
export function importPublicImages(d: DatabaseSync) {
  const root = path.join(/* turbopackIgnore: true */ process.cwd(), 'public');
  const files: string[] = [];
  const walk = (dir: string) => { if (!fs.existsSync(dir)) return; for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) walk(f); else if (/\.(png|jpe?g|webp|svg|avif)$/i.test(e.name)) files.push(f); } };
  walk(path.join(root, 'img'));
  if (!files.length) return 0;
  const has = d.prepare('SELECT 1 FROM media WHERE path = ?');
  let n = 0;
  d.exec('BEGIN');
  try {
    for (const f of files) {
      const rel = path.relative(root, f).split(path.sep).join('/');
      if (has.get(rel)) continue;
      insertMedia(d, { path: rel, data: fs.readFileSync(f) });
      n++;
    }
    d.exec('COMMIT');
  } catch (e) { d.exec('ROLLBACK'); throw e; }
  return n;
}

// Sabit site yazıları: koddaki her metin bir satır olur; panelden değiştirilen satırlara dokunulmaz.
export function seedUiTexts(d: DatabaseSync) {
  const ins = d.prepare('INSERT OR IGNORE INTO ui_texts (key, tr, en, updated_at) VALUES (?, ?, ?, ?)');
  const t = nowIso();
  d.exec('BEGIN');
  try { for (const [id, m] of Object.entries(MESSAGES)) for (const r of flattenMsg(id, m)) ins.run(r.key, r.tr, r.en, t); d.exec('COMMIT'); }
  catch (e) { d.exec('ROLLBACK'); throw e; }
}

// Referanslar: koddaki ilk liste tabloya aktarılır (tablo boşsa).
export function seedRefs(d: DatabaseSync) {
  if ((d.prepare('SELECT COUNT(*) AS n FROM refs').get() as { n: number }).n) return;
  const ins = d.prepare('INSERT INTO refs (slug, data, sort, published) VALUES (?, ?, ?, 1)');
  d.exec('BEGIN');
  try {
    REFERENCES.forEach((r, i) => {
      const { slug, ...rest } = r;
      ins.run(slug, JSON.stringify({ ...rest, shots: { pc: [refShot(slug, 'pc')], mobil: [refShot(slug, 'mobil')] } }), (i + 1) * 10);
    });
    d.exec('COMMIT');
  } catch (e) { d.exec('ROLLBACK'); throw e; }
}

// ---------- Yedekleme ----------
export const BACKUP_KEEP = 20;
export function backupDir(dataDir: string) { return path.join(dataDir, 'backups'); }

/** Tutarlı bir kopya alır (VACUUM INTO; çalışan veritabanını kilitlemeden). Eski yedekler BACKUP_KEEP sayısına indirilir. */
export function backupWith(d: DatabaseSync, dataDir: string, reason: string): string {
  const dir = backupDir(dataDir);
  fs.mkdirSync(dir, { recursive: true });
  const stamp = nowIso().replace(/[:.]/g, '-').replace('T', '_').slice(0, 19);
  const name = `lizart-${stamp}-${reason.replace(/[^a-z0-9-]/gi, '').slice(0, 24) || 'yedek'}.db`;
  const file = path.join(dir, name);
  d.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
  const all = fs.readdirSync(dir).filter((f) => /^lizart-.*\.db$/.test(f)).sort();
  for (const old of all.slice(0, Math.max(0, all.length - BACKUP_KEEP))) fs.rmSync(path.join(dir, old), { force: true });
  return name;
}

/** Son yedek 24 saatten eskiyse yeni bir günlük yedek alır. */
export function maybeDailyBackup(d: DatabaseSync, dataDir: string) {
  const dir = backupDir(dataDir);
  const latest = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^lizart-.*\.db$/.test(f)).map((f) => fs.statSync(path.join(dir, f)).mtimeMs).sort().pop() : 0;
  if (!latest || Date.now() - latest > 24 * 3600 * 1000) backupWith(d, dataDir, 'gunluk');
}
