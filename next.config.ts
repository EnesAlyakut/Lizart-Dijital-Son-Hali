import type { NextConfig } from "next";

// Güvenlik başlıkları. 'unsafe-inline' betikler: kök düzendeki tek seferlik giriş betiği (INTRO_ONCE) ve Next'in satır içi betikleri için.
// shortcut: script-src 'unsafe-inline' içerir; ileride nonce/hash'e geçilerek sıkılaştırılabilir.
// HSTS (Strict-Transport-Security) bilerek yok: alan adında HTTPS doğrulandıktan sonra
// { key: "Strict-Transport-Security", value: "max-age=31536000" } eklenmeli (includeSubDomains yalnızca tüm alt alan adları HTTPS ise).
function securityHeaders() {
  const dev = process.env.NODE_ENV !== "production";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`, // geliştirmede hızlı yenileme eval kullanır
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:", // panel https:// görsel adreslerine izin veriyor
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws: wss:" : ""}`,
    "frame-src 'self' https://www.google.com https://maps.google.com", // iletişim sayfasındaki harita
    "frame-ancestors 'self'", // paneldeki canlı önizleme siteyi aynı kökenden iframe ile açar
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
  return [
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Content-Security-Policy", value: csp },
  ];
}

const nextConfig: NextConfig = {
  // İçerik yönetim panelinden değiştiği için sayfalar istek anında üretilir (önceki önbellek modeli).
  cacheComponents: false,
  poweredByHeader: false,
  serverExternalPackages: [],
  // Veritabanı, yedekler ve teslim dosyaları derleme çıktısına (dosya izleme) alınmaz; veriler DATA_DIR'de çalışma anında okunur.
  outputFileTracingExcludes: { "/*": ["./data/**/*", "./teslim/**/*"] },
  experimental: { serverActions: { bodySizeLimit: "12mb" }, staleTimes: { dynamic: 30 }, inlineCss: true },
  // minimumCacheTTL ılımlı tutulur: panelde değiştirilen görsel aynı adreste kalır, optimize kopyası en geç 4 saatte yenilenir.
  // Yalnızca WebP: AVIF'e dönüştürmek paylaşımlı sunucuda görsel başına 1-2 sn sürüyordu (ilk ziyaret yavaştı).
  // Az sayıda boyut = daha az dönüştürme, daha çok önbellek isabeti. Önbellek 30 gün; panelde görsel
  // "Değiştir"le güncellenince replaceMediaData önbelleği temizler (adres aynı kalır).
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 2592000,
    deviceSizes: [640, 828, 1080, 1280, 1920],
    imageSizes: [64, 128, 256, 384],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders() }];
  },
};

export default nextConfig;
