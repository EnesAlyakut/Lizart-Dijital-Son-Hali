import { Fragment } from 'react';
import Link from '@/components/i18n/Link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getSettings, listServices, listProjects, listPosts } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { SITE_URL, ogFor, orgLd } from '@/lib/site';
import { Arrow, SectionHead, ServiceCard, ProjectCard, Steps, Faq, Closing, JsonLd } from '@/components/ui/blocks';
import { HeroComposition } from '@/components/home/HeroComposition';
import { Manifesto } from '@/components/home/Manifesto';
import { textOf, sectionOrder, type TextKey, type HomeSection } from '@/lib/texts';
import { getLang } from '@/lib/i18n-server';
import { localize, localizeSettings, localePath, pick } from '@/lib/i18n';
import { homeMsg } from '@/lib/messages/home';
import '@/app/motion-home.css';
import '@/app/motion-work.css';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const s = localizeSettings(getSettings(), lang);
  return { title: { absolute: s.seo.seoTitle }, description: s.seo.seoDescription, alternates: { canonical: localePath(lang, '/'), languages: { tr: '/', en: localePath('en', '/'), 'x-default': '/' } }, openGraph: ogFor(lang, '/') };
}

export default async function Home() {
  const lang = await getLang();
  const m = pick(lang, homeMsg);
  const s = localizeSettings(getSettings(), lang);
  const h = s.home;
  const services = listServices().map((x) => localize(x, lang));
  const [featured, ...rest] = services;
  const allProjects = listProjects();
  const allConcept = allProjects.every((p) => p.isConcept); // açıklama tüm projelere göre seçilir
  const projects = allProjects.slice(0, 2).map((x) => localize(x, lang)); // ana sayfada yalnızca ilk iki proje gösterilir
  const posts = listPosts({ limit: 3, lang }).map((x) => localize(x, lang));
  const words = h.heroTitle.split(' ');
  const t = (k: TextKey) => textOf(s.texts, k, lang);
  const PROCESS = ([1, 2, 3, 4] as const).map((n) => ({ title: t(`process.${n}.title`), text: t(`process.${n}.text`) }));

  const org = {
    '@context': 'https://schema.org',
    '@graph': [
      { ...orgLd(s), knowsAbout: services.map((x) => x.title) },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, url: SITE_URL, name: 'Lizart Dijital', inLanguage: lang, publisher: { '@id': `${SITE_URL}/#org` } },
      { '@type': 'FAQPage', mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };

  const order = sectionOrder(s.homeSections as HomeSection[]);
  const blocks: Record<HomeSection['id'], React.ReactNode> = {
    manifesto: (<>
      <Manifesto eyebrow={t('manifesto.eyebrow')} intro={t('manifesto.intro')} highlight={t('manifesto.highlight')} outro={t('manifesto.outro')} link={t('manifesto.link')} />
    </>),
    services: (<>
      {/* Hizmetler: bir öne çıkan + editoryal liste */}
      <section className="section home-services" aria-labelledby="hizmetler-baslik">
        <div className="wrap">
          <SectionHead id="hizmetler-baslik" title={h.servicesTitle} lead={h.servicesLead} edit={{ title: 'h:servicesTitle', lead: 'h:servicesLead' }} action={<Link href="/hizmetler" className="link"><span data-edit="t:services.link">{t('services.link')}</span></Link>} />
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
            {featured && <ServiceCard lang={lang} s={featured} size="lg" />}
            <ul className="border-t border-line">
              {rest.map((sv, i) => (
                <li key={sv.slug} className="home-row border-b border-line" data-reveal="right" style={{ ['--i' as string]: i }}>
                  <Link href={`/hizmetler/${sv.slug}`} className="group grid grid-cols-[1fr_auto] items-center gap-4 py-5">
                    <span className="min-w-0">
                      <span className="home-row__title block text-xl font-bold" data-edit={`service:${sv.id}:title`}>{sv.title}</span>
                      <span className="mt-0.5 block text-[0.9375rem] text-ink-2" data-edit={`service:${sv.id}:short`}>{sv.short}</span>
                    </span>
                    <span className="home-row__go grid h-11 w-11 place-items-center rounded-full border border-line">
                      <Arrow /><span className="sr-only">{m.viewService}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>),
    projects: (<>
      {/* Seçili projeler */}
      {projects.length > 0 && <section className="section bg-stone" aria-labelledby="projeler-baslik">
        <div className="wrap">
          <SectionHead even id="projeler-baslik" title={h.projectsTitle} edit={{ title: 'h:projectsTitle', lead: allConcept ? undefined : 't:projects.lead' }} lead={allConcept ? m.conceptProjectsLead : t('projects.lead')} action={<Link href="/projeler" className="link"><span data-edit="t:projects.link">{t('projects.link')}</span></Link>} />
          {/* ProjectGrid (filtresiz) ile aynı işaretleme; durum gerekmediği için sunucuda çizilir */}
          <div><div><div className="work-grid grid gap-x-8 gap-y-14 md:grid-cols-2">
            {projects.map((p, i) => <div key={p.slug} className=""><ProjectCard lang={lang} p={p} i={i} /></div>)}
          </div></div></div>
        </div>
      </section>}
    </>),
    process: (<>
      {/* Süreç */}
      <section className="section manifesto-section process-green" aria-labelledby="surec-baslik">
        <div className="wrap">
          <div className="mb-14 grid items-end gap-6 md:grid-cols-[1.1fr_.9fr]" data-reveal="left">
            <h2 id="surec-baslik" className="h2" data-edit="h:processTitle">{h.processTitle}</h2>
            <p className="max-w-[32em] text-bg/75 md:justify-self-start" data-edit="t:process.lead">{t('process.lead')}</p>
          </div>
          <Steps steps={PROCESS} dark editPrefix="t:process" />
        </div>
      </section>
    </>),
    packages: (<>
      {/* Paketler */}
      <section className="home-packages border-b border-line py-12 md:py-16" aria-labelledby="paket-baslik">
        <div className="wrap grid items-center gap-7 md:grid-cols-[1fr_auto]" data-reveal="up">
          <div>
            <h2 id="paket-baslik" className="text-2xl md:text-3xl" data-edit="h:packagesTitle">{h.packagesTitle}</h2>
            <p className="mt-3 max-w-[42em] text-ink-2" data-edit="t:packages.lead">{t('packages.lead')}</p>
          </div>
          <Link href="/paketler" className="btn btn-line justify-self-start"><span data-edit="t:packages.button">{t('packages.button')}</span> <Arrow /></Link>
        </div>
      </section>
    </>),
    blog: (<>
      {/* Blog */}
      {posts.length > 0 && (
        <section className="section home-blog border-t border-line bg-paper" aria-labelledby="blog-baslik">
          <div className="wrap">
            <SectionHead id="blog-baslik" title={h.blogTitle} edit={{ title: 'h:blogTitle' }} action={<Link href="/blog" className="link"><span data-edit="t:blog.link">{t('blog.link')}</span></Link>} />
            <div className="grid gap-8 md:grid-cols-3">
              {posts.map((p, i) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="home-post group block" data-reveal="up" style={{ ['--i' as string]: i }}>
                  <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-card)] bg-stone">
                    <Image src={p.cover} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="home-post__img object-cover" />
                  </div>
                  <p className="mt-4 flex items-center gap-3 text-sm text-muted"><span className="tag">{p.category}</span>{formatDate(p.publishedAt, lang)}</p>
                  <h3 className="mt-3 text-xl"><span className="home-post__t">{p.title}</span></h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>),
    faq: (<>
      {/* SSS */}
      <section className="section faq-section home-faq" aria-labelledby="sss-baslik">
        <div className="wrap grid items-start gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div data-reveal="up">
            <p className="eyebrow-dot mb-5 text-sm text-muted" data-edit="t:faq.eyebrow">{t('faq.eyebrow')}</p>
            <h2 id="sss-baslik" className="h2 max-w-[12ch]" data-edit="h:faqTitle">{h.faqTitle}</h2>
            <p className="mt-5 max-w-[25em] text-ink-2" data-edit="t:faq.lead">{t('faq.lead')}</p>
            <Link href="/iletisim" className="btn btn-line mt-8"><span data-edit="t:faq.button">{t('faq.button')}</span> <Arrow /></Link>
          </div>
          <Faq items={s.faq} defaultOpen />
        </div>
      </section>
    </>),
    closing: (<>
      <Closing lang={lang} title={h.closingTitle} button={h.closingButton} href="/teklif-al" edit />
    </>),
  };

  return (
    <>
      <JsonLd data={org} />

      {/* İlk ekran */}
      <section className="relative pb-12 pt-9 md:pb-20 md:pt-16" aria-labelledby="hero-baslik">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-14">
          <div>
            <p className="eyebrow-dot mb-6 text-muted" data-edit="t:hero.eyebrow">{t('hero.eyebrow')}</p>
            <h1 id="hero-baslik" className="display" data-edit="h:heroTitle">
              {words.map((w, i) => <span key={i}><span className="hero-word" style={{ ['--i' as string]: i }}>{w}</span>{i < words.length - 1 ? ' ' : null}</span>)}
            </h1>
            <p className="lead fade-in mt-7 text-[clamp(1rem,1.2vw,1.125rem)]" data-edit="h:heroLead">{h.heroLead}</p>
            <div className="fade-in mt-8 flex flex-wrap gap-3">
              <Link href="/teklif-al" className="btn btn-red"><span data-edit="t:hero.primary">{t('hero.primary')}</span> <Arrow /></Link>
              <Link href="/hizmetler" className="btn btn-line"><span data-edit="t:hero.secondary">{t('hero.secondary')}</span></Link>
            </div>
          </div>
          <HeroComposition web={h.heroImageWeb} poster={h.heroImagePoster} video={h.heroImageVideo} app={h.heroImageApp} />
        </div>
      </section>

      {order.filter((x) => x.visible).map((x) => <Fragment key={x.id}>{blocks[x.id]}</Fragment>)}
    </>
  );
}
