import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { translationSummary, type TranslationItem } from '@/lib/data';
import { percent, status } from '@/lib/translation';
import { AdminTitle, Badge } from '@/components/admin/ui';

export const metadata = { title: 'Çeviriler' };

const STATUS = {
  tam: { label: 'Tamam', tone: 'green' },
  eksik: { label: 'Eksik', tone: 'red' },
  yok: { label: 'Çevrilmedi', tone: 'dark' },
} as const;

function Bar({ value, label }: { value: number; label: string }) {
  return (
    <span role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="block h-2 w-full overflow-hidden rounded-full bg-[#E3E6DE]">
      <span className="block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${value}%`, background: value === 100 ? '#93C572' : '#1C3329' }} />
    </span>
  );
}

function Row({ x }: { x: TranslationItem }) {
  const st = STATUS[status(x.progress)];
  const pct = percent(x.progress);
  return (
    <li className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_200px_auto] md:items-center">
      <div className="min-w-0">
        <p className="truncate font-bold" title={x.title}>{x.title || '(Başlıksız)'}</p>
        <p className="text-sm text-muted">{x.progress.total ? `${x.progress.done} / ${x.progress.total} alan çevrildi` : 'Çevrilecek alan yok'}</p>
      </div>
      <div className="flex items-center gap-3"><Bar value={pct} label={`${x.title} çeviri ilerlemesi`} /><span className="w-10 text-right text-sm font-bold tabular-nums">%{pct}</span></div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <Badge tone={st.tone}>{st.label}</Badge>
        {x.view && <a href={x.view} target="_blank" rel="noopener" className="btn btn-line btn-sm">Sitede gör (EN) <span aria-hidden="true">↗</span><span className="sr-only">(yeni sekmede açılır)</span></a>}
        <Link href={x.edit} className="btn btn-red btn-sm">İngilizcesini düzenle</Link>
      </div>
    </li>
  );
}

export default async function Translations({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  await requireAdmin();
  const onlyMissing = (await searchParams).filtre === 'eksik';
  const all = translationSummary();
  const done = all.reduce((n, x) => n + x.progress.done, 0), total = all.reduce((n, x) => n + x.progress.total, 0);
  const count = (s: keyof typeof STATUS) => all.filter((x) => status(x.progress) === s).length;
  const items = onlyMissing ? all.filter((x) => status(x.progress) !== 'tam') : all;
  const groups = [...new Set(all.map((x) => x.group))].map((g) => [g, items.filter((x) => x.group === g)] as const).filter(([, l]) => l.length);
  const overall = percent({ done, total });
  const filters = [['Tümü', '/yonetim/ceviriler', !onlyMissing, all.length], ['Eksik olanlar', '/yonetim/ceviriler?filtre=eksik', onlyMissing, all.length - count('tam')]] as const;
  return (
    <>
      <AdminTitle title="Çeviriler" />
      <p className="adm-sub -mt-5 mb-6">Sitenin İngilizce (/en) sürümünde hangi içeriklerin çevrildiğini buradan izleyin. Yalnızca Türkçesi dolu olan alanlar sayılır; boş bırakılan İngilizce alanlarda sitede Türkçe metin gösterilir. Blog yazıları farklıdır: İngilizce başlığı ve metni olmayan yazı İngilizce sitede hiç yayımlanmaz.</p>

      <section aria-label="Çeviri özeti" className="adm-card mb-6 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div>
          <p className="text-sm text-muted">Genel çeviri durumu</p>
          <p className="mt-1 text-4xl font-extrabold tabular-nums">%{overall}</p>
          <div className="mt-3 max-w-xl"><Bar value={overall} label="Genel çeviri ilerlemesi" /></div>
          <p className="mt-2 text-sm text-muted">{done} / {total} alan çevrildi</p>
        </div>
        <dl className="grid grid-cols-3 gap-3 text-center">
          {(['tam', 'eksik', 'yok'] as const).map((s) => (
            <div key={s} className="rounded-2xl bg-stone/60 px-4 py-3"><dt className="text-sm text-muted">{STATUS[s].label}</dt><dd className="text-2xl font-extrabold tabular-nums">{count(s)}</dd></div>
          ))}
        </dl>
      </section>

      <nav aria-label="Çeviri filtresi" className="mb-6 flex flex-wrap gap-2">
        {filters.map(([l, h, on, n]) => (
          <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={`btn btn-sm ${on ? 'btn-red' : 'btn-line'}`}>{l} <span className="tabular-nums opacity-70">({n})</span></Link>
        ))}
      </nav>

      {groups.length ? (
        <div className="grid gap-8">
          {groups.map(([g, list], gi) => {
            const inGroup = all.filter((x) => x.group === g);
            return (
              <section key={g} aria-labelledby={`ceviri-g${gi}`}>
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h2 id={`ceviri-g${gi}`} className="text-xl">{g}</h2>
                  <span className="text-sm text-muted">{inGroup.filter((x) => status(x.progress) === 'tam').length} / {inGroup.length} tamam</span>
                </div>
                <ul className="card divide-y divide-line">{list.map((x, i) => <Row key={`${x.edit}-${i}`} x={x} />)}</ul>
              </section>
            );
          })}
        </div>
      ) : (
        <p className="adm-card text-center"><strong>Tüm içerikler çevrildi.</strong><span className="mt-1 block text-sm text-muted">Eksik İngilizce alan kalmadı.</span></p>
      )}
    </>
  );
}
