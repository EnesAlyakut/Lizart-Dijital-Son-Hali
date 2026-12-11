import 'server-only';
import { z } from 'zod';
import { checkFormToken, clientKey } from './auth';
import { rateLimit } from './data';
import { getLang } from './i18n-server';
import { pick, type Lang } from './i18n';
import { formsMsg } from './messages/forms';

export type FormState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> };
export const initialState: FormState = { ok: false, message: '' };

// İstenmeyen ileti kalıbı: üçten fazla bağlantı ya da HTML/forum bağlantı kodu. Gerçek ziyaretçi kendi sitesini yazabilsin diye tek tük bağlantı serbest.
export const looksLikeSpam = (text: string) => (text.match(/https?:\/\/|www\./gi)?.length ?? 0) > 3 || /<a\s|\[url[=\]]|\[link[=\]]/i.test(text);
if (process.env.NODE_ENV !== 'production') {
  console.assert(!looksLikeSpam('Sitemiz www.ornek.com, yenilemek istiyoruz.') && looksLikeSpam('<a href="x">ucuz</a>') && looksLikeSpam('[url=x]y[/url]') && looksLikeSpam('http://a http://b http://c www.d.com'), 'looksLikeSpam');
}

/**
 * Bot ve kötüye kullanım kontrolü: tuzak alan boş olmalı, form imzası geçerli olmalı (en az 2,5 sn sonra gönderim),
 * formda gerçek bir tıklama/tuş kaydı olmalı (_h; tarayıcısız gönderen botlarda yoktur), metin istenmeyen ileti kalıbına uymamalı,
 * hem ziyaretçi başına hem de tüm site için hız sınırı aşılmamalı.
 */
export async function guard(fd: FormData, bucket: string, limit = 5, windowSec = 600): Promise<string | null> {
  const m = pick(await getLang(), formsMsg);
  if (String(fd.get('website') || '')) return m.rejected;
  const token = String(fd.get('_t') || '');
  if (!checkFormToken(token)) return m.tokenExpired;
  if (String(fd.get('_h') || '') !== token.split('.')[0]) return m.rejected;
  if (looksLikeSpam([...fd.values()].filter((v) => typeof v === 'string').join('\n'))) return m.rejected;
  // Adres değiştirerek gelen toplu gönderime karşı site geneli sınır.
  if (!rateLimit(`${bucket}:all`, 40, 3600)) return m.rateLimited;
  if (!rateLimit(`${bucket}:${await clientKey()}`, limit, windowSec)) return m.rateLimited;
  return null;
}

/** zod hatalarını alan → mesaj sözlüğüne çevirir. */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) { const k = String(i.path[0] ?? '_'); if (!out[k]) out[k] = i.message; }
  return out;
}

/** Dile göre doğrulama kuralları. Eylem içinde: const { str, email, phone, consent } = rules(await getLang()). */
export function rules(lang: Lang) {
  const m = pick(lang, formsMsg);
  return {
    str: (max: number, label: string, required = true) =>
      required ? z.string().trim().min(1, m.required(label)).max(max, m.tooLong(label, max)) : z.string().trim().max(max, m.tooLong(label, max)),
    email: z.string().trim().max(160).email(m.invalidEmail),
    phone: (required: boolean) => z.string().trim().max(30).refine((v) => (!required && !v) || /^[+\d][\d\s().-]{6,}$/.test(v), required ? m.invalidPhoneRequired : m.invalidPhone),
    consent: z.literal('on', { message: m.consent }),
  };
}

// Türkçe kurallar (dil bilgisi olmayan eski çağrılar için).
export const { str, email, phone, consent } = rules('tr');
