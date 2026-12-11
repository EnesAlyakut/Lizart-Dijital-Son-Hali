import Link from '@/components/i18n/Link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { findService, slugFor, listServices, listProjects } from '@/lib/data';
import { SITE_URL, ogFor, orgRef } from '@/lib/site';
import { Arrow, Crumbs, Steps, Faq, Closing, JsonLd, ProjectCard } from '@/components/ui/blocks';
import { ServiceVisual } from '@/components/services/ServiceVisual';
import { getLang } from '@/lib/i18n-server';
import { localePath, localize, pick } from '@/lib/i18n';
import { servicesMsg } from '@/lib/messages/services';
import '@/app/motion-services.css';

type P = { params: Promise<{ slug: string }> };

// Kaydı bulur; yoksa 404 (başlık da 404 sayfasınınki olur). Adresteki kısa ad öbür dilinkiyse bu dildeki adrese yönlendirilir.
async function load(params: P['params']) {
  const { slug } = await params;
  const raw = findService(slug);
  if (!raw) notFound();
  const lang = await getLang();
  if (slug !== slugFor(raw, lang)) permanentRedirect(localePath(lang, `/hizmetler/${slugFor(raw, lang)}`));
  return { raw, lang };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { raw, lang } = await load(params);
  const s = localize(raw, lang);
  const path = `/hizmetler/${s.slug}`, tr = `/hizmetler/${raw.slug}`;
  return {
    title: { absolute: s.seoTitle || `${s.title} | Lizart Dijital` },
    description: s.seoDescription || s.short,
    alternates: { canonical: localePath(lang, path), languages: { tr, en: localePath('en', `/hizmetler/${slugFor(raw, 'en')}`), 'x-default': tr } },
    openGraph: ogFor(lang, path, { images: [s.ogImage || s.image] }),
  };
}

export default async function ServicePage({ params }: P) {
  const { raw, lang } = await load(params);
  const m = pick(lang, servicesMsg);
  const s = localize(raw, lang);
  const projects = listProjects({ category: s.projectCategory }).slice(0, 2).map((p) => localize(p, lang));
  const others = listServices().filter((x) => x.slug !== raw.slug).map((x) => localize(x, lang));
  const url = `${SITE_URL}${localePath(lang, `/hizmetler/${s.slug}`)}`;

  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'Service', name: s.title, serviceType: s.title, description: s.short, url, areaServed: 'TR', provider: orgRef() },
          { '@type': 'BreadcrumbList', itemListElement: [[m.home, `${SITE_URL}${lang === 'tr' ? '' : '/en'}`], [m.services, `${SITE_URL}${localePath(lang, '/hizmetler')}`], [s.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
          { '@type': 'FAQPage', mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
        ],
      }} />

      <section className="pb-16 pt-8 md:pt-12">
        <div className="wrap">
          <Crumbs lang={lang} items={[{ href: '/', label: m.home }, { href: '/hizmetler', label: m.services }, { label: s.title }]} />
          <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
            <div>
              <p className="eyebrow-dot fade-in">{s.title}</p>
              <h1 className="display fade-in mt-5" style={{ ['--delay' as string]: '.05s' }}>{s.headline}</h1>
              <p className="lead fade-in mt-6" style={{ ['--delay' as string]: '.1s' }}>{s.short}</p>
              <div className="svc-actions fade-in mt-9 flex flex-wrap gap-3" style={{ ['--delay' as string]: '.15s' }}>
                <Link href={`/teklif-al?hizmet=${s.slug}`} className="btn btn-red">{m.getQuote} <Arrow /></Link>
                <a href="#kapsam" className="btn btn-line">{m.seeScope}</a>
              </div>
            </div>
            <div className="svc-hero-media relative aspect-[5/4] overflow-hidden rounded-[var(--radius-panel)] bg-stone" data-reveal="up">
              <Image src={s.image} alt={m.imageAlt(s.title, s.image.startsWith('/img/foto/'))} fill priority sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Fayda */}
      <section className="section bg-stone" aria-labelledby="fayda">
        <div className="wrap grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <h2 id="fayda" className="h2 svc-benefit" data-reveal="left">{m.benefitTitle}</h2>
          <p className="text-[clamp(1.125rem,1.6vw,1.375rem)] leading-relaxed text-ink-2" data-reveal="right">{s.benefit}</p>
        </div>
      </section>

      {/* Kapsam ve çıktılar */}
      <section id="kapsam" className="section" aria-label={m.scopeSectionLabel}>
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div data-reveal="left">
            <h2 className="h2">{m.scopeTitle}</h2>
            <ul className="svc-list mt-8 border-t border-line">
              {s.scope.map((x, i) => <li key={x} className="flex items-center gap-5 border-b border-line py-4 text-lg" style={{ ['--c' as string]: i }}><span className="svc-idx w-7 text-sm font-extrabold text-red-ink">{String(i + 1).padStart(2, '0')}</span>{x}</li>)}
            </ul>
          </div>
          <div data-reveal="right">
            <h2 className="h2">{m.deliverablesTitle}</h2>
            <ul className="svc-list mt-8 border-t border-line">
              {s.deliverables.map((x, i) => (
                <li key={x} className="flex gap-4 border-b border-line py-4" style={{ ['--c' as string]: i }}>
                  <span className="svc-check mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-red-soft" aria-hidden="true"><svg viewBox="0 0 16 16" className="h-3.5 w-3.5"><path d="M4 8.4l2.6 2.6L12 5.6" pathLength={1} fill="none" stroke="#4E7A23" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap mt-14 md:mt-20"><ServiceVisual slug={s.slug} /></div>
      </section>

      {/* Süreç */}
      <section className="svc-process section on-dark bg-dark text-bg" aria-labelledby="surec">
        <div className="wrap">
          <h2 id="surec" className="h2 mb-14" data-reveal="left">{m.processTitle}</h2>
          <Steps steps={s.process} dark />
        </div>
      </section>

      {/* İlgili projeler */}
      {projects.length > 0 && <section className="section" aria-labelledby="ornekler">
        <div className="wrap">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6" data-reveal="up">
            <h2 id="ornekler" className="h2">{m.projectsTitle}</h2>
            <Link href="/projeler" className="link">{m.allProjects}</Link>
          </div>
          <div className="grid gap-10 md:grid-cols-2">{projects.map((p, i) => <ProjectCard lang={lang} key={p.slug} p={p} i={i} />)}</div>
        </div>
      </section>}

      {/* SSS */}
      {s.faq.length > 0 && <section className="section bg-stone" aria-labelledby="sss">
        <div className="wrap grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div data-reveal="left"><h2 id="sss" className="h2">{m.faqTitle}</h2></div>
          <Faq items={s.faq} />
        </div>
      </section>}

      {/* Diğer hizmetler */}
      <section className="border-t border-line py-16" aria-labelledby="diger">
        <div className="wrap">
          <h2 id="diger" className="text-2xl">{m.othersTitle}</h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {others.map((o, i) => <li key={o.slug} data-reveal="up" style={{ ['--i' as string]: i }}><Link href={`/hizmetler/${o.slug}`} className="svc-pill inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-5 font-semibold hover:border-ink">{o.title} <Arrow className="h-4 w-4" /></Link></li>)}
          </ul>
        </div>
      </section>

      <Closing lang={lang} title={m.closingFor(s.title)} button={m.getQuote} href={`/teklif-al?hizmet=${s.slug}`} text={m.closingText} />
    </>
  );
}
