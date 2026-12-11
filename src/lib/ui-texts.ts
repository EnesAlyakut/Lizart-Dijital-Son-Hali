import 'server-only';
import { db, now } from './db';
import { MESSAGES, MESSAGE_GROUPS } from './messages';
import { flattenMsg, setTextOverrides, type TextOverrides } from './i18n';

// Sabit site yazıları veritabanından okunur. Kodla aynı olan satırlar gönderilmez (istemciye yalnızca farklar gider).
type Row = { key: string; tr: string; en: string; updated_at: string };
const g = globalThis as unknown as { __lzTexts?: { v: number; map: TextOverrides | null } };
// Sürüm zamanla başlar: sunucu yeniden başlasa da istemcideki eski önbellekle karışmaz.
const state = (g.__lzTexts ??= { v: Date.now(), map: null });

const DEFAULTS = new Map(Object.entries(MESSAGES).flatMap(([id, m]) => flattenMsg(id, m).map((r) => [r.key, r] as const)));

function load(): TextOverrides {
  if (state.map) return state.map;
  const map: TextOverrides = {};
  for (const r of db().prepare('SELECT key, tr, en FROM ui_texts').all() as Row[]) {
    const def = DEFAULTS.get(r.key);
    if (!def) continue; // kodda artık olmayan anahtar
    const o: { tr?: string; en?: string } = {};
    if (r.tr && r.tr !== def.tr) o.tr = r.tr;
    if (r.en && r.en !== def.en) o.en = r.en;
    if (o.tr !== undefined || o.en !== undefined) map[r.key] = o;
  }
  return (state.map = map);
}

// Sunucu tarafında pick() bu kaynağı kullanır (bu dosya i18n-server.ts tarafından yüklenir).
setTextOverrides(load, () => state.v);

/** Sayfa düzeninden istemciye aktarılacak farklar ve sürüm. */
export const textOverrides = () => ({ map: load(), version: state.v });

/** Panel düzenleyicisi için tüm yazılar, gruplarıyla. */
export function listUiTexts() {
  const rows = new Map((db().prepare('SELECT key, tr, en, updated_at FROM ui_texts').all() as Row[]).map((r) => [r.key, r]));
  return Object.entries(MESSAGES).map(([id, m]) => ({
    id, title: MESSAGE_GROUPS[id as keyof typeof MESSAGES],
    items: flattenMsg(id, m).map((d) => {
      const r = rows.get(d.key);
      return { key: d.key, tr: r?.tr || d.tr, en: r?.en || d.en, defTr: d.tr, defEn: d.en, updatedAt: r?.updated_at ?? null };
    }),
  }));
}

/** Bir yazıyı kaydeder. Boş değer o dilde varsayılana döner. Bilinmeyen anahtar reddedilir. */
export function saveUiText(key: string, tr: string, en: string) {
  const def = DEFAULTS.get(key);
  if (!def) throw new Error('Bilinmeyen yazı anahtarı.');
  db().prepare('INSERT INTO ui_texts (key, tr, en, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET tr = excluded.tr, en = excluded.en, updated_at = excluded.updated_at')
    .run(key, tr.trim() || def.tr, en.trim() || def.en, now());
  state.map = null; state.v++;
}

export function resetUiText(key: string) {
  const def = DEFAULTS.get(key);
  if (!def) throw new Error('Bilinmeyen yazı anahtarı.');
  saveUiText(key, def.tr, def.en);
}
