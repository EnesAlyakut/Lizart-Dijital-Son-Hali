import Link from '@/components/i18n/Link';
import type { Metadata } from 'next';
import { ogFor, orgLd } from '@/lib/site';
import { getSettings } from '@/lib/data';
import { formToken } from '@/lib/auth';
import { PageHero, JsonLd } from '@/components/ui/blocks';
import { ContactForm } from './ContactForm';
import { MapEmbed } from './MapEmbed';
import { SocialIcons } from '@/components/site/SocialIcons';
import { getLang } from '@/lib/i18n-server';
import { localePath, pick, localizeSettings } from '@/lib/i18n';
import { formsMsg } from '@/lib/messages/forms';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const m = pick(lang, formsMsg);
  const path = '/iletisim';
  return {
    title: m.contactMetaTitle,
    description: m.contactMetaDesc,
    alternates: { canonical: localePath(lang, path), languages: { tr: path, en: localePath('en', path), 'x-default': path } },
    openGraph: ogFor(lang, path),
  };
}

type P = { searchParams: Promise<{ mesaj?: string }> };

export default async function Contact({ searchParams }: P) {
  const { mesaj } = await searchParams;
  const lang = await getLang();
  const m = pick(lang, formsMsg);
  const s = localizeSettings(getSettings(), lang);
  const c = s.contact;
  const hasDetails = c.email || c.phone || c.address || c.hours;
  const q = encodeURIComponent(c.address);

  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', ...orgLd(s) }} />
      <PageHero lang={lang} crumbs={[{ href: '/', label: m.home }, { label: m.contactCrumb }]} title={m.contactTitle} lead={m.contactLead} />
      <section className="pb-28">
        <div className="wrap grid gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
          <div data-reveal="left">
            <ContactForm token={formToken()} prefill={(mesaj || '').slice(0, 500)} />
            <p className="mt-5 text-[0.9375rem] text-ink-2">{m.quotePrompt} <Link href="/teklif-al" className="link font-semibold">{m.quotePromptLink}</Link>{m.quotePromptRest}</p>
          </div>
          <aside className="grid content-start gap-5" data-reveal="right">
            {hasDetails && (
              <div className="card p-7">
                <ul className="grid gap-4">
                  {c.email && <li><span className="block text-sm text-muted">{m.email}</span><a className="link break-all font-semibold" href={`mailto:${c.email}`}>{c.email}</a></li>}
                  {c.phone && <li><span className="block text-sm text-muted">{m.phone}</span><a className="link font-semibold" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>{c.phone}</a></li>}
                  {c.address && <li><span className="block text-sm text-muted">{m.address}</span>{c.address}{' '}
                    <a className="link inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold" href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noopener noreferrer">{m.directions}</a></li>}
                  {c.hours && <li><span className="block text-sm text-muted">{m.hours}</span>{c.hours}</li>}
                </ul>
                <div className="mt-6 border-t border-line pt-5"><SocialIcons lang={lang} socials={s.socials} whatsapp={c.whatsapp} labels /></div>
              </div>
            )}
            {c.address && (
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-stone">
                <MapEmbed title={m.mapTitle(c.address)} src={`https://www.google.com/maps?q=${q}&hl=${m.mapHl}&z=16&output=embed`} showLabel={m.showMap} note={m.mapNote} />
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
