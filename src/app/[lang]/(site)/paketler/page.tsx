import Link from '@/components/i18n/Link';
import type { Metadata } from 'next';
import { ogFor } from '@/lib/site';
import { listPackages, isPurchasable } from '@/lib/data';
import { PageHero, Closing, Faq } from '@/components/ui/blocks';
import { PackageCard } from '@/components/site/PackageCard';
import { getLang } from '@/lib/i18n-server';
import { localePath, localize, pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const m = pick(lang, commerceMsg);
  return {
    title: m.packagesMetaTitle,
    // Satın alınabilir paket yoksa satın alma vaadi vermeyen metin kullanılır.
    description: listPackages().some(isPurchasable) ? m.packagesMetaDesc : m.packagesMetaDescQuote,
    alternates: { canonical: localePath(lang, '/paketler'), languages: { tr: '/paketler', en: localePath('en', '/paketler'), 'x-default': '/paketler' } },
    openGraph: ogFor(lang, '/paketler'),
  };
}

export default async function Packages() {
  const lang = await getLang();
  const m = pick(lang, commerceMsg);
  const packages = listPackages().map((p) => localize(p, lang));
  const anyBuy = packages.some(isPurchasable);
  return (
    <>
      <PageHero lang={lang} crumbs={[{ href: '/', label: m.home }, { label: m.packagesCrumb }]} title={m.packagesTitle}
        lead={anyBuy ? m.packagesLead : m.packagesLeadQuote} />
      <section className="pb-24"><div className="wrap grid items-stretch gap-5 lg:grid-cols-3">{packages.map((p, i) => <PackageCard key={p.slug} p={p} purchasable={isPurchasable(p)} i={i} />)}</div></section>
      <section className="section bg-stone"><div className="wrap grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div data-reveal="left"><h2 className="h2">{m.pricingHow}</h2><p className="mt-5 text-ink-2">{m.pricingTextA}<Link href="/teklif-al" className="link">{m.pricingLink}</Link>{m.pricingTextB}</p></div>
        {/* Son SSS maddesi “Satın al” farkını anlatır; yalnızca satılık paket varken gösterilir. */}
        <Faq items={anyBuy ? m.priceFaq : m.priceFaq.slice(0, 2)} />
      </div></section>
      <Closing lang={lang} title={m.packagesClosing} />
    </>
  );
}
