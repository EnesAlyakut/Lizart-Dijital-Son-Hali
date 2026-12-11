import Link from '@/components/i18n/Link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound, redirect, permanentRedirect } from 'next/navigation';
import { findPost, slugFor, hasEnglish, listPosts } from '@/lib/data';
import { formatDate, toBlocks, textOnly } from '@/lib/format';
import { localePath, localize, pick } from '@/lib/i18n';
import { getLang } from '@/lib/i18n-server';
import { blogMsg } from '@/lib/messages/blog';
import { RichText, headingId } from '@/components/ui/RichText';
import { PostToc } from '@/components/site/PostToc';
import { ShareBar } from '@/components/site/ShareBar';
import { SITE_URL, absUrl, ogFor, orgRef, stripBrand } from '@/lib/site';
import { Crumbs, Closing, JsonLd } from '@/components/ui/blocks';
import '@/app/motion-work.css';
import '@/app/post.css';

type P = { params: Promise<{ slug: string }> };

// Yazıyı bulur; yoksa 404 (başlık da 404 sayfasınınki olur). İngilizcesi yazılmamış yazı /en'de Türkçe gösterilmez, İngilizce blog listesine dönülür.
// Adresteki kısa ad öbür dilinkiyse (dil değiştirici, eski bağlantı) bu dildeki adrese yönlendirilir.
async function load(params: P['params']) {
  const { slug } = await params;
  const raw = findPost(slug);
  if (!raw) notFound();
  const lang = await getLang();
  if (lang === 'en' && !hasEnglish(raw)) redirect(localePath('en', '/blog'));
  if (slug !== slugFor(raw, lang)) permanentRedirect(localePath(lang, `/blog/${slugFor(raw, lang)}`));
  return { raw, lang };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { raw, lang } = await load(params);
  const p = localize(raw, lang);
  const path = `/blog/${p.slug}`, tr = `/blog/${raw.slug}`;
  // İngilizcesi olmayan yazı yalnızca Türkçe olarak duyurulur.
  const languages = hasEnglish(raw) ? { tr, en: localePath('en', `/blog/${slugFor(raw, 'en')}`), 'x-default': tr } : { tr, 'x-default': tr };
  return {
    title: stripBrand(p.seoTitle) || p.title, description: p.seoDescription || p.excerpt,
    alternates: { canonical: localePath(lang, path), languages },
    openGraph: ogFor(lang, path, { type: 'article', images: [p.ogImage || p.cover], ...(p.publishedAt && { publishedTime: p.publishedAt }), modifiedTime: p.updatedAt }),
  };
}

