import type { DatabaseSync } from 'node:sqlite';
import { SERVICES_EN } from './services';
import { PACKAGES_EN } from './packages';
import { PROJECTS_EN } from './projects';
import { POSTS_EN } from './posts';
import { LEGAL_EN } from './legal';
import { SETTINGS_EN } from './settings';

// İngilizce başlangıç içeriğini veritabanına ekler. Yalnızca İngilizcesi hiç olmayan kayıtlara yazar;
// panelden girilmiş İngilizce metinlerin üzerine asla yazmaz. Her süreç açılışında bir kez çalışır.
export function applyEnglishSeed(d: DatabaseSync) {
  const tables: [string, Record<string, object>][] = [['services', SERVICES_EN], ['packages', PACKAGES_EN], ['projects', PROJECTS_EN], ['posts', POSTS_EN]];
  for (const [table, map] of tables) {
    for (const [slug, en] of Object.entries(map)) {
      const r = d.prepare(`SELECT id, data FROM ${table} WHERE slug = ?`).get(slug) as { id: number; data: string } | undefined;
      if (!r) continue;
      const data = JSON.parse(r.data);
      if (data.en) continue;
      d.prepare(`UPDATE ${table} SET data = ? WHERE id = ?`).run(JSON.stringify({ ...data, en }), r.id);
    }
  }
  const has = (key: string) => !!d.prepare('SELECT 1 FROM settings WHERE key = ?').get(key);
  const put = (key: string, v: unknown) => d.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(v));
  if (!has('en') && Object.keys(SETTINGS_EN).length) put('en', SETTINGS_EN);
  if (!has('legalEn') && Object.keys(LEGAL_EN).length) put('legalEn', LEGAL_EN);
}
