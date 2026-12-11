import 'server-only';
import crypto from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, now } from './db';
import { rateLimit } from './data';

// Yönetici oturumu: e-posta ve şifre ortam değişkenlerinden okunur, oturum kimliği veritabanında tutulur.
const COOKIE = 'lz_admin';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 gün

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET en az 32 karakter olmalı (.env.local).');
  return s;
}
const sign = (v: string) => crypto.createHmac('sha256', secret()).update(v).digest('base64url');
const safeEqual = (a: string, b: string) => {
  const x = crypto.createHash('sha256').update(a).digest();
  const y = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(x, y);
};

export async function clientKey() {
  const h = await headers();
  const xff = (h.get('x-forwarded-for') || '').split(',').map((v) => v.trim()).filter(Boolean);
  // X-Real-IP güvenilen ters vekil sunucu tarafından üzerine yazılır; XFF'nin son değeri en yakın vekilin (ya da Next'in) eklediğidir.
  // İlk XFF değeri istemcinin uydurabileceği bir değerdir, kullanılmaz.
  const ip = h.get('x-real-ip')?.trim() || xff[xff.length - 1] || 'local';
  // Ara sıra bir günden eski hız sınırı kayıtlarını sil; tablo sınırsız büyümesin (her istekte gerekmez).
  if (Math.random() < 0.01) db().prepare('DELETE FROM rate_limits WHERE window_start < ?').run(Math.floor(Date.now() / 1000) - 86400);
  return crypto.createHash('sha256').update(`${ip}|${secret()}`).digest('base64url').slice(0, 24);
}

/** Giriş denemesi. Başarılıysa oturum çerezi yazılır. */
export async function login(email: string, password: string): Promise<'ok' | 'invalid' | 'limited' | 'unconfigured'> {
  const E = process.env.ADMIN_EMAIL, P = process.env.ADMIN_PASSWORD;
  if (!E || !P || P.length < 12) return 'unconfigured';
  // IP'den bağımsız genel sınır: sahte IP başlıklarıyla sınırsız deneme yapılamaz.
  if (!rateLimit('login:all', 30, 15 * 60) || !rateLimit(`login:${await clientKey()}`, 8, 15 * 60)) return 'limited';
  const ok = safeEqual(email.trim().toLowerCase(), E.trim().toLowerCase()) && safeEqual(password, P);
  if (!ok) return 'invalid';
  db().prepare('DELETE FROM sessions WHERE expires_at < ?').run(now()); // süresi dolmuş oturumları temizle
  const id = crypto.randomBytes(32).toString('base64url');
  db().prepare('INSERT INTO sessions (id, created_at, expires_at) VALUES (?, ?, ?)').run(id, now(), new Date(Date.now() + MAX_AGE * 1000).toISOString());
  (await cookies()).set(COOKIE, `${id}.${sign(id)}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE });
  return 'ok';
}

export async function logout() {
  const c = await cookies();
  const v = c.get(COOKIE)?.value;
  if (v) db().prepare('DELETE FROM sessions WHERE id = ?').run(v.split('.')[0]);
  c.delete(COOKIE);
}

// cache(): düzen ve sayfa aynı istekte kontrol ettiğinde veritabanına bir kez gidilir.
export const isAdmin = cache(async (): Promise<boolean> => {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [id, sig] = v.split('.');
  if (!id || !sig || !safeEqual(sig, sign(id))) return false;
  const row = db().prepare('SELECT expires_at FROM sessions WHERE id = ?').get(id) as { expires_at: string } | undefined;
  return !!row && row.expires_at > now();
});

/** Sunucu bileşenlerinde ve eylemlerde yetki kontrolü. Yetkisizse giriş sayfasına yönlendirir. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/yonetim/giris');
}

/* ---------- Form kötüye kullanım önlemleri ---------- */
// Formun ne zaman açıldığını imzalı bir değerle taşırız; çok hızlı gönderimler (bot) reddedilir.
export function formToken() {
  const t = Date.now().toString();
  return `${t}.${sign(`form:${t}`)}`;
}
export function checkFormToken(token: string, minMs = 2500, maxMs = 1000 * 60 * 60 * 6) {
  const [t, s] = (token || '').split('.');
  if (!t || !s || !safeEqual(s, sign(`form:${t}`))) return false;
  const age = Date.now() - Number(t);
  return age >= minMs && age <= maxMs;
}
