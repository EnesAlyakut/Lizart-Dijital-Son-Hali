import Link from '@/components/i18n/Link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { listServices } from '@/lib/data';
import { SITE_URL, ogFor } from '@/lib/site';
import { Arrow, PageHero, Closing, JsonLd } from '@/components/ui/blocks';
import { getLang } from '@/lib/i18n-server';
import { localePath, localize, pick } from '@/lib/i18n';
import { servicesMsg } from '@/lib/messages/services';
import '@/app/motion-services.css';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const m = pick(lang, servicesMsg);
  return {
    title: m.metaTitle,
    description: m.metaDescription,
    alternates: { canonical: localePath(lang, '/hizmetler'), languages: { tr: '/hizmetler', en: localePath('en', '/hizmetler'), 'x-default': '/hizmetler' } },
    openGraph: ogFor(lang, '/hizmetler'),
  };
}

export default async function Services() {
  const lang = await getLang();
  const m = pick(lang, servicesMsg);
  const services = listServices().map((s) => localize(s, lang));
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${localePath(lang, `/hizmetler/${s.slug}`)}`, name: s.title })) }} />
      <PageHero lang={lang} crumbs={[{ href: '/', label: m.home }, { label: m.services }]} title={m.services} lead={m.lead} />

      <section className="pb-24" aria-label={m.listLabel}>
        <div className="wrap grid gap-16 md:gap-20">
          {services.map((s, i) => (
            <article key={s.slug} className="svc-row grid items-center gap-10 md:grid-cols-2 md:gap-16">
              <div className={`svc-media relative aspect-[16/11] overflow-hidden rounded-[var(--radius-panel)] bg-stone ${i % 2 ? 'md:order-2' : ''}`} data-reveal={i % 2 ? 'right' : 'left'}>
                <Image src={s.image} alt={m.imageAlt(s.title, s.image.startsWith('/img/foto/'))} fill priority={i === 0} sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
              <div data-reveal={i % 2 ? 'left' : 'right'}>
                <p className="svc-num mb-3 text-sm font-semibold text-red-ink" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
                <h2 className="text-[clamp(1.75rem,3.4vw,2.75rem)]" data-edit={`service:${s.id}:title`}>{s.title}</h2>
                <p className="mt-4 max-w-[34em] text-lg text-ink-2" data-edit={`service:${s.id}:short`}>{s.short}</p>
                <ul className="svc-bullets mt-6 grid gap-2 sm:grid-cols-2">
                  {s.scope.slice(0, 4).map((x, j) => <li key={x} className="flex gap-2.5 text-[0.9688rem]" style={{ ['--c' as string]: j }}><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red" aria-hidden="true" />{x}</li>)}
                </ul>
                <div className="svc-actions mt-8 flex flex-wrap gap-3">
                  <Link href={`/hizmetler/${s.slug}`} className="btn btn-dark">{m.viewService} <Arrow /></Link>
                  <Link href={`/teklif-al?hizmet=${s.slug}`} className="btn btn-line" aria-label={m.quoteFor(s.title)}>{m.getQuote}</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section bg-stone" aria-labelledby="rehber">
        <div className="wrap">
          <h2 id="rehber" className="h2 max-w-[14em]" data-reveal="left">{m.guideTitle}</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {m.guide.filter(([, , slug]) => services.some((s) => s.slug === slug)).map(([q, a, slug], i) => (
              <div key={slug} className="svc-guide flex flex-col gap-3 border-t border-line pt-6" data-reveal="up" style={{ ['--i' as string]: i }}>
                <h3 className="text-lg font-bold">{q}</h3><p className="text-ink-2">{a}</p>
                <Link href={`/hizmetler/${slug}`} className="link mt-auto pt-3">{m.guideLink}</Link>
              </div>
            ))}
          </div>
          <p className="mt-8 text-ink-2">{m.unsureBefore}<Link href="/teklif-al" className="link">{m.unsureLink}</Link>{m.unsureAfter}</p>
        </div>
      </section>

      <Closing lang={lang} title={m.closingTitle} button={m.closingButton} />
    </>
  );
}
