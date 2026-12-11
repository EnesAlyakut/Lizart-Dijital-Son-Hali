import Image from 'next/image';
import Link from '@/components/i18n/Link';
import type { Metadata } from 'next';
import { ogFor } from '@/lib/site';
import { getSettings, listServices } from '@/lib/data';
import { listRefs } from '@/lib/refs';
import { RichText } from '@/components/ui/RichText';
import { CountOnView } from '@/components/ui/CountOnView';
import { PageHero, Closing, Arrow } from '@/components/ui/blocks';
import { getLang } from '@/lib/i18n-server';
import { localePath, localize, localizeSettings, pick } from '@/lib/i18n';
import { aboutMsg } from '@/lib/messages/about';
import '@/app/about.css';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const a = localizeSettings(getSettings(), lang).about;
  const path = '/hakkimizda';
  return {
    title: pick(lang, aboutMsg).title, description: a.lead.slice(0, 155),
    alternates: { canonical: localePath(lang, path), languages: { tr: path, en: localePath('en', path), 'x-default': path } },
    openGraph: ogFor(lang, path),
  };
}

// Düzen: giriş, gerçek verilerden bilgi şeridi, görsel + hikâye, sektörler, çalışma ilkeleri, kapanış.
// Sayılar sabit yazılmaz; referans listesinden ve hizmetlerden hesaplanır.
export default async function About() {
  const lang = await getLang();
  const m = pick(lang, aboutMsg);
  const a = localizeSettings(getSettings(), lang).about;
  const services = listServices().map((s) => localize(s, lang));
  const refs = listRefs();
  const sectorOf = (r: (typeof refs)[number]) => (lang === 'en' ? r.sectorEn || r.sector : r.sector);
  const sectors = [...new Set(refs.map(sectorOf))];
  // Sektör kartı: o sektördeki ilk referansın ekran görüntüsü ve site sayısı (gerçek veriden).
  const sectorCards = sectors.map((s) => { const list = refs.filter((r) => sectorOf(r) === s); return { name: s, n: list.length, ref: list[0] }; });
  const facts = [
    { n: refs.length, label: m.factRefs },
    { n: sectors.length, label: m.factSectors },
    { n: services.length, label: m.factServices },
  ];

  return (
    <>
      <PageHero lang={lang} crumbs={[{ href: '/', label: m.home }, { label: m.title }]} title={a.title} lead={a.lead} />

      {/* Bilgi şeridi */}
      <section aria-label={m.factsLabel} className="pb-20 md:pb-28">
        <div className="wrap">
          <dl className="grid divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {facts.map((f, i) => (
              <div key={f.label} className="about-fact flex flex-col-reverse bg-paper px-7 py-8" data-reveal="up" style={{ ['--i' as string]: i }}>
                <dt className="mt-3 text-ink-2">{f.label}</dt>
                <dd className="text-[clamp(2.75rem,5vw,4rem)] font-extrabold leading-none tracking-[-0.04em]"><CountOnView to={f.n} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Hikâye */}
      <section className="pb-24 md:pb-32" aria-labelledby="hikaye">
        <div className="wrap grid gap-14 lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-20">
          <figure className="about-photo relative max-w-md" data-reveal="left">
            <div className="about-photo__frame relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-stone lg:aspect-[4/5]">
              <Image src={a.image} alt={a.image === '/img/foto/studyo.webp' ? m.photoAltStudio : m.photoAlt} fill sizes="(max-width: 1024px) 448px, 400px" className="about-photo__img object-cover" />
            </div>
            <span className="about-photo__tag" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-red" />{m.photoTag}</span>
            {a.image.startsWith('/img/foto/') && <figcaption className="mt-3 text-xs text-muted">{m.photoCaption}</figcaption>}
          </figure>
          <div className="max-w-[40em]" data-reveal="right">
            <p className="eyebrow-dot mb-5 text-sm text-muted">{m.storyEyebrow}</p>
            <h2 id="hikaye" className="about-rise text-[clamp(1.9rem,3.4vw,2.75rem)] leading-[1.12] tracking-[-0.03em]">{m.storyTitle}</h2>
            <div className="about-story prose-lz mt-7 text-lg"><RichText body={a.body} /></div>
            <h3 className="mt-12 text-sm font-semibold text-muted">{m.servicesLabel}</h3>
            <ul className="about-svcs mt-4">
              {services.map((s, i) => (
                <li key={s.slug} className="about-chip" style={{ ['--c' as string]: i }}>
                  <Link href={`/hizmetler/${s.slug}`} className="about-svc">
                    <span className="about-svc__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="about-svc__t">{s.title}</span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Sektörler */}
      <section className="about-sectors section" aria-labelledby="sektorler">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-16">
          <div data-reveal="left">
            <p className="eyebrow-dot mb-5 text-sm text-muted">{m.sectorsEyebrow}</p>
            <h2 id="sektorler" className="about-rise h2">{m.sectorsTitle}</h2>
            <p className="mt-5 max-w-[30em] text-ink-2">{m.sectorsText}</p>
            <Link href="/referanslar" className="btn btn-dark mt-8">{m.sectorsCta} <Arrow /></Link>
          </div>
          {/* Sade, tipografik liste: numara, sektör adı ve o sektördeki site sayısı (gerçek veriden). */}
          <ul className="about-secs" data-reveal="right" aria-label={m.sectorsListLabel}>
            {sectorCards.map((c, i) => (
              <li key={c.name} className="about-chip" style={{ ['--c' as string]: i }}>
                <Link href={`/referanslar?kategori=${c.ref.group}`} className="about-sec">
                  <span className="about-sec__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="about-sec__t">{c.name}</span>
                  <span className="about-sec__c">{m.sectorSites(c.n)}</span>
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Çalışma ilkeleri */}
      {a.values.length > 0 && (
        <section className="section" aria-labelledby="ilkeler">
          <div className="wrap">
            <div className="grid items-end gap-6 md:grid-cols-[1.1fr_.9fr]" data-reveal="up">
              <div><h2 id="ilkeler" className="about-rise h2">{m.valuesTitle}</h2><span className="grow-line" aria-hidden="true" /></div>
              <p className="max-w-[30em] text-ink-2 md:justify-self-start">{m.valuesText}</p>
            </div>
            <ol className="mt-14">
              {a.values.map((v, i) => (
                <li key={v.title} className="about-value grid gap-3 py-8 md:grid-cols-[4rem_1fr_1.4fr] md:items-baseline md:gap-10" data-reveal="up" style={{ ['--i' as string]: i }}>
                  <span className="about-value__n text-sm font-extrabold text-red-ink" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="about-value__t text-2xl">{v.title}</h3>
                  <p className="text-ink-2">{v.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <Closing lang={lang} title={m.closing} />
    </>
  );
}
