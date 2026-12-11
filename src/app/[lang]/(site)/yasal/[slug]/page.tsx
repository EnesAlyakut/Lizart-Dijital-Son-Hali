import type { Metadata } from 'next';
import { SITE_URL, absUrl, ogFor } from '@/lib/site';
import Link from '@/components/i18n/Link';
import { notFound } from 'next/navigation';
import { getLegal, getLegalEn } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { localePath, pick, type Lang } from '@/lib/i18n';
import { getLang } from '@/lib/i18n-server';
import { blogMsg } from '@/lib/messages/blog';
import { RichText } from '@/components/ui/RichText';
import { isLegalDraft } from '@/lib/legal';
import { Crumbs, JsonLd } from '@/components/ui/blocks';
import '@/app/motion-work.css';

type P = { params: Promise<{ slug: string }> };

// İngilizcede panelden girilmiş İngilizce metin, yoksa Türkçe metin gösterilir.
function load(slug: string, lang: Lang) {
  const l = getLegal(slug);
  if (!l || lang === 'tr') return l;
  const en = getLegalEn(slug);
  return en?.body ? { ...l, title: en.title || l.title, body: en.body } : l;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const lang = await getLang();
  const l = load((await params).slug, lang);
  if (!l) notFound(); // başlık 404 sayfasınınki olsun
  const path = `/yasal/${l.slug}`;
  return {
    title: l.title,
    alternates: { canonical: localePath(lang, path), languages: { tr: path, en: localePath('en', path), 'x-default': path } },
    openGraph: ogFor(lang, path),
    ...(isLegalDraft(l.body) && { robots: { index: false, follow: true } }),
  };
}

export default async function Legal({ params }: P) {
  const lang = await getLang();
  const m = pick(lang, blogMsg);
  const l = load((await params).slug, lang);
  if (!l) notFound();
  const draft = isLegalDraft(l.body);
  return (
    <article className="pb-28 pt-8 md:pt-12">
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[m.home, `${SITE_URL}${lang === 'en' ? '/en' : ''}`], [l.title, absUrl(localePath(lang, `/yasal/${l.slug}`))]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }} />
      <div className="wrap"><Crumbs lang={lang} items={[{ href: '/', label: m.home }, { label: l.title }]} /></div>
      <div className="wrap-narrow mt-10">
        <h1 className="h2 fade-in">{l.title}</h1>
        {draft ? (
          <div className="fade-in mt-8 max-w-[38em] border-t border-line pt-8" style={{ ['--delay' as string]: '.1s' }}>
            <p className="text-ink-2">{m.legalDraft}</p>
            <Link href="/iletisim" className="btn btn-dark mt-7">{m.goContact}</Link>
          </div>
        ) : (
          <>
            <p className="fade-in mt-4 text-sm text-muted" style={{ ['--delay' as string]: '.08s' }}>{m.lastUpdated} {formatDate(l.updatedAt, lang)}</p>
            <div className="work-prose fade-in prose-lz mt-10" style={{ ['--delay' as string]: '.15s' }}><RichText body={l.body} /></div>
          </>
        )}
      </div>
    </article>
  );
}
