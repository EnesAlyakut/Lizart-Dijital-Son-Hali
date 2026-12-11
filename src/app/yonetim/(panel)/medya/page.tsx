import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { getMediaMeta, listMedia, mediaUsage, type MediaItem } from '@/lib/media';
import { uploadMediaAction, saveAltAction, replaceMediaAction, deleteMediaAction } from './actions';
import { AdminTitle, Badge, Flash, Panel } from '@/components/admin/ui';
import { FormPending } from '@/components/admin/FormPending';
import { MediaGrid } from '@/components/admin/MediaGrid';
import { CopyButton, MediaDelete } from '@/components/admin/MediaTools';

export const metadata = { title: 'Medya' };

const TABS = [{ id: 'tumu', label: 'Tümü' }, { id: 'yuklenen', label: 'Yüklenenler' }, { id: 'yerlesik', label: 'Yerleşik' }] as const;
type Tab = (typeof TABS)[number]['id'];
const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`);
const dims = (m: MediaItem) => (m.width && m.height ? `${m.width}×${m.height}` : '—');
const isBuiltin = (m: MediaItem) => m.path.startsWith('img/');
const typeLabel = (m: MediaItem) => m.mime.replace('image/', '').replace('svg+xml', 'svg').toUpperCase();
const href = (p: Record<string, string>) => `/yonetim/medya?${new URLSearchParams(p)}`;

export default async function MediaAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string; tur?: string; sec?: string }> }) {
  await requireAdmin();
  const { ok, hata, tur: rawTur, sec } = await searchParams;
  const tur: Tab = TABS.some((t) => t.id === rawTur) ? (rawTur as Tab) : 'tumu';
  const all = listMedia();
  const counts: Record<Tab, number> = { tumu: all.length, yuklenen: all.filter((m) => !isBuiltin(m)).length, yerlesik: all.filter(isBuiltin).length };
  const items = tur === 'tumu' ? all : all.filter((m) => isBuiltin(m) === (tur === 'yerlesik'));
  const total = all.reduce((n, m) => n + m.size, 0);
  const cur = sec ? getMediaMeta(sec) : null;
  const usage = cur ? mediaUsage(cur.path) : [];
  const tabQ: Record<string, string> = tur === 'tumu' ? {} : { tur };

  return (
    <>
      <AdminTitle title="Medya" />
      <p className="adm-sub -mt-4 mb-6">Sitedeki tüm görseller veritabanında saklanır ve yedeklerle birlikte korunur. Bir görseli değiştirdiğinizde adresi aynı kalır; kullanıldığı her yer kendiliğinden yenilenir.</p>
      <Flash ok={ok} hata={hata} />

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {([['Toplam görsel', String(counts.tumu)], ['Yüklenen', String(counts.yuklenen)], ['Yerleşik', String(counts.yerlesik)], ['Toplam boyut', fmtSize(total)]] as const).map(([l, v]) => (
          <div key={l} className="adm-card adm-stat"><p className="text-sm text-muted">{l}</p><p className="mt-1 text-3xl font-extrabold tabular-nums">{v}</p></div>
        ))}
      </div>

      <form action={uploadMediaAction} className="mb-8">
        <Panel title="Görsel yükle">
          <div className="field">
            <label htmlFor="m-files">Görseller</label>
            <input id="m-files" name="files" type="file" accept="image/png,image/jpeg,image/webp" multiple required className="input" aria-describedby="m-hint" />
            <p id="m-hint" className="hint">PNG, JPG ya da WEBP; her biri en fazla 5 MB, tek seferde toplam 12 MB. Birden fazla dosya seçebilirsiniz.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="field"><label htmlFor="m-alt-tr">Açıklama (TR) <span className="font-normal text-muted">(isteğe bağlı)</span></label><input id="m-alt-tr" name="altTr" maxLength={300} className="input" placeholder="Görselde ne var?" /></div>
            <div className="field"><label htmlFor="m-alt-en">Açıklama (EN) <span className="font-normal text-muted">(isteğe bağlı)</span></label><input id="m-alt-en" name="altEn" maxLength={300} className="input" placeholder="What is in the image?" /></div>
          </div>
          <p className="hint -mt-2">Açıklama, seçilen tüm görsellere uygulanır; ekran okuyucular ve arama motorları için kullanılır.</p>
          <div className="relative flex flex-wrap gap-3 pt-1"><FormPending><button className="btn btn-red" type="submit">Yükle</button></FormPending></div>
        </Panel>
      </form>

      <nav aria-label="Görsel türü" className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.id} href={href(t.id === 'tumu' ? {} : { tur: t.id })} aria-current={t.id === tur ? 'page' : undefined}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors ${t.id === tur ? 'border-[#1C3329] bg-[#1C3329] text-[#E7EFE3]' : 'border-[#E3E6DE] bg-white hover:bg-[#EEF5E8]'}`}>
            {t.label}<span className="tabular-nums opacity-70">{counts[t.id]}</span>
          </Link>
        ))}
      </nav>

      <div className={`grid items-start gap-6 ${cur ? 'xl:grid-cols-[minmax(0,1fr)_400px]' : ''}`}>
        {cur && (
          <section id="detay" aria-labelledby="detay-h" className="adm-card grid scroll-mt-6 gap-5 xl:sticky xl:top-6 xl:order-2">
            <div className="flex items-start justify-between gap-3">
              <h2 id="detay-h" className="min-w-0 break-all text-lg">{cur.path.split('/').pop()}</h2>
              <Link href={href(tabQ)} className="adm-tool inline-flex shrink-0 items-center" aria-label="Ayrıntıları kapat">Kapat</Link>
            </div>
            <div className="overflow-hidden rounded-xl border border-[#E3E6DE] bg-[repeating-conic-gradient(#F1F4EC_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${cur.url}?v=${cur.sha256.slice(0, 8)}`} alt={cur.altTr} className="mx-auto max-h-72 w-auto object-contain" />
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted">Tür</dt><dd className="flex flex-wrap items-center gap-2">{typeLabel(cur)} {isBuiltin(cur) ? <Badge tone="dark">Yerleşik</Badge> : <Badge tone="green">Yüklenen</Badge>}</dd>
              <dt className="text-muted">Boyut</dt><dd>{dims(cur)} · {fmtSize(cur.size)}</dd>
              <dt className="text-muted">Güncellendi</dt><dd>{new Date(cur.updatedAt).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
            </dl>
            <div className="field">
              <label htmlFor="m-url">Adres</label>
              <input id="m-url" readOnly value={cur.url} className="input font-mono text-sm" />
              <div className="flex flex-wrap items-center gap-3"><CopyButton text={cur.url} /><a href={cur.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-muted hover:text-ink">Yeni sekmede aç ↗</a></div>
            </div>

            <form action={saveAltAction} className="grid gap-3 border-t border-line pt-5">
              <input type="hidden" name="path" value={cur.path} />
              <h3 className="font-bold">Açıklama (alt metin)</h3>
              <div className="field"><label htmlFor="d-alt-tr">Türkçe</label><input id="d-alt-tr" name="altTr" maxLength={300} defaultValue={cur.altTr} className="input" /></div>
              <div className="field"><label htmlFor="d-alt-en">İngilizce</label><input id="d-alt-en" name="altEn" maxLength={300} defaultValue={cur.altEn} className="input" /></div>
              <div className="relative flex flex-wrap gap-3 pt-1"><FormPending><button type="submit" className="btn btn-red btn-sm">Açıklamaları kaydet</button></FormPending></div>
            </form>

            {cur.mime !== 'image/svg+xml' && cur.mime !== 'image/avif' && (
              <form action={replaceMediaAction} className="grid gap-3 border-t border-line pt-5">
                <input type="hidden" name="path" value={cur.path} />
                <h3 className="font-bold">Değiştir</h3>
                <div className="field">
                  <label htmlFor="d-file">Yeni görsel ({typeLabel(cur)})</label>
                  <input id="d-file" name="file" type="file" accept={cur.mime} required className="input" aria-describedby="d-file-h" />
                  <p id="d-file-h" className="hint">Adres aynı kalır; kullanıldığı her yerde yeni görsel görünür. Aynı türde, en fazla 5 MB.</p>
                </div>
                <div className="relative flex flex-wrap gap-3 pt-1"><FormPending><button type="submit" className="btn btn-line btn-sm">Değiştir</button></FormPending></div>
              </form>
            )}

            <div className="grid gap-3 border-t border-line pt-5">
              <h3 className="font-bold">Kullanıldığı yerler</h3>
              {usage.length ? (
                <ul className="grid gap-1 text-sm">{usage.map((u) => <li key={u} className="rounded-lg bg-[#F1F4EC] px-3 py-1.5">{u}</li>)}</ul>
              ) : <p className="text-sm text-muted">İçeriklerde, ayarlarda ve referanslarda kullanılmıyor.</p>}
              {usage.length ? (
                <p className="text-sm text-muted">Kullanımdaki görsel silinemez. Önce bu yerlerde başka bir görsel seçin ya da yukarıdan içeriğini değiştirin.</p>
              ) : (
                <>
                  {isBuiltin(cur) && <p className="rounded-lg border border-[#F2C7C2] bg-[#FBE9E7] px-3 py-2 text-sm text-[#8C1D18]">Bu yerleşik bir görsel; site kodu da kullanıyor olabilir. Silmek yerine değiştirmeniz önerilir.</p>}
                  <div><MediaDelete path={cur.path} builtin={isBuiltin(cur)} action={deleteMediaAction} /></div>
                </>
              )}
            </div>
          </section>
        )}
        {sec && !cur && <p role="alert" className="adm-flash adm-flash--err"><span aria-hidden="true">!</span>Seçilen görsel bulunamadı.</p>}

        <MediaGrid selected={cur?.path} items={items.map((m) => ({
          path: m.path, url: `${m.url}?v=${m.sha256.slice(0, 8)}`, href: `${href({ ...tabQ, sec: m.path })}#detay`, alt: m.altTr || m.altEn,
          dims: dims(m), size: fmtSize(m.size), builtin: isBuiltin(m),
        }))} />
      </div>
    </>
  );
}
