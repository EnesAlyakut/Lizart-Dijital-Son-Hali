// Çeviri ilerlemesi: Türkçesi dolu olan çevrilebilir alanlardan kaçının İngilizcesi girilmiş?
// Panelde sekme rozetleri ve Çeviriler sayfası bu yardımcıyı kullanır.
import type { Service, Package, Project, Post } from './types';

export type Progress = { done: number; total: number };

const filled = (v: unknown) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null);

export function progressOf(tr: object, en: object | undefined, fields: readonly string[]): Progress {
  const t = tr as Record<string, unknown>, e = (en ?? {}) as Record<string, unknown>;
  const need = fields.filter((f) => filled(t[f]));
  return { done: need.filter((f) => filled(e[f])).length, total: need.length };
}

export const percent = (p: Progress) => (p.total ? Math.round((p.done / p.total) * 100) : 100);
export const status = (p: Progress): 'tam' | 'eksik' | 'yok' => (p.done >= p.total ? 'tam' : p.done === 0 ? 'yok' : 'eksik');

// Her içerik türünün çevrilebilir alanları (types.ts içindeki `en` tanımlarıyla aynı).
export const EN_FIELDS = {
  service: ['title', 'headline', 'short', 'benefit', 'scope', 'deliverables', 'process', 'faq', 'seoTitle', 'seoDescription'] as const satisfies readonly (keyof Service)[],
  package: ['name', 'summary', 'features', 'delivery', 'revisions'] as const satisfies readonly (keyof Package)[],
  project: ['title', 'summary', 'body', 'goal', 'approach', 'outputs', 'seoTitle', 'seoDescription'] as const satisfies readonly (keyof Project)[],
  post: ['title', 'category', 'excerpt', 'body', 'focusKeyword', 'seoTitle', 'seoDescription'] as const satisfies readonly (keyof Post)[],
  about: ['title', 'lead', 'body', 'values'] as const,
  legal: ['title', 'body'] as const,
  ref: ['sector'] as const, // İngilizcesi sectorEn alanında
};

// Kendi kendini sınama: boş Türkçe alan sayılmaz, dolu İngilizce sayılır.
if (process.env.NODE_ENV !== 'production') {
  const p = progressOf({ a: 'x', b: '', c: ['1'] }, { a: 'y', c: [] }, ['a', 'b', 'c']);
  if (p.done !== 1 || p.total !== 2) throw new Error('progressOf hatalı');
}
