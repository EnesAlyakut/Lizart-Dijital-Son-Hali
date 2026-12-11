import { activeProvider } from '@/lib/payments';
import { getOrderByCode, setOrderStatus } from '@/lib/data';

// Ödeme sağlayıcısının bildirim (webhook) adresi: /api/odeme/webhook
// Gerçek bir sağlayıcı bağlandığında, lib/payments.ts içindeki verify() isteğin imzasını doğrular.
// "paid" durumu yalnızca bu doğrulamadan sonra yazılır; yönetim panelinden elle verilemez.
export async function POST(req: Request) {
  const provider = activeProvider();
  if (!provider) return new Response('Ödeme sağlayıcısı yapılandırılmamış', { status: 503 });
  const v = await provider.verify(req);
  if (!v) return new Response('Doğrulanamadı', { status: 400 });
  const o = getOrderByCode(v.orderCode);
  if (!o) return new Response('Sipariş bulunamadı', { status: 404 });
  if (o.status === 'pending') setOrderStatus(o.id, v.status, { verified: true, ref: v.ref, by: provider.id });
  return Response.json({ ok: true });
}
