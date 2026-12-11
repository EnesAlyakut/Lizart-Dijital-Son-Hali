import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs';
import nodePath from 'node:path';
import { db } from './db';
import { insertMedia, MIME } from './db-migrate';

// Tüm site görselleri veritabanındaki `media` tablosunda tutulur.
// Adresler: yerleşik görseller /img/<yol>, panelden yüklenenler /media/<ad>. Kayıt yolu baştaki "/" olmadan saklanır.
export type MediaItem = { id: number; path: string; url: string; mime: string; size: number; width: number | null; height: number | null; altTr: string; altEn: string; sha256: string; createdAt: string; updatedAt: string };
type Row = { id: number; path: string; mime: string; size: number; width: number | null; height: number | null; alt_tr: string; alt_en: string; sha256: string; created_at: string; updated_at: string };
const META = 'id, path, mime, size, width, height, alt_tr, alt_en, sha256, created_at, updated_at';
const toItem = (r: Row): MediaItem => ({ id: r.id, path: r.path, url: `/${r.path}`, mime: r.mime, size: r.size, width: r.width, height: r.height, altTr: r.alt_tr, altEn: r.alt_en, sha256: r.sha256, createdAt: r.created_at, updatedAt: r.updated_at });

/** Görsel listesi (veri olmadan). prefix: 'media/' yüklenenler, 'img/' yerleşikler. */
export function listMedia(prefix?: 'img/' | 'media/'): MediaItem[] {
  const rows = (prefix
    ? db().prepare(`SELECT ${META} FROM media WHERE path GLOB ? ORDER BY created_at DESC, id DESC`).all(`${prefix}*`)
    : db().prepare(`SELECT ${META} FROM media ORDER BY created_at DESC, id DESC`).all()) as Row[];
  return rows.map(toItem);
}

/** Panelde seçilebilecek görsel adresleri: önce yüklenenler, sonra yerleşik fotoğraflar. */
export function listImages(): string[] {
  return listMedia().filter((m) => m.mime !== 'image/svg+xml').map((m) => m.url)
    .sort((a, b) => Number(b.startsWith('/media/')) - Number(a.startsWith('/media/')));
}

export function getMediaMeta(path: string): MediaItem | null {
  const r = db().prepare(`SELECT ${META} FROM media WHERE path = ?`).get(path) as Row | undefined;
  return r ? toItem(r) : null;
}

/** Görselin baytları ve sunum bilgileri (route handler kullanır). */
export function getMediaFile(path: string): { data: Uint8Array; mime: string; sha256: string; updatedAt: string } | null {
  const r = db().prepare('SELECT data, mime, sha256, updated_at FROM media WHERE path = ?').get(path) as { data: Uint8Array; mime: string; sha256: string; updated_at: string } | undefined;
  return r ? { data: r.data, mime: r.mime, sha256: r.sha256, updatedAt: r.updated_at } : null;
}

/** Yeni yüklenen görseli kaydeder: media/<rastgele>.<uzantı>. Uzantı dosyanın içeriğinden belirlenmiş olmalı. */
export function addUploadedMedia(data: Uint8Array, ext: 'png' | 'jpg' | 'webp', alt: { tr?: string; en?: string } = {}): MediaItem {
  if (!MIME[ext]) throw new Error('Desteklenmeyen görsel türü.');
  const path = `media/${crypto.randomBytes(16).toString('hex')}.${ext}`;
  insertMedia(db(), { path, data, altTr: alt.tr, altEn: alt.en });
  return getMediaMeta(path)!;
}

/** Var olan bir görselin içeriğini değiştirir (adres aynı kalır; sitede kullanılan her yer yenilenir). */
export function replaceMediaData(path: string, data: Uint8Array) {
  if (!getMediaMeta(path)) throw new Error('Görsel bulunamadı.');
  insertMedia(db(), { path, data });
  // Adres aynı kaldığı için optimize edilmiş eski kopyalar silinir; yoksa 30 günlük önbellek eskisini gösterirdi.
  fs.rmSync(nodePath.join(/* turbopackIgnore: true */ process.cwd(), '.next', 'cache', 'images'), { recursive: true, force: true });
}

export function updateMediaAlt(path: string, altTr: string, altEn: string) {
  db().prepare('UPDATE media SET alt_tr = ?, alt_en = ?, updated_at = ? WHERE path = ?').run(altTr.slice(0, 300), altEn.slice(0, 300), new Date().toISOString(), path);
}

// Yalnızca kodda adı geçen görseller (veritabanında görünmez). Kodda yeni bir /img/ adresi eklenirse buraya da yazın.
const CODE_USES: Record<string, string> = {
  'img/marka/logo.png': 'Site logosu',
  'img/marka/logo-koyu-zemin.png': 'Logo (koyu zemin)',
  'img/foto/web-detay.webp': 'Hizmet detay görseli: web-ve-e-ticaret; görseli boş proje varsayılanı',
  'img/foto/seo-detay.webp': 'Hizmet detay görseli: seo',
  'img/foto/reklam-detay.webp': 'Hizmet detay görseli: meta-reklam-yonetimi',
  'img/foto/video-kamera.webp': 'Hizmet detay görseli: video-cekimi',
  'img/foto/kurgu-renk.webp': 'Hizmet detay görseli: video-kurgu',
  'img/foto/basili-detay.webp': 'Hizmet detay görseli: grafik-tasarim',
  'img/foto/uygulama-detay.webp': 'Hizmet detay görseli: mobil-uygulama',
  'img/foto/web-hero.webp': 'Görseli boş bırakılan kayıtlar için varsayılan',
  'img/foto/studyo.webp': 'Hakkımızda varsayılan görseli',
};

/** Görselin sitede nerede kullanıldığı: içerik tabloları, ayarlar, referanslar ve kodda sabit görseller taranır. */
export function mediaUsage(path: string): string[] {
  const url = `/${path}`;
  const like = `%${url.replace(/[%_]/g, (c) => `\\${c}`)}%`;
  const hits: string[] = CODE_USES[path] ? [`Kod: ${CODE_USES[path]}`] : [];
  const scan = (table: string, label: string, col = 'data', key = 'slug') => {
    for (const r of db().prepare(`SELECT ${key} AS k FROM ${table} WHERE ${col} LIKE ? ESCAPE '\\'`).all(like) as { k: string }[]) hits.push(`${label}: ${r.k}`);
  };
  scan('services', 'Hizmet'); scan('packages', 'Paket'); scan('projects', 'Proje'); scan('posts', 'Blog'); scan('refs', 'Referans');
  scan('settings', 'Ayar', 'value', 'key');
  return hits;
}

/** Görseli siler. Sitede kullanılıyorsa silmez ve kullanıldığı yerleri döndürür. */
export function deleteMedia(path: string): { ok: true } | { usedIn: string[] } {
  const usedIn = mediaUsage(path);
  if (usedIn.length) return { usedIn };
  db().prepare('DELETE FROM media WHERE path = ?').run(path);
  return { ok: true };
}
