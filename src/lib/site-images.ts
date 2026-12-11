import 'server-only';
import { getSettings } from './data';

// Hizmet sayfalarındaki sabit fotoğraflar (veritabanında değil, kodda). Canlı önizlemeden değiştirilince settings.imageMap ile yönlendirilir.
export const SERVICE_IMAGES: Record<string, string> = {
  'web-ve-e-ticaret': '/img/foto/web-detay.webp',
  seo: '/img/foto/seo-detay.webp',
  'meta-reklam-yonetimi': '/img/foto/reklam-detay.webp',
  'video-cekimi': '/img/foto/video-kamera.webp',
  'video-kurgu': '/img/foto/kurgu-renk.webp',
  'grafik-tasarim': '/img/foto/basili-detay.webp',
  'mobil-uygulama': '/img/foto/uygulama-detay.webp',
};

/** Koddaki görselin panelden seçilmiş yerine geçeni (yoksa kendisi). */
export const imgOverride = (src: string) => getSettings().imageMap?.[src] ?? src;
