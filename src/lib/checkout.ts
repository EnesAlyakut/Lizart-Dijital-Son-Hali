import 'server-only';
import { z } from 'zod';
import { getPackage, isPurchasable } from './data';
import { localize, type Lang } from './i18n';
import type { OrderItem } from './types';

export const cartSchema = z.array(z.object({ slug: z.string().max(80), extras: z.array(z.string().max(40)).max(10), qty: z.number().int().min(1).max(10) })).max(20);

export type ResolvedItem = OrderItem & { features: string[]; delivery: string; revisions: string };

/** Sepet satırlarını veritabanındaki güncel fiyatlarla yeniden hesaplar. Satılamayan ürünleri ayırır.
 *  `lang` yalnızca görüntülenecek adları seçer; siparişe kaydedilen satırlar Türkçe ('tr') hesaplanır. */
export function resolveCart(raw: unknown, lang: Lang = 'tr'): { items: ResolvedItem[]; dropped: string[]; currency: string } {
  const parsed = cartSchema.safeParse(raw);
  if (!parsed.success) return { items: [], dropped: [], currency: 'TRY' };
  const items: ResolvedItem[] = [];
  const dropped: string[] = [];
  for (const line of parsed.data) {
    const found = getPackage(line.slug);
    const p = found && localize(found, lang);
    if (!p || !isPurchasable(p)) { dropped.push(p?.name ?? line.slug); continue; }
    // Ek seçenekler ve fiyatları her zaman asıl kayıttan alınır; yalnızca adı dile göre gelir.
    const extras = found.extras.filter((e) => line.extras.includes(e.id)).map((e) => ({ ...e, name: p.extras.find((x) => x.id === e.id)?.name ?? e.name }));
    const unitCents = p.priceCents! + extras.reduce((n, e) => n + e.priceCents, 0);
    items.push({ slug: p.slug, name: p.name, unitCents, extras, qty: line.qty, lineCents: unitCents * line.qty, features: p.features, delivery: p.delivery, revisions: p.revisions });
  }
  return { items, dropped, currency: 'TRY' };
}

/** Kayıtlı (Türkçe) sipariş satırını görüntülemek için paketin güncel çevirisiyle adlandırır; tutarlar değişmez. */
export function localizeOrderItem<T extends Pick<OrderItem, 'slug' | 'name' | 'extras'>>(item: T, lang: Lang): T {
  const found = lang === 'tr' ? undefined : getPackage(item.slug);
  if (!found) return item;
  const p = localize(found, lang);
  return { ...item, name: p.name, extras: item.extras.map((e) => ({ ...e, name: p.extras.find((x) => x.id === e.id)?.name ?? e.name })) };
}
