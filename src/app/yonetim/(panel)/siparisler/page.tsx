import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { listOrders } from '@/lib/data';
import { formatDateTime, formatPrice } from '@/lib/format';
import { ORDER_STATUSES } from '@/lib/types';
import { AdminTitle, Badge } from '@/components/admin/ui';

export const metadata = { title: 'Siparişler' };

export default async function Orders() {
  await requireAdmin();
  const orders = listOrders();
  return (
    <>
      <AdminTitle title="Siparişler" />
      <p className="mb-6 max-w-[60em] text-ink-2"><strong>TEST</strong> etiketli siparişler test ödeme sağlayıcısıyla oluşturulmuştur; gerçek tahsilat yoktur. “Ödeme doğrulandı” yalnızca ödeme sağlayıcısı onay verdiğinde görünür.</p>
      {orders.length === 0 ? <p className="card p-8 text-muted">Henüz sipariş yok.</p> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[0.9375rem]">
            <thead className="bg-stone/60"><tr>{['Tarih', 'Kod', 'Müşteri', 'Tutar', 'Mod', 'Durum'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-stone/40">
                  <td className="whitespace-nowrap px-4 py-3">{formatDateTime(o.createdAt)}</td>
                  <td className="px-4 py-3"><Link className="font-bold hover:underline" href={`/yonetim/siparisler/${o.id}`}>{o.code}</Link></td>
                  <td className="px-4 py-3">{o.name}<span className="block text-sm text-muted">{o.email}</span></td>
                  <td className="px-4 py-3">{formatPrice(o.totalCents, o.currency)}</td>
                  <td className="px-4 py-3">{o.paymentMode === 'test' ? <Badge tone="dark">TEST</Badge> : <Badge>CANLI</Badge>}</td>
                  <td className="px-4 py-3"><Badge tone={o.status === 'paid' ? 'green' : o.status === 'failed' ? 'red' : 'stone'}>{ORDER_STATUSES.find((s) => s.id === o.status)?.label}</Badge>{o.verifiedAt && <span className="mt-1 block text-xs text-muted">Ödeme doğrulandı</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
