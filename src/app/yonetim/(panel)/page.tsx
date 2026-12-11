import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { dashboardCounts, listLeads, listOrders, translationSummary } from '@/lib/data';
import { percent, status } from '@/lib/translation';
import { formatDateTime, formatPrice } from '@/lib/format';
import { LEAD_STATUSES, ORDER_STATUSES } from '@/lib/types';
import { AdminTitle, Badge } from '@/components/admin/ui';
import { CountUp } from '@/components/admin/CountUp';

export const metadata = { title: 'Özet' };

export default async function Dashboard() {
  await requireAdmin();
  const c = dashboardCounts();
  const leads = listLeads().slice(0, 5);
  const orders = listOrders().slice(0, 5);
  const tr = translationSummary();
  const trPct = percent({ done: tr.reduce((n, x) => n + x.progress.done, 0), total: tr.reduce((n, x) => n + x.progress.total, 0) });
  const trMissing = tr.filter((x) => status(x.progress) !== 'tam').length;
  const stats = [['Yeni mesaj', c.newLeads, '/yonetim/talepler?durum=new'], ['Toplam mesaj', c.leads, '/yonetim/talepler'], ['Sipariş', c.orders, '/yonetim/siparisler'], ['Ödenen sipariş', c.paidOrders, '/yonetim/siparisler'], ['Taslak yazı', c.drafts, '/yonetim/blog']] as const;
  const content = [['Hizmet', c.services, '/yonetim/hizmetler', ''], ['Proje', c.projects, '/yonetim/projeler', `${c.solutions} hizmet alanı`], ['Referans', c.refs, '/yonetim/referanslar', ''], ['Paket', c.packages, '/yonetim/paketler', ''], ['Blog yazısı', c.posts, '/yonetim/blog', '']] as const;
  return (
    <>
      <AdminTitle title="Hoş geldiniz" action={<div className="flex flex-wrap gap-2"><Link href="/yonetim/blog/yeni" className="btn btn-red btn-sm">+ Yeni blog yazısı</Link><Link href="/yonetim/ana-sayfa" className="btn btn-line btn-sm">Siteyi düzenle</Link></div>} />
      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map(([l, n, h]) => <Link key={l} href={h} className="adm-card adm-stat hover:-translate-y-0.5"><p className="text-sm text-muted">{l}</p><p className="mt-1 text-3xl font-extrabold"><CountUp to={n} /></p></Link>)}
      </div>
      <h2 className="mb-3 mt-6 text-sm font-bold text-muted">İçerik</h2>
      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {content.map(([l, n, h, sub]) => <Link key={l} href={h} className="adm-card adm-stat hover:-translate-y-0.5"><p className="text-sm text-muted">{l}</p><p className="mt-1 text-3xl font-extrabold"><CountUp to={n} /></p>{sub && <p className="text-sm text-muted">{sub}</p>}</Link>)}
      </div>
      <Link href={trMissing ? '/yonetim/ceviriler?filtre=eksik' : '/yonetim/ceviriler'} className="adm-card adm-stat mt-3 grid gap-3 hover:-translate-y-0.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-6">
        <span><span className="block text-sm text-muted">Çeviri durumu (EN)</span><span className="block text-3xl font-extrabold tabular-nums">%{trPct}</span></span>
        <span role="progressbar" aria-valuenow={trPct} aria-valuemin={0} aria-valuemax={100} aria-label="Genel çeviri ilerlemesi" className="block h-2 overflow-hidden rounded-full bg-[#E3E6DE]"><span className="block h-full rounded-full" style={{ width: `${trPct}%`, background: trPct === 100 ? '#93C572' : '#1C3329' }} /></span>
        <span className="text-sm font-semibold">{trMissing ? `${trMissing} içeriğin çevirisi eksik →` :'Tüm içerikler çevrildi →'}</span>
      </Link>
      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between"><h2 className="text-xl">Son mesajlar</h2><Link href="/yonetim/talepler" className="link text-sm">Tümü</Link></div>
          <ul className="card divide-y divide-line">
            {leads.length ? leads.map((l) => (
              <li key={l.id}><Link href={`/yonetim/talepler/${l.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-stone/50">
                <span><strong>{l.name}</strong><span className="block text-sm text-muted">{l.type === 'quote' ? 'Teklif' : 'İletişim'} · {formatDateTime(l.createdAt)}</span></span>
                <Badge tone={l.status === 'new' ? 'red' : 'stone'}>{LEAD_STATUSES.find((s) => s.id === l.status)?.label}</Badge>
              </Link></li>
            )) : <li className="p-4 text-muted">Henüz talep yok.</li>}
          </ul>
        </section>
        <section>
          <div className="mb-4 flex items-center justify-between"><h2 className="text-xl">Son siparişler</h2><Link href="/yonetim/siparisler" className="link text-sm">Tümü</Link></div>
          <ul className="card divide-y divide-line">
            {orders.length ? orders.map((o) => (
              <li key={o.id}><Link href={`/yonetim/siparisler/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-stone/50">
                <span><strong>{o.code}</strong><span className="block text-sm text-muted">{o.name} · {formatPrice(o.totalCents, o.currency)}</span></span>
                <span className="flex gap-2">{o.paymentMode === 'test' && <Badge tone="dark">TEST</Badge>}<Badge tone={o.status === 'paid' ? 'green' : 'stone'}>{ORDER_STATUSES.find((s) => s.id === o.status)?.label}</Badge></span>
              </Link></li>
            )) : <li className="p-4 text-muted">Henüz sipariş yok.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
