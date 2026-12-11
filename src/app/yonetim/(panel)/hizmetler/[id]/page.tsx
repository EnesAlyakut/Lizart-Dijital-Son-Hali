import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getServiceById } from '@/lib/data';
import { listImages } from '@/lib/media';
import { PROJECT_CATEGORIES, type Service } from '@/lib/types';
import { saveServiceAction, deleteServiceAction } from '../../../actions';
import { AdminTitle, Flash, Panel, Text, Area, Select, Check, ImageField, SeoFields, SaveBar } from '@/components/admin/ui';
import { joinLines, joinPairs } from '@/components/admin/EnFields';
import { LangTabs, EnField } from '@/components/admin/LangTabs';
import { progressOf, EN_FIELDS } from '@/lib/translation';

export const metadata = { title: 'Hizmet' };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string; dil?: string }> };
const EMPTY: Omit<Service, 'id'> = { slug: '', title: '', headline: '', short: '', benefit: '', scope: [], deliverables: [], process: [], faq: [], image: '', accent: '#93C572', projectCategory: 'web', sort: 10, published: false, seoTitle: '', seoDescription: '', ogImage: '' };

export default async function ServiceEdit({ params, searchParams }: P) {
  await requireAdmin();
  const { id } = await params;
  const s = id === 'yeni' ? EMPTY : getServiceById(Number(id));
  if (!s) notFound();
  const { ok, hata, dil } = await searchParams;
  const images = listImages();
  const sid = 'id' in s ? (s as Service).id : '';
  const process = (v?: Service['process']) => joinPairs(v, (p) => [p.title, p.text]);
  const faq = (v?: Service['faq']) => joinPairs(v, (f) => [f.q, f.a]);
  return (
    <>
      <AdminTitle title={s.title || 'Yeni hizmet'} back={{ href: '/yonetim/hizmetler', label: 'Hizmetler' }} />
      <Flash ok={ok} hata={hata} />
      <form action={saveServiceAction} className="grid gap-6">
        <input type="hidden" name="id" value={sid} />
        <LangTabs initial={dil === 'en' ? 'en' : 'tr'} progress={progressOf(s, s.en, EN_FIELDS.service)}
          note="Sitenin /en sürümünde görünür. Boş bıraktığınız alanlarda Türkçe metin gösterilir. Görsel, kategori, sıra ve yayın durumu iki dilde ortaktır."
          tr={<>
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Temel bilgiler">
                <Text name="title" label="Hizmet adı" defaultValue={s.title} required />
                <Text name="headline" label="Sayfa başlığı (H1)" defaultValue={s.headline} required />
                <Area name="short" label="Kısa açıklama (kartta görünür)" defaultValue={s.short} rows={3} required />
                <Area name="benefit" label="Müşteriye sağlanan fayda" defaultValue={s.benefit} rows={6} />
                <ImageField name="image" label="Görsel" defaultValue={s.image} images={images} />
                <Select name="projectCategory" label="İlgili proje kategorisi" options={PROJECT_CATEGORIES} defaultValue={s.projectCategory} />
                <div className="grid gap-4 sm:grid-cols-2"><Text name="sort" label="Sıra" type="number" defaultValue={s.sort} /><Check name="published" label="Yayında" defaultChecked={s.published} /></div>
              </Panel>
              <Panel title="İçerik">
                <Area name="scope" label="Hizmet kapsamı" defaultValue={s.scope.join('\n')} rows={6} hint="Her satıra bir madde." />
                <Area name="deliverables" label="Teslim edilecek çıktılar" defaultValue={s.deliverables.join('\n')} rows={5} hint="Her satıra bir madde." />
                <Area name="process" label="Çalışma süreci" defaultValue={process(s.process)} rows={5} hint="Her satır: Başlık | Açıklama" />
                <Area name="faq" label="Sık sorulan sorular" defaultValue={faq(s.faq)} rows={6} hint="Her satır: Soru | Cevap" />
              </Panel>
            </div>
            <SeoFields v={{ slug: s.slug, seoTitle: s.seoTitle, seoDescription: s.seoDescription, ogImage: s.ogImage }} images={images} />
          </>}
          en={<>
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Temel bilgiler">
                <EnField name="en_title" label="Hizmet adı" tr={s.title} defaultValue={s.en?.title} />
                <EnField name="en_headline" label="Sayfa başlığı (H1)" tr={s.headline} defaultValue={s.en?.headline} />
                <EnField name="en_short" label="Kısa açıklama" tr={s.short} defaultValue={s.en?.short} rows={3} />
                <EnField name="en_benefit" label="Müşteriye sağlanan fayda" tr={s.benefit} defaultValue={s.en?.benefit} rows={6} />
              </Panel>
              <Panel title="İçerik">
                <EnField name="en_scope" label="Hizmet kapsamı" tr={joinLines(s.scope)} defaultValue={joinLines(s.en?.scope)} rows={6} hint="Her satıra bir madde." />
                <EnField name="en_deliverables" label="Teslim edilecek çıktılar" tr={joinLines(s.deliverables)} defaultValue={joinLines(s.en?.deliverables)} rows={5} hint="Her satıra bir madde." />
                <EnField name="en_process" label="Çalışma süreci" tr={process(s.process)} defaultValue={process(s.en?.process)} rows={5} hint="Her satır: Başlık | Açıklama" />
                <EnField name="en_faq" label="Sık sorulan sorular" tr={faq(s.faq)} defaultValue={faq(s.en?.faq)} rows={6} hint="Her satır: Soru | Cevap" />
              </Panel>
            </div>
            <Panel title="SEO">
              <EnField name="en_slug" label="URL (kısa ad)" tr={s.slug} defaultValue={s.en?.slug} hint="Boş bırakırsanız İngilizce addan oluşur. Sitede: /en/services/…" />
              <EnField name="en_seoTitle" label="SEO başlığı" tr={s.seoTitle} defaultValue={s.en?.seoTitle} hint="En fazla 60–70 karakter. Boşsa sayfa başlığı kullanılır." />
              <EnField name="en_seoDescription" label="SEO açıklaması" tr={s.seoDescription} defaultValue={s.en?.seoDescription} rows={3} hint="En fazla 155–170 karakter." />
            </Panel>
          </>} />
        <SaveBar><button className="btn btn-red" type="submit">Kaydet</button></SaveBar>
      </form>
      {sid !== '' && (
        <form action={deleteServiceAction} className="mt-6"><input type="hidden" name="id" value={sid} /><details><summary className="cursor-pointer font-semibold text-red-ink">Hizmeti sil</summary><p className="mt-2 text-sm text-ink-2">Bu işlem geri alınamaz. Hizmeti gizlemek için “Yayında” işaretini kaldırmanız da yeterlidir.</p><button className="btn btn-line btn-sm mt-3" type="submit">Evet, kalıcı olarak sil</button></details></form>
      )}
    </>
  );
}
