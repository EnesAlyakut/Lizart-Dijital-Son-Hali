import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getLead } from '@/lib/data';
import { formatDateTime } from '@/lib/format';
import { LEAD_STATUSES } from '@/lib/types';
import { updateLeadAction } from '../../../actions';
import { AdminTitle, Flash, Panel, Select, Area, SaveBar } from '@/components/admin/ui';

export const metadata = { title: 'Talep' };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> };

export default async function LeadPage({ params, searchParams }: P) {
  await requireAdmin();
  const l = getLead(Number((await params).id));
  if (!l) notFound();
  const { ok, hata } = await searchParams;
  const subject = encodeURIComponent(`${l.type === 'quote' ? 'Teklif talebiniz' : 'Mesajınız'} hakkında | Lizart Dijital`);
  const body = encodeURIComponent(`Merhaba ${l.name},

Lizart Dijital'e ulaştığınız için teşekkür ederiz.

`);
  const tel = l.phone.replace(/[^\d+]/g, '');
  const wa = tel.replace(/^\+/, '').replace(/^0/, '90');
  const quick = (status: string, label: string) => (
    <form action={updateLeadAction}><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value={status} /><input type="hidden" name="note" value={l.note} /><button className={`btn btn-sm ${l.status === status ? 'btn-dark' : 'btn-line'}`} type="submit" aria-pressed={l.status === status}>{label}</button></form>
  );
  const rows: [string, string][] = [
    ['Tür', l.type === 'quote' ? 'Teklif' : 'İletişim'], ['Tarih', formatDateTime(l.createdAt)], ['Ad soyad', l.name], ['Firma', l.company || '—'],
    ['E-posta', l.email], ['Telefon', l.phone || '—'], ['Hizmetler', l.services.join(', ') || '—'], ['Bütçe', l.budget || '—'], ['Başlangıç', l.startTime || '—'],
  ];
  return (
    <>
      <AdminTitle title={l.name} back={{ href: '/yonetim/talepler', label: 'Mesajlar' }} />
      <div className="adm-card mb-6 flex flex-wrap items-center gap-2">
        <span className="mr-2 text-sm font-bold">Hızlı yanıt:</span>
        <a className="btn btn-red btn-sm" href={`mailto:${l.email}?subject=${subject}&body=${body}`}>E-posta ile yanıtla</a>
        {wa.length >= 10 && <a className="btn btn-line btn-sm" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
        {tel && <a className="btn btn-line btn-sm" href={`tel:${tel}`}>Ara</a>}
        <span className="mx-2 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
        <span className="mr-1 text-sm font-bold">Durum:</span>
        {quick('in_progress', 'Okundu')}{quick('answered', 'Yanıtlandı')}{quick('won', 'Kazanıldı')}{quick('closed', 'Kapat')}
      </div>
      <Flash ok={ok} hata={hata} />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Panel title={l.type === 'quote' ? 'Teklif talebi' : 'İletişim mesajı'}>
          <dl className="grid gap-3 sm:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="font-semibold break-words">{k === 'E-posta' ? <a className="underline" href={`mailto:${v}`}>{v}</a> : v}</dd></div>)}</dl>
          <div><p className="text-sm text-muted">Mesaj</p><p className="mt-1 whitespace-pre-wrap">{l.message}</p></div>
          {l.fileName && <p><a className="btn btn-line btn-sm" href={`/yonetim/dosya/${l.id}`}>Eki indir: {l.fileName}</a></p>}
        </Panel>
        <form action={updateLeadAction} className="grid content-start gap-5">
          <input type="hidden" name="id" value={l.id} />
          <Panel title="Durum">
            <Select name="status" label="Talep durumu" options={LEAD_STATUSES} defaultValue={l.status} />
            <Area name="note" label="İç not" defaultValue={l.note} hint="Yalnızca panelde görünür." />
          </Panel>
          <SaveBar><button className="btn btn-red" type="submit">Kaydet</button></SaveBar>
        </form>
      </div>
    </>
  );
}
