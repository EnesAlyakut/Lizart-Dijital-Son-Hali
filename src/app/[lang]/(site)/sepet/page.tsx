import type { Metadata } from 'next';
import { Crumbs } from '@/components/ui/blocks';
import { CartSummary } from '@/components/commerce/CartSummary';
import { getLang } from '@/lib/i18n-server';
import { pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';

export async function generateMetadata(): Promise<Metadata> {
  return { title: pick(await getLang(), commerceMsg).cart, robots: { index: false, follow: false } };
}

export default async function Cart() {
  const lang = await getLang();
  const m = pick(lang, commerceMsg);
  return (
    <section className="pb-28 pt-8 md:pt-12">
      <div className="wrap-narrow">
        <Crumbs lang={lang} items={[{ href: '/', label: m.home }, { label: m.cart }]} />
        <h1 className="h2 mt-10">{m.cart}</h1>
        <p className="mt-4 text-ink-2">{m.cartLead}</p>
        <div className="mt-10"><CartSummary editable /></div>
      </div>
    </section>
  );
}
