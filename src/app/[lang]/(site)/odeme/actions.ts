'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { createOrder } from '@/lib/data';
import { resolveCart } from '@/lib/checkout';
import { activeProvider } from '@/lib/payments';
import { SITE_URL } from '@/lib/site';
import { guard, fieldErrors, rules, type FormState } from '@/lib/forms';
import type { Lang } from '@/lib/i18n';
import { getLang } from '@/lib/i18n-server';
import { localePath, pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';

const schema = (m: typeof commerceMsg.tr, lang: Lang) => {
  const { str, email, phone, consent } = rules(lang);
  return z.object({
  name: str(120, m.name),
  email,
  phone: phone(true),
  company: str(160, m.company, false),
  note: str(2000, m.noteShort, false),
  terms: consent,
});
};

export async function placeOrder(_: FormState, fd: FormData): Promise<FormState> {
  const lang = await getLang();
  const m = pick(lang, commerceMsg);
  const values = Object.fromEntries(['name', 'email', 'phone', 'company', 'note'].map((k) => [k, String(fd.get(k) ?? '')]));
  const blocked = await guard(fd, 'order', 8, 600);
  if (blocked) return { ok: false, message: blocked, values };
  const parsed = schema(m, lang).safeParse({ ...values, terms: fd.get('terms') });
  if (!parsed.success) return { ok: false, message: m.checkFields, errors: fieldErrors(parsed.error), values };

  let lines: unknown = [];
  try { lines = JSON.parse(String(fd.get('cart') || '[]')); } catch { /* boş sepet */ }
  // Fiyatlar istemciden alınmaz; veritabanından yeniden hesaplanır. Sipariş satırları Türkçe kaydedilir.
  const { items, dropped } = resolveCart(lines);
  if (!items.length) return { ok: false, message: m.noItems, values };
  if (dropped.length) return { ok: false, message: m.droppedErr((lang === 'tr' ? dropped : resolveCart(lines, lang).dropped).join(', ')), values };

  const provider = activeProvider();
  if (!provider) return { ok: false, message: m.noProvider, values };

  const d = parsed.data;
  const order = createOrder({
    name: d.name, email: d.email, phone: d.phone, company: d.company, note: d.note,
    items: items.map(({ slug, name, unitCents, extras, qty, lineCents }) => ({ slug, name, unitCents, extras, qty, lineCents })),
    currency: 'TRY', paymentProvider: provider.id, paymentMode: provider.mode,
  });
  const { redirectUrl } = await provider.createCheckout(order, SITE_URL);
  // Site içi dönüş adresleri (/odeme/test/...) dile göre öneklenir; dış ödeme sayfası adresleri olduğu gibi kalır.
  redirect(localePath(lang, redirectUrl));
}
