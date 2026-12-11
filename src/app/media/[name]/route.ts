import { mediaResponse } from '@/lib/media-response';

// Panelden yüklenen site görselleri: /media/<rastgele-ad>.<uzantı>, veritabanından sunulur.
export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9]{32}\.(png|jpg|jpeg|webp)$/.test(name)) return new Response('Bulunamadı', { status: 404 });
  return mediaResponse(req, `media/${name}`);
}
