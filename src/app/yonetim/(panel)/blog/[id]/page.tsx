import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getPostById } from '@/lib/data';
import { listImages, listMedia } from '@/lib/media';
import { POST_CATEGORIES, type Post } from '@/lib/types';
import { savePostAction, deletePostAction } from '../../../actions';
import { AdminTitle, Flash, Panel, Select, ImageField, SaveBar, Badge } from '@/components/admin/ui';
import { BlogEditor } from '@/components/admin/BlogEditor';
import { LangTabs } from '@/components/admin/LangTabs';
import { progressOf, EN_FIELDS } from '@/lib/translation';
import { SITE_URL } from '@/lib/site';

export const metadata = { title: 'Yazı' };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string; dil?: string }> };

export default async function PostEdit({ params, searchParams }: P) {
  await requireAdmin();
  const { id } = await params;
  const p: Partial<Post> | null = id === 'yeni' ? { status: 'draft', category: POST_CATEGORIES[0] } : getPostById(Number(id));
  if (!p) notFound();
  const { ok, hata, dil } = await searchParams;
  const images = listImages();
  // Yazı içine eklenebilecek görseller, ölçüleriyle (sitede kayma olmadan yerleşir).
  const media = listMedia().filter((m) => m.mime !== 'image/svg+xml').map((m) => ({ src: m.url, w: m.width, h: m.height, alt: m.altTr }));
  const published = p.status === 'published';
  return (
    <>
      <AdminTitle title={p.title || 'Yeni yazı'} back={{ href: '/yonetim/blog', label: 'Blog' }} action={<Badge tone={published ? 'green' : 'red'}>{published ? 'Yayında' : 'Taslak'}</Badge>} />
      <Flash ok={ok} hata={hata} />
      <form action={savePostAction} className="grid gap-6">
        <input type="hidden" name="id" value={p.id ?? ''} />
        <LangTabs initial={dil === 'en' ? 'en' : 'tr'} progress={progressOf(p, p.en, EN_FIELDS.post)}
          note="İngilizce başlık ve metin doluysa yazı sitenin /en sürümünde de yayımlanır; boşsa yalnızca Türkçe sitede görünür. Kapak ve paylaşım görseli iki dilde ortaktır."
          tr={<>
            <BlogEditor init={{ title: p.title ?? '', slug: p.slug ?? '', excerpt: p.excerpt ?? '', body: p.body ?? '', seoTitle: p.seoTitle ?? '', seoDescription: p.seoDescription ?? '', focusKeyword: p.focusKeyword ?? '', siteUrl: SITE_URL }} media={media} />
            <Panel title="Yayın ayarları">
              <div className="grid items-start gap-6 md:grid-cols-[minmax(0,.8fr)_minmax(0,1fr)_minmax(0,1fr)]">
                <Select name="category" label="Kategori" options={POST_CATEGORIES.map((c) => ({ id: c, label: c }))} defaultValue={p.category} />
                <ImageField name="cover" label="Kapak görseli" defaultValue={p.cover} images={images} />
                <ImageField name="ogImage" label="Sosyal paylaşım görseli" defaultValue={p.ogImage} images={images} />
              </div>
            </Panel>
          </>}
          en={
            // İngilizce sekme Türkçe sekmeyle aynı editörü kullanır (görsel yazım, önizleme, SEO kontrolü).
            <BlogEditor en media={media} init={{ title: p.en?.title ?? '', slug: p.en?.slug ?? '', excerpt: p.en?.excerpt ?? '', body: p.en?.body ?? '', seoTitle: p.en?.seoTitle ?? '', seoDescription: p.en?.seoDescription ?? '', focusKeyword: p.en?.focusKeyword ?? '', category: p.en?.category ?? '', siteUrl: SITE_URL }} />
          } />
        <SaveBar>
          <button className="btn btn-line" type="submit" name="intent" value={published ? 'unpublish' : 'draft'}>{published ? 'Yayından kaldır (taslak)' : 'Taslak olarak kaydet'}</button>
          <button className="btn btn-red" type="submit" name="intent" value="publish">{published ? 'Güncelle' : 'Yayımla'}</button>
        </SaveBar>
      </form>
      {p.id && <form action={deletePostAction} className="mt-6"><input type="hidden" name="id" value={p.id} /><details><summary className="cursor-pointer font-semibold text-red-ink">Yazıyı sil</summary><button className="btn btn-line btn-sm mt-3" type="submit">Evet, kalıcı olarak sil</button></details></form>}
    </>
  );
}
