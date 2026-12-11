import Link from '@/components/i18n/Link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { ogFor } from '@/lib/site';
import { listPosts } from '@/lib/data';
import { POST_CATEGORIES } from '@/lib/types';
import { formatDate } from '@/lib/format';
import { localePath, localize, pick } from '@/lib/i18n';
import { getLang } from '@/lib/i18n-server';
import { blogMsg } from '@/lib/messages/blog';
import { Arrow, PageHero, Empty } from '@/components/ui/blocks';
import '@/app/motion-work.css';

type P = { searchParams: Promise<{ kategori?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const m = pick(lang, blogMsg);
  return {
    title: m.blogMetaTitle,
    description: m.blogMetaDesc,
    alternates: { canonical: localePath(lang, '/blog'), languages: { tr: '/blog', en: localePath('en', '/blog'), 'x-default': '/blog' } },
    openGraph: ogFor(lang, '/blog'),
  };
}

export default async function Blog({ searchParams }: P) {
  const { kategori } = await searchParams;
  const lang = await getLang();
  const m = pick(lang, blogMsg);
  const all = listPosts({ lang });
  const cats = POST_CATEGORIES.filter((c) => all.some((p) => p.category === c));
  // Filtre Türkçe kategori değeriyle yapılır; görüntü için sonra çevrilir.
  const posts = (kategori ? all.filter((p) => p.category === kategori) : all).map((p) => localize(p, lang));
  const [first, ...rest] = posts;
  return (
    <>
      <PageHero lang={lang} crumbs={[{ href: '/', label: m.home }, { label: 'Blog' }]} title="Blog" lead={m.blogLead} />
      <section className="work-cards pb-20 md:pb-28" aria-label={m.postsLabel}>
        <div className="wrap">
          <nav aria-label={m.categories} className="mb-12 flex flex-wrap gap-2">
            {[['', m.all], ...cats.map((c) => [c, m.category(c)])].map(([v, l]) => {
              const on = (kategori || '') === v;
              return <Link key={l} href={v ? `/blog?kategori=${encodeURIComponent(v)}` : '/blog'} aria-current={on ? 'page' : undefined} className={`work-chip inline-flex min-h-11 items-center rounded-full border px-5 text-[0.9375rem] font-semibold ${on ? 'border-ink bg-ink text-bg' : 'border-[#8A877F] bg-paper hover:border-ink'}`}>{l}</Link>;
            })}
          </nav>
          {!first ? <Empty title={m.emptyCat} action={<Link href="/blog" className="link">{m.allPosts}</Link>} /> : (
            <>
              <Link href={`/blog/${first.slug}`} className="group grid items-center gap-8 md:grid-cols-[1.2fr_1fr]" data-reveal="up">
                <div className="work-unveil relative aspect-[16/10] overflow-hidden rounded-[var(--radius-panel)] bg-stone"><Image src={first.cover} alt="" fill priority sizes="(max-width: 768px) 100vw, 60vw" className="object-cover transition-transform duration-700 [transition-timing-function:var(--ease-out-soft)] group-hover:scale-[1.03]" /></div>
                <div>
                  <p className="flex flex-wrap items-center gap-3 text-sm text-muted"><span className="tag">{m.category(first.category)}</span><time dateTime={first.publishedAt ?? undefined}>{formatDate(first.publishedAt, lang)}</time></p>
                  <h2 className="mt-4 text-[clamp(1.75rem,3vw,2.5rem)]"><span className="work-uline">{first.title}</span></h2>
                  <p className="mt-4 text-ink-2">{first.excerpt}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-semibold text-red-ink">{m.readPost} <Arrow /></span>
                </div>
              </Link>
              <div className="mt-16 grid gap-10 md:grid-cols-3">
                {rest.map((p, i) => (
                  <Link key={p.slug} href={`/blog/${p.slug}`} className="group block" data-reveal="up" style={{ ['--i' as string]: i % 3 }}>
                    <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-card)] bg-stone"><Image src={p.cover} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 [transition-timing-function:var(--ease-out-soft)] group-hover:scale-[1.04]" /></div>
                    <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted"><span className="tag">{m.category(p.category)}</span><time dateTime={p.publishedAt ?? undefined}>{formatDate(p.publishedAt, lang)}</time></p>
                    <h2 className="mt-3 text-xl"><span className="work-uline">{p.title}</span></h2>
                    <p className="mt-2 text-[0.9688rem] text-ink-2">{p.excerpt}</p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
