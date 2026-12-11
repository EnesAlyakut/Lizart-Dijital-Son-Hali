import { mediaResponse } from '@/lib/media-response';

// Yerleşik site görselleri: /img/<klasör>/<dosya> veritabanından sunulur.
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const rel = path.join('/');
  if (!/^[\w./-]+\.(png|jpe?g|webp|svg|avif)$/i.test(rel) || rel.includes('..')) return new Response('Bulunamadı', { status: 404 });
  return mediaResponse(req, `img/${rel}`);
}
