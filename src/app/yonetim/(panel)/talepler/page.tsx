import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { listLeads } from '@/lib/data';
import { formatDateTime } from '@/lib/format';
import { LEAD_STATUSES, type LeadStatus, type LeadType } from '@/lib/types';
import { AdminTitle, Badge } from '@/components/admin/ui';

export const metadata = { title: 'Mesajlar' };

type P = { searchParams: Promise<{ tur?: string; durum?: string }> };

export default async function Leads({ searchParams }: P) {
  await requireAdmin();
  const { tur, durum } = await searchParams;
  const type = tur === 'quote' || tur === 'contact' ? (tur as LeadType) : undefined;
  const status = LEAD_STATUSES.some((s) => s.id === durum) ? (durum as LeadStatus) : undefined;
  const leads = listLeads({ type, status });
  const q = (k: string, v?: string) => { const p = new URLSearchParams(); if (type && k !== 'tur') p.set('tur', type); if (status && k !== 'durum') p.set('durum', status); if (v) p.set(k, v); const s = p.toString(); return `/yonetim/talepler${s ? `?${s}` : ''}`; };
  const chip = (on: boolean) => `inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-semibold ${on ? 'border-ink bg-ink text-bg' : 'border-line bg-paper hover:border-ink'}`;
  return (
    <>
      <AdminTitle title="Mesajlar" />
      <p className="adm-sub -mt-5 mb-6">Teklif ve iletişim formlarından gelen tüm mesajlar burada. Yeni mesajlar yeşil çizgiyle işaretlenir.</p>
      <div className="mb-3 flex flex-wrap gap-2" aria-label="Tür">
        <Link className={chip(!type)} href={q('tur')}>Tümü</Link><Link className={chip(type === 'quote')} href={q('tur', 'quote')}>Teklif</Link><Link className={chip(type === 'contact')} href={q('tur', 'contact')}>İletişim</Link>
      </div>
      <div className="mb-6 flex flex-wrap gap-2" aria-label="Durum">
        <Link className={chip(!status)} href={q('durum')}>Her durum</Link>
        {LEAD_STATUSES.map((s) => <Link key={s.id} className={chip(status === s.id)} href={q('durum', s.id)}>{s.label}</Link>)}
      </div>
      {leads.length === 0 ? <p className="card p-8 text-muted">Bu filtreye uyan talep yok.</p> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[0.9375rem]">
            <thead className="bg-stone/60"><tr>{['Tarih', 'Ad', 'Tür', 'Hizmetler', 'Ek', 'Durum'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {leads.map((l) => (
                <tr key={l.id} className={`transition-colors hover:bg-stone/40 ${l.status === 'new' ? 'adm-msg-new font-semibold' : ''}`}>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                  <td className="px-4 py-3"><Link href={`/yonetim/talepler/${l.id}`} className="font-bold underline-offset-4 hover:underline">{l.name}</Link><span className="block text-sm text-muted">{l.email}</span></td>
                  <td className="px-4 py-3">{l.type === 'quote' ? 'Teklif' : 'İletişim'}</td>
                  <td className="px-4 py-3">{l.services.join(', ') || '—'}</td>
                  <td className="px-4 py-3">{l.fileName ? 'Var' : '—'}</td>
                  <td className="px-4 py-3"><Badge tone={l.status === 'new' ? 'red' : 'stone'}>{LEAD_STATUSES.find((s) => s.id === l.status)?.label}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
