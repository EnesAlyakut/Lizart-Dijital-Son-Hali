import type { Metadata } from 'next';
import { formToken } from '@/lib/auth';
import { activeProvider } from '@/lib/payments';
import { Crumbs } from '@/components/ui/blocks';
import { CheckoutForm } from './CheckoutForm';
import { getLang } from '@/lib/i18n-server';
import { pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';

export async function generateMetadata(): Promise<Metadata> {
  return { title: pick(await getLang(), commerceMsg).checkout, robots: { index: false, follow: false } };
}

export default async function Checkout() {
  const lang = await getLang();
  const m = pick(lang, commerceMsg);
  const provider = activeProvider();
  return (
    <section className="pb-28 pt-8 md:pt-12">
      <div className="wrap">
        <Crumbs lang={lang} items={[{ href: '/', label: m.home }, { href: '/sepet', label: m.cart }, { label: m.checkout }]} />
        <h1 className="h2 mt-10">{m.checkout}</h1>
        <div className="mt-10"><CheckoutForm token={formToken()} testMode={provider?.mode !== 'live'} /></div>
      </div>
    </section>
  );
}
