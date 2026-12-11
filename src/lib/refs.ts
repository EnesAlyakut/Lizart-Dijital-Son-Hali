import 'server-only';
import { db } from './db';
import type { RefGroup } from './references';

// Referans siteler veritabanındaki `refs` tablosunda. Ekran görüntüleri media tablosundaki görsellere adresle bağlanır.
export type RefItem = {
  id: number; slug: string; name: string; url: string; sector: string; sectorEn?: string; group: RefGroup;
  shots: { pc: string[]; mobil: string[] }; sort: number; published: boolean;
};
type Row = { id: number; slug: string; data: string; sort: number; published: number };
const toRef = (r: Row): RefItem => ({ ...JSON.parse(r.data), id: r.id, slug: r.slug, sort: r.sort, published: !!r.published });

export function listRefs(all = false): RefItem[] {
  return (db().prepare(`SELECT * FROM refs ${all ? '' : 'WHERE published = 1'} ORDER BY sort, id`).all() as Row[]).map(toRef);
}
export function getRefById(id: number): RefItem | null {
  const r = db().prepare('SELECT * FROM refs WHERE id = ?').get(id) as Row | undefined;
  return r ? toRef(r) : null;
}
export function refSlugTaken(slug: string, id?: number) {
  return !!db().prepare('SELECT 1 FROM refs WHERE slug = ? AND id != ?').get(slug, id ?? 0);
}
export function saveRef(r: Omit<RefItem, 'id'> & { id?: number }): number {
  const { id, slug, sort, published, ...rest } = r;
  const data = JSON.stringify(rest);
  if (id) {
    db().prepare('UPDATE refs SET slug = ?, data = ?, sort = ?, published = ? WHERE id = ?').run(slug, data, sort, published ? 1 : 0, id);
    return id;
  }
  return Number(db().prepare('INSERT INTO refs (slug, data, sort, published) VALUES (?, ?, ?, ?)').run(slug, data, sort, published ? 1 : 0).lastInsertRowid);
}
export const deleteRef = (id: number) => { db().prepare('DELETE FROM refs WHERE id = ?').run(id); };