// Türkçe ve İngilizce aynı düzeni kullanır; yalnızca metinler dile göre değişir.
export default async function PostPage({ params }: P) {
  const { raw, lang } = await load(params);
  const m = pick(lang, blogMsg);
  const p = localize(raw, lang);
  // İlgili yazılar Türkçe kategoriye göre sıralanır, sonra çevrilir.
  const related = listPosts({ lang }).filter((x) => x.slug !== raw.slug).sort((a, b) => Number(b.category === raw.category) - Number(a.category === raw.category)).slice(0, 3).map((x) => localize(x, lang));
  const url = `${SITE_URL}${localePath(lang, `/blog/${p.slug}`)}`;
  const category = m.category(p.category);
  const blocks = toBlocks(p.body);
  const toc = blocks.filter((b) => b.type === 'h2').map((b) => ({ id: headingId(b.text), text: b.text.replace(/\*\*/g, '').replace(/^\d+[.)]\s*/, '') })); // listede kendi numarası var
  const minutes = Math.max(1, Math.round(textOnly(p.body).split(/\s+/).filter(Boolean).length / 200));
  const updated = p.updatedAt && p.publishedAt && p.updatedAt.slice(0, 10) > p.publishedAt.slice(0, 10);
  const shareLabels = { share: m.share, copyLink: m.copyLink, copied: m.copied };

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
        { '@type': 'BlogPosting', headline: p.title, description: p.excerpt, image: absUrl(p.cover), datePublished: p.publishedAt, dateModified: p.updatedAt, inLanguage: lang, url, author: { '@type': 'Organization', name: 'Lizart Dijital' }, publisher: orgRef() },
        { '@type': 'BreadcrumbList', itemListElement: [[m.home, `${SITE_URL}${lang === 'en' ? '/en' : ''}`], ['Blog', `${SITE_URL}${localePath(lang, '/blog')}`], [p.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
      ] }} />
      <div className="work-progress" aria-hidden="true" />

      <article className="post">
        {/* Başlık alanı */}
        <header className="post-hero">
          <div className="wrap"><Crumbs lang={lang} items={[{ href: '/', label: m.home }, { href: '/blog', label: 'Blog' }, { label: p.title }]} /></div>
          <div className="post-hero__inner wrap">
            <p className="post-meta fade-in">
              <Link href={`/blog?kategori=${encodeURIComponent(raw.category)}`} className="post-cat">{category}</Link>
              <time dateTime={p.publishedAt ?? undefined}>{formatDate(p.publishedAt, lang)}</time>
              <span aria-hidden="true">·</span>
              <span>{m.readingTime(minutes)}</span>
            </p>
            <h1 className="post-title fade-in" style={{ ['--delay' as string]: '.05s' }}>{p.title}</h1>
            {p.excerpt && <p className="post-lead fade-in" style={{ ['--delay' as string]: '.1s' }}>{p.excerpt}</p>}
            <div className="post-byline fade-in" style={{ ['--delay' as string]: '.15s' }}>
              <span className="post-byline__who">
                <span className="post-byline__mark" aria-hidden="true">L</span>
                <span><small>{m.publisherNote}</small><strong>{m.publisher}</strong></span>
                {updated && <span className="post-byline__upd">{m.updated} {formatDate(p.updatedAt, lang)}</span>}
              </span>
              <ShareBar url={url} title={p.title} labels={shareLabels} />
            </div>
          </div>
        </header>

        {/* Kapak */}
        <div className="wrap">
          <figure className="post-cover work-unveil">
            <Image src={p.cover} alt={m.coverAlt(category)} fill priority sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
          </figure>
        </div>

        {/* İçerik: solda içindekiler (geniş ekran), ortada metin */}
        <div className="post-layout wrap">
          <aside className="post-side">{toc.length > 1 && <PostToc title={m.toc} items={toc} />}</aside>
          <div className="post-body work-prose prose-lz"><RichText body={p.body} anchors /></div>
        </div>

        {/* Yazı sonu */}
        <footer className="post-end wrap">
          <div className="post-end__card">
            <p>{m.endNote}</p>
            <ShareBar url={url} title={p.title} labels={shareLabels} />
          </div>
          <Link href="/blog" className="post-back"><span aria-hidden="true">←</span> {m.backToBlog}</Link>
        </footer>
      </article>

      {related.length > 0 && (
        <aside className="post-related work-cards" aria-labelledby="ilgili">
          <div className="wrap">
            <h2 id="ilgili" className="post-related__title" data-reveal="up">{m.otherPosts}</h2>
            <ul className="post-related__grid">
              {related.map((r, i) => (
                <li key={r.slug} data-reveal="up" style={{ ['--i' as string]: i + 1 }}>
                  <Link href={`/blog/${r.slug}`} className="group post-card">
                    <span className="post-card__img"><Image src={r.cover} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 768px) 45vw, 100vw" className="object-cover" /></span>
                    <span className="post-card__meta"><span className="tag">{m.category(r.category)}</span><time dateTime={r.publishedAt ?? undefined}>{formatDate(r.publishedAt, lang)}</time></span>
                    <span className="post-card__title"><span className="work-uline">{r.title}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
      <Closing lang={lang} title={m.closing} />
    </>
  );
}
