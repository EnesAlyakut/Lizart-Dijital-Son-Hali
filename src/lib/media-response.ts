import 'server-only';
import { getMediaFile, getMediaMeta } from './media';

// Veritabanındaki görseli HTTP yanıtı olarak verir. ETag önce yalnızca kayıt bilgisiyle denetlenir;
// değişmeyen görselde (304) baytlar hiç okunmaz. Panelden değiştirilen görsel aynı adreste kaldığı için
// max-age bir saatte tutulur; süre dolunca tarayıcı eskisini gösterip arkada ucuz bir 304 ile yeniler.
export function mediaResponse(req: Request, path: string): Response {
  const meta = getMediaMeta(path);
  if (!meta) return new Response('Bulunamadı', { status: 404 });
  const etag = `"${meta.sha256.slice(0, 32)}"`;
  const headers: Record<string, string> = {
    'Content-Type': meta.mime,
    ETag: etag,
    'Last-Modified': new Date(meta.updatedAt).toUTCString(),
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=604800',
    'X-Content-Type-Options': 'nosniff',
  };
  // SVG içinde betik çalışmasın
  if (meta.mime === 'image/svg+xml') headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
  const f = getMediaFile(path);
  if (!f) return new Response('Bulunamadı', { status: 404 });
  return new Response(new Uint8Array(f.data), { headers });
}
