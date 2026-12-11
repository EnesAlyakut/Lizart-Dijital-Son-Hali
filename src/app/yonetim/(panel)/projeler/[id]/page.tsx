import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getProjectById } from '@/lib/data';
import { listImages } from '@/lib/media';
import { PROJECT_CATEGORIES, type Project } from '@/lib/types';
import { saveProjectAction, deleteProjectAction } from '../../../actions';
import { AdminTitle, Flash, Panel, Text, Area, Select, Check, ImageField, SeoFields, SaveBar } from '@/components/admin/ui';
import { joinLines } from '@/components/admin/EnFields';
import { LangTabs, EnField } from '@/components/admin/LangTabs';
import { progressOf, EN_FIELDS } from '@/lib/translation';

export const metadata = { title: 'Proje' };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string; dil?: string }> };
const EMPTY: Omit<Project, 'id'> = { slug: '', title: '', category: 'web', summary: '', body: '', goal: '', approach: '', outputs: [], image: '', isConcept: true, sort: 10, published: false, seoTitle: '', seoDescription: '', ogImage: '' };

export default async function ProjectEdit({ params, searchParams }: P) {
  await requireAdmin();
  const { id } = await params;
  const p = id === 'yeni' ? EMPTY : getProjectById(Number(id));
  if (!p) notFound();
  const { ok, hata, dil } = await searchParams;
  const images = listImages();
  const pid = 'id' in p ? (p as Project).id : '';
  const BODY_HINT = 'Paragrafları boş satırla ayırın; ara başlık için satıra “## ” ile başlayın.';
  return (
    <>
      <AdminTitle title={p.title || 'Yeni proje'} back={{ href: '/yonetim/projeler', label: 'Projeler' }} />
      <Flash ok={ok} hata={hata} />
      <form action={saveProjectAction} className="grid gap-6">
        <input type="hidden" name="id" value={pid} />
        <LangTabs initial={dil === 'en' ? 'en' : 'tr'} progress={progressOf(p, p.en, EN_FIELDS.project)}
          note="Sitenin /en sürümünde görünür. Boş bıraktığınız alanlarda Türkçe metin gösterilir. Görsel, kategori, sıra ve yayın durumu iki dilde ortaktır."
          tr={<>
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Proje">
                <Text name="title" label="Proje adı" defaultValue={p.title} required />
                <Select name="category" label="Kategori" options={PROJECT_CATEGORIES} defaultValue={p.category} />
                <Area name="summary" label="Kısa açıklama" defaultValue={p.summary} rows={3} />
                <ImageField name="image" label="Kapak görseli" defaultValue={p.image} images={images} />
                <Check name="isConcept" label="Konsept çalışma" defaultChecked={p.isConcept} hint="Gerçek müşteri işi değilse işaretli bırakın. Gerçek işler yalnızca müşterinin izniyle yayımlanmalı." />
                <Check name="isSolution" label="Hizmet alanı" defaultChecked={p.isSolution} hint="Bir müşteri projesi değil, sunduğunuz bir hizmeti anlatıyorsa işaretleyin. Kartta “Hizmet alanı” etiketi görünür." />
                <div className="grid gap-4 sm:grid-cols-2"><Text name="sort" label="Sıra" type="number" defaultValue={p.sort} /><Check name="published" label="Yayında" defaultChecked={p.published} /></div>
              </Panel>
              <Panel title="İçerik">
                <Area name="goal" label="Hedef" defaultValue={p.goal} rows={3} />
                <Area name="approach" label="Yaklaşım" defaultValue={p.approach} rows={3} />
                <Area name="outputs" label="Çıktılar" defaultValue={p.outputs.join('\n')} rows={4} hint="Her satıra bir madde." />
                <Area name="body" label="Ayrıntılı metin" defaultValue={p.body} rows={6} hint={BODY_HINT} />
              </Panel>
            </div>
            <SeoFields v={{ slug: p.slug, seoTitle: p.seoTitle, seoDescription: p.seoDescription, ogImage: p.ogImage }} images={images} />
          </>}
          en={<>
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Proje">
                <EnField name="en_title" label="Proje adı" tr={p.title} defaultValue={p.en?.title} />
                <EnField name="en_summary" label="Kısa açıklama" tr={p.summary} defaultValue={p.en?.summary} rows={3} />
              </Panel>
              <Panel title="İçerik">
                <EnField name="en_goal" label="Hedef" tr={p.goal} defaultValue={p.en?.goal} rows={3} />
                <EnField name="en_approach" label="Yaklaşım" tr={p.approach} defaultValue={p.en?.approach} rows={3} />
                <EnField name="en_outputs" label="Çıktılar" tr={joinLines(p.outputs)} defaultValue={joinLines(p.en?.outputs)} rows={4} hint="Her satıra bir madde." />
                <EnField name="en_body" label="Ayrıntılı metin" tr={p.body} defaultValue={p.en?.body} rows={6} hint={BODY_HINT} />
              </Panel>
            </div>
            <Panel title="SEO">
              <EnField name="en_slug" label="URL (kısa ad)" tr={p.slug} defaultValue={p.en?.slug} hint="Boş bırakırsanız İngilizce addan oluşur. Sitede: /en/projects/…" />
              <EnField name="en_seoTitle" label="SEO başlığı" tr={p.seoTitle} defaultValue={p.en?.seoTitle} hint="En fazla 60–70 karakter. Boşsa sayfa başlığı kullanılır." />
              <EnField name="en_seoDescription" label="SEO açıklaması" tr={p.seoDescription} defaultValue={p.en?.seoDescription} rows={3} hint="En fazla 155–170 karakter." />
            </Panel>
          </>} />
        <SaveBar><button className="btn btn-red" type="submit">Kaydet</button></SaveBar>
      </form>
      {pid !== '' && <form action={deleteProjectAction} className="mt-6"><input type="hidden" name="id" value={pid} /><details><summary className="cursor-pointer font-semibold text-red-ink">Projeyi sil</summary><button className="btn btn-line btn-sm mt-3" type="submit">Evet, kalıcı olarak sil</button></details></form>}
    </>
  );
}
