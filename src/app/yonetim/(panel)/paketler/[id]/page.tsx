import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getPackageById } from '@/lib/data';
import type { Package } from '@/lib/types';
import { savePackageAction, deletePackageAction } from '../../../actions';
import { AdminTitle, Flash, Panel, Text, Area, Select, Check, SaveBar } from '@/components/admin/ui';
import { joinLines } from '@/components/admin/EnFields';
import { LangTabs, EnField } from '@/components/admin/LangTabs';
import { progressOf, EN_FIELDS } from '@/lib/translation';

export const metadata = { title: 'Paket' };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string; dil?: string }> };
const EMPTY: Omit<Package, 'id'> = { slug: '', name: '', summary: '', features: [], priceCents: null, currency: 'TRY', saleMode: 'quote', delivery: '', revisions: '', extras: [], featured: false, sort: 10, published: false };
const tl = (c: number) => (c / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 });

export default async function PackageEdit({ params, searchParams }: P) {
  await requireAdmin();
  const { id } = await params;
  const p = id === 'yeni' ? EMPTY : getPackageById(Number(id));
  if (!p) notFound();
  const { ok, hata, dil } = await searchParams;
  const pid = 'id' in p ? (p as Package).id : '';
  return (
    <>
      <AdminTitle title={p.name || 'Yeni paket'} back={{ href: '/yonetim/paketler', label: 'Paketler' }} />
      <Flash ok={ok} hata={hata} />
      <form action={savePackageAction} className="grid gap-6">
        <input type="hidden" name="id" value={pid} />
        <LangTabs initial={dil === 'en' ? 'en' : 'tr'} progress={progressOf(p, p.en, EN_FIELDS.package)}
          note="Sitenin /en sürümünde görünür. Boş bıraktığınız alanlarda Türkçe metin gösterilir. Fiyat, satış durumu ve ek seçenekler iki dilde ortaktır."
          tr={
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Paket">
                <Text name="name" label="Paket adı" defaultValue={p.name} required />
                <Text name="slug" label="URL (kısa ad)" defaultValue={p.slug} hint="Boş bırakılırsa addan üretilir." />
                <Area name="summary" label="Kime uygun / kısa açıklama" defaultValue={p.summary} rows={3} />
                <Area name="features" label="Kapsam maddeleri" defaultValue={p.features.join('\n')} rows={6} hint="Her satıra bir madde." />
                <div className="grid gap-4 sm:grid-cols-2"><Text name="sort" label="Sıra" type="number" defaultValue={p.sort} /><div className="grid"><Check name="published" label="Yayında" defaultChecked={p.published} /><Check name="featured" label="Öne çıkan" defaultChecked={p.featured} /></div></div>
              </Panel>
              <Panel title="Satış">
                <Text name="price" label="Fiyat (TL, KDV hariç)" defaultValue={p.priceCents === null ? '' : tl(p.priceCents)} hint="Boş bırakırsanız sitede “Fiyat için teklif alın” görünür." />
                <Select name="saleMode" label="Satış durumu" defaultValue={p.saleMode} options={[{ id: 'quote', label: 'Teklif ile (Teklif Al düğmesi)' }, { id: 'buy', label: 'Satın alınabilir (Satın Al düğmesi, fiyat gerekli)' }]} />
                <Text name="delivery" label="Teslim kapsamı / süresi" defaultValue={p.delivery} />
                <Text name="revisions" label="Revize hakkı" defaultValue={p.revisions} />
                <Area name="extras" label="Ek seçenekler" defaultValue={p.extras.map((e) => `${e.name} | ${tl(e.priceCents)}`).join('\n')} rows={4} hint="Her satır: Seçenek adı | Fiyat (TL)" />
              </Panel>
            </div>
          }
          en={
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Paket">
                <EnField name="en_name" label="Paket adı" tr={p.name} defaultValue={p.en?.name} />
                <EnField name="en_summary" label="Kime uygun / kısa açıklama" tr={p.summary} defaultValue={p.en?.summary} rows={3} />
                <EnField name="en_features" label="Kapsam maddeleri" tr={joinLines(p.features)} defaultValue={joinLines(p.en?.features)} rows={6} hint="Her satıra bir madde." />
              </Panel>
              <Panel title="Satış">
                <EnField name="en_delivery" label="Teslim kapsamı / süresi" tr={p.delivery} defaultValue={p.en?.delivery} />
                <EnField name="en_revisions" label="Revize hakkı" tr={p.revisions} defaultValue={p.en?.revisions} />
              </Panel>
            </div>
          } />
        <SaveBar><button className="btn btn-red" type="submit">Kaydet</button></SaveBar>
      </form>
      {pid !== '' && <form action={deletePackageAction} className="mt-6"><input type="hidden" name="id" value={pid} /><details><summary className="cursor-pointer font-semibold text-red-ink">Paketi sil</summary><button className="btn btn-line btn-sm mt-3" type="submit">Evet, kalıcı olarak sil</button></details></form>}
    </>
  );
}
