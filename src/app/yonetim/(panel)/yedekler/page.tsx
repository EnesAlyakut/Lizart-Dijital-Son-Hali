import fs from 'node:fs';
import path from 'node:path';
import { requireAdmin } from '@/lib/auth';
import { db, DATA_DIR } from '@/lib/db';
import { listBackups } from '@/lib/backup';
import { formatDateTime } from '@/lib/format';
import { AdminTitle, Badge, Flash, Panel } from '@/components/admin/ui';
import { backupNowAction, restoreBackupAction } from './actions';

export const metadata = { title: 'Yedekler' };

const REASONS: Record<string, string> = { gunluk: 'Günlük otomatik', elle: 'Elle alınan', 'gocu-oncesi': 'Güncelleme öncesi', 'geri-yukleme-oncesi': 'Geri yükleme öncesi', 'yayin-oncesi': 'Yayın öncesi' };
const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB`);
const fileSize = (p: string) => (fs.existsSync(p) ? fs.statSync(p).size : 0);

function dbStats() {
  const d = db();
  const n = (sql: string) => (d.prepare(sql).get() as { n: number }).n;
  const main = path.join(DATA_DIR, 'lizart.db');
  const media = d.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(size), 0) AS bytes FROM media').get() as { n: number; bytes: number };
  return {
    bytes: fileSize(main) + fileSize(`${main}-wal`),
    version: (d.prepare('PRAGMA user_version').get() as { user_version: number }).user_version,
    integrity: (d.prepare('PRAGMA quick_check').get() as { quick_check: string }).quick_check /* hızlı denetim: her ziyarette tam tarama yapmaz */,
    media,
    counts: [
      ['Site yazısı', n('SELECT COUNT(*) AS n FROM ui_texts')],
      ['Referans', n('SELECT COUNT(*) AS n FROM refs')],
      ['Hizmet', n('SELECT COUNT(*) AS n FROM services')],
      ['Proje', n('SELECT COUNT(*) AS n FROM projects')],
      ['Paket', n('SELECT COUNT(*) AS n FROM packages')],
      ['Blog yazısı', n('SELECT COUNT(*) AS n FROM posts')],
    ] as const,
  };
}

export default async function BackupsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  await requireAdmin();
  const { ok, hata } = await searchParams;
  const s = dbStats();
  const backups = listBackups();
  const healthy = s.integrity === 'ok';
  return (
    <>
      <AdminTitle title="Yedekler" action={<form action={backupNowAction}><button className="btn btn-red btn-sm" type="submit">Şimdi yedek al</button></form>} />
      <Flash ok={ok} hata={hata} />
      <p className="mb-8 max-w-3xl text-muted">
        Her yedek tek bir dosyadır ve sitenin tüm içeriğini, görselleri ve site yazılarını kapsar. Teklif formundan gelen ekler (data/uploads) yedeğe dâhil değildir.
        Sistem her gün otomatik yedek alır; en son 20 yedek saklanır, daha eskileri silinir.
      </p>

      <Panel title="Veritabanı durumu">
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
          <div><dt className="text-sm text-muted">Dosya boyutu</dt><dd className="text-2xl font-extrabold tabular-nums">{size(s.bytes)}</dd></div>
          <div><dt className="text-sm text-muted">Şema sürümü</dt><dd className="text-2xl font-extrabold tabular-nums">{s.version}</dd></div>
          <div><dt className="text-sm text-muted">Bütünlük denetimi</dt><dd className="mt-1"><Badge tone={healthy ? 'green' : 'red'}>{healthy ? 'Sorun yok' : 'Sorun bulundu'}</Badge>{!healthy && <span className="mt-1 block text-sm">{s.integrity}</span>}</dd></div>
          <div><dt className="text-sm text-muted">Son yedek</dt><dd className="text-lg font-bold">{backups[0] ? formatDateTime(backups[0].createdAt) : 'Henüz yok'}</dd></div>
          <div><dt className="text-sm text-muted">Görsel</dt><dd className="text-lg font-bold tabular-nums">{s.media.n} <span className="text-sm font-normal text-muted">({size(s.media.bytes)})</span></dd></div>
          {s.counts.map(([label, v]) => <div key={label}><dt className="text-sm text-muted">{label}</dt><dd className="text-lg font-bold tabular-nums">{v}</dd></div>)}
        </dl>
      </Panel>

      <section className="mt-10" aria-labelledby="yedek-liste">
        <h2 id="yedek-liste" className="mb-4 text-xl">Kayıtlı yedekler <span className="text-base font-normal text-muted">({backups.length})</span></h2>
        <ul className="card divide-y divide-line">
          {backups.length ? backups.map((b) => (
            <li key={b.name} className="grid gap-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  <strong>{formatDateTime(b.createdAt)}</strong>
                  <span className="block text-sm text-muted">{REASONS[b.reason] ?? b.reason} · {size(b.size)}</span>
                </span>
                <a href={`/yonetim/yedek/${b.name}`} download className="btn btn-line btn-sm" aria-label={`${formatDateTime(b.createdAt)} yedeğini indir`}>İndir</a>
              </div>
              <details className="rounded-xl border border-line px-4 py-2">
                <summary className="cursor-pointer py-1 font-semibold">Geri yükle</summary>
                <form action={restoreBackupAction} className="grid gap-3 py-3">
                  <input type="hidden" name="name" value={b.name} />
                  <p role="note" className="text-sm">
                    Site bu yedeğin alındığı ana döner; sonrasında yapılan tüm değişiklikler (içerik, görseller, yazılar, mesajlar, siparişler) bu yedekteki hâliyle değiştirilir.
                    Güvenlik için geri yüklemeden önce şimdiki durumun yedeği otomatik olarak alınır.
                  </p>
                  <label className="flex min-h-11 items-start gap-3">
                    <input type="checkbox" name="onay" required className="mt-1 h-5 w-5 accent-[#93C572]" />
                    <span className="font-semibold">Anladım, bu yedeğe geri dönmek istiyorum.</span>
                  </label>
                  <div><button type="submit" className="btn btn-dark btn-sm">Bu yedeği geri yükle</button></div>
                </form>
              </details>
            </li>
          )) : <li className="p-4 text-muted">Henüz yedek yok. “Şimdi yedek al” ile ilk yedeği oluşturabilirsiniz.</li>}
        </ul>
      </section>
    </>
  );
}
