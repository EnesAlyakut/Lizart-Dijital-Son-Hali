import Link from '@/components/i18n/Link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { findProject, slugFor, listProjects, listServices } from '@/lib/data';
import { RichText } from '@/components/ui/RichText';
import { SITE_URL, ogFor, stripBrand } from '@/lib/site';
import { Arrow, Crumbs, ConceptTag, categoryLabel, Closing, JsonLd } from '@/components/ui/blocks';
import { commonMsg } from '@/lib/messages/common';
import { getLang } from '@/lib/i18n-server';
import { localePath, localize, pick } from '@/lib/i18n';
import { projectsMsg } from '@/lib/messages/projects';
import '@/app/motion-work.css';

type P = { params: Promise<{ slug: string }> };

// Kaydı bulur; yoksa 404 (başlık da 404 sayfasınınki olur). Adresteki kısa ad öbür dilinkiyse bu dildeki adrese yönlendirilir.
async function load(params: P['params']) {
  const { slug } = await params;
  const raw = findProject(slug);
  if (!raw) notFound();
  const lang = await getLang();
  if (slug !== slugFor(raw, lang)) permanentRedirect(localePath(lang, `/projeler/${slugFor(raw, lang)}`));
  return { raw, lang };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { raw, lang } = await load(params);
  const p = localize(raw, lang);
  // SEO alanları dile özeldir: İngilizcede Türkçe SEO başlığına düşülmez.
  const seo: { seoTitle?: string; seoDescription?: string } = lang === 'en' ? raw.en ?? {} : raw;
  const path = `/projeler/${p.slug}`, tr = `/projeler/${raw.slug}`;
  return {
    title: stripBrand(seo.seoTitle) || p.title, description: seo.seoDescription || p.summary,
    alternates: { canonical: localePath(lang, path), languages: { tr, en: localePath('en', `/projeler/${slugFor(raw, 'en')}`), 'x-default': tr } },
    openGraph: ogFor(lang, path, { images: [p.ogImage || p.image] }),
  };
}

export default async function ProjectPage({ params }: P) {
  const { raw, lang } = await load(params);
  const m = pick(lang, projectsMsg);
  const p = localize(raw, lang);
  const all = listProjects().map((x) => localize(x, lang));
  const idx = all.findIndex((x) => x.slug === p.slug);
  const next = all[(idx + 1) % all.length];
  const svc = listServices().find((s) => s.projectCategory === p.category);
  const service = svc && localize(svc, lang);
  const base = `${SITE_URL}${lang === 'en' ? '/en' : ''}`;

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[m.home, base], [m.title, `${base}/projeler`], [p.title, `${base}/projeler/${p.slug}`]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }} />
      <article>
        <header className="pb-12 pt-8 md:pt-12">
          <div className="wrap">
            <Crumbs lang={lang} items={[{ href: '/', label: m.home }, { href: '/projeler', label: m.title }, { label: p.title }]} />
            <div className="mt-10 flex flex-wrap gap-2" data-reveal="up"><span className="tag">{categoryLabel(p.category, lang)}</span>{p.isSolution ? <span className="tag bg-[#E3EED6] text-[#2F4A22]">{pick(lang, commonMsg).solution}</span> : p.isConcept && <ConceptTag lang={lang} />}</div>
            <h1 className="display mt-5 max-w-[18ch]" data-reveal="up" style={{ ['--i' as string]: 1 }}>{p.title}</h1>
            <p className="lead mt-6" data-reveal="up" style={{ ['--i' as string]: 2 }}>{p.summary}</p>
          </div>
        </header>
        <figure className="wrap" data-reveal="up">
          <div className="work-unveil relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-stone md:aspect-[16/9]">
            <Image src={p.image} alt={m.imageAlt(p.title, /^\/img\/(foto|cozumler)\//.test(p.image))} fill priority sizes="100vw" className="object-cover" />
          </div>
          {/^\/img\/(foto|cozumler)\//.test(p.image) && <figcaption className="mt-3 text-xs text-muted">{m.stockCaption}</figcaption>}
        </figure>
        {(p.isSolution || p.isConcept) && (
          <div className="wrap mt-8"><p className="border-l-2 border-red pl-5 text-[0.9375rem] text-ink-2"><strong className="text-ink">{p.isSolution ? m.solutionStrong : m.conceptStrong}</strong>{p.isSolution ? m.solutionText : m.conceptText}</p></div>
        )}
        <section className="section">
          <div className="wrap grid gap-14 lg:grid-cols-3">
            <div data-reveal="up"><h2 className="text-2xl">{p.isSolution ? m.solGoal : m.goal}</h2><p className="mt-4 text-ink-2">{p.goal}</p></div>
            <div data-reveal="up" style={{ ['--i' as string]: 1 }}><h2 className="text-2xl">{p.isSolution ? m.solApproach : m.approach}</h2><p className="mt-4 text-ink-2">{p.approach}</p></div>
            <div data-reveal="up" style={{ ['--i' as string]: 2 }}><h2 className="text-2xl">{p.isSolution ? m.solOutputs : m.outputs}</h2><ul className="work-outputs mt-4 grid gap-2">{p.outputs.map((o, c) => <li key={o} className="flex gap-2.5" style={{ ['--c' as string]: c }}><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red" aria-hidden="true" />{o}</li>)}</ul></div>
          </div>
          {p.body && <div className="work-prose wrap-narrow prose-lz mt-16"><RichText body={p.body} /></div>}
        </section>
      </article>
      <nav aria-label={m.navLabel} className="border-t border-line py-14">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          {service && <Link href={`/hizmetler/${service.slug}`} className="link">{m.relatedService}{service.title}</Link>}
          {next && next.slug !== p.slug && <Link href={`/projeler/${next.slug}`} className="group inline-flex items-center gap-3 text-lg font-bold">{m.nextProject}{next.title} <Arrow /></Link>}
        </div>
      </nav>
      <Closing lang={lang} title={m.detailClosing} />
    </>
  );
}
