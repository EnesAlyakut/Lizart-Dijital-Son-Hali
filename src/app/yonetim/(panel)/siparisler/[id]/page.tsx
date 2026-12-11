import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getOrderById, listOrderEvents } from '@/lib/data';
import { formatDateTime, formatPrice } from '@/lib/format';
import { ORDER_STATUSES } from '@/lib/types';
import { updateOrderAction } from '../../../actions';
import { AdminTitle, Flash, Panel, Select, Badge } from '@/components/admin/ui';

export const metadata = { title: 'Sipariş' };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> };

export default async function OrderAdmin({ params, searchParams }: P) {
  await requireAdmin();
  const o = getOrderById(Number((await params).id));
  if (!o) notFound();
  const { ok, hata } = await searchParams;
  const events = listOrderEvents(o.id);
  const manual = ORDER_STATUSES.filter((s) => ['pending', 'cancelled', 'refunded'].includes(s.id));
  return (
    <>
      <AdminTitle title={o.code} back={{ href: '/yonetim/siparisler', label: 'Siparişler' }} action={<span className="flex gap-2">{o.paymentMode === 'test' ? <Badge tone="dark">TEST</Badge> : <Badge>CANLI</Badge>}<Badge tone={o.status === 'paid' ? 'green' : 'stone'}>{ORDER_STATUSES.find((s) => s.id === o.status)?.label}</Badge></span>} />
      <Flash ok={ok} hata={hata} />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="grid content-start gap-6">
          <Panel title="Kalemler">
            <ul className="divide-y divide-line">{o.items.map((i, k) => <li key={k} className="flex justify-between gap-4 py-3"><span><strong>{i.name}</strong> × {i.qty}{i.extras.length > 0 && <span className="block text-sm text-muted">Ek: {i.extras.map((e) => `${e.name} (${formatPrice(e.priceCents)})`).join(', ')}</span>}</span><span>{formatPrice(i.lineCents, o.currency)}</span></li>)}</ul>
            <p className="flex justify-between border-t border-line pt-3 text-lg font-extrabold"><span>Toplam</span><span>{formatPrice(o.totalCents, o.currency)}</span></p>
          </Panel>
          <Panel title="Müşteri">
            <dl className="grid gap-3 sm:grid-cols-2">{[['Ad soyad', o.name], ['E-posta', o.email], ['Telefon', o.phone], ['Firma', o.company || '—'], ['Not', o.note || '—'], ['Ödeme referansı', o.paymentRef || '—'], ['Sağlayıcı', o.paymentProvider], ['Doğrulama', o.verifiedAt ? formatDateTime(o.verifiedAt) : 'Doğrulanmadı']].map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}</dl>
          </Panel>
          <Panel title="Geçmiş"><ol className="grid gap-2">{events.map((e, k) => <li key={k}><span className="font-semibold">{e.detail}</span> <span className="text-sm text-muted">{formatDateTime(e.createdAt)}</span></li>)}</ol></Panel>
        </div>
        <form action={updateOrderAction} className="grid content-start gap-5">
          <input type="hidden" name="id" value={o.id} />
          <Panel title="Durumu değiştir">
            <p className="text-sm text-ink-2">Bir siparişi “Ödendi” olarak yalnızca ödeme sağlayıcısının doğrulaması işaretleyebilir. Panelden iptal, iade ya da tekrar “Ödeme bekleniyor” durumu verebilirsiniz.</p>
            <Select name="status" label="Yeni durum" options={manual} defaultValue={manual.some((m) => m.id === o.status) ? o.status : 'cancelled'} />
            <button className="btn btn-dark" type="submit">Durumu güncelle</button>
          </Panel>
        </form>
      </div>
    </>
  );
}
