import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getOrderByCode, setOrderStatus } from '@/lib/data';
import { localizeOrderItem } from '@/lib/checkout';
import { formatPrice } from '@/lib/format';
import { getLang } from '@/lib/i18n-server';
import { localePath, pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';

export async function generateMetadata(): Promise<Metadata> {
  return { title: pick(await getLang(), commerceMsg).testPayTitle, robots: { index: false, follow: false } };
}

type P = { params: Promise<{ code: string }> };

// Test sağlayıcısının ödeme ekranı. Gerçek tahsilat yapılmaz; yalnızca akışı denemek içindir.
async function decide(code: string, result: 'paid' | 'failed') {
  'use server';
  const o = getOrderByCode(code);
  if (o && o.paymentMode === 'test' && o.status === 'pending') {
    setOrderStatus(o.id, result, { verified: true, ref: `TEST-${Date.now().toString(36).toUpperCase()}`, by: 'test-sağlayıcı' });
  }
  redirect(localePath(await getLang(), `/siparis/${code}?yeni=1`));
}

export default async function TestPayment({ params }: P) {
  const { code } = await params;
  const lang = await getLang();
  const m = pick(lang, commerceMsg);
  const o = getOrderByCode(code);
  if (!o || o.paymentMode !== 'test') notFound();
  if (o.status !== 'pending') redirect(localePath(lang, `/siparis/${code}`));
  return (
    <section className="pb-28 pt-12">
      <div className="wrap-narrow">
        <p className="rounded-2xl bg-red px-5 py-4 text-lg font-extrabold text-ink" role="note">{m.testBanner}</p>
        <h1 className="h2 mt-10">{m.testPayTitle}</h1>
        <p className="mt-4 text-ink-2">{m.testLead}</p>
        <div className="card mt-8 p-6">
          <p className="text-sm text-muted">{m.orderCode}</p><p className="font-bold">{o.code}</p>
          <ul className="mt-4 grid gap-1">{o.items.map((i, k) => <li key={k} className="flex justify-between gap-4"><span>{localizeOrderItem(i, lang).name} × {i.qty}</span><span>{formatPrice(i.lineCents, o.currency, lang)}</span></li>)}</ul>
          <p className="mt-4 flex justify-between border-t border-line pt-4 text-lg font-extrabold"><span>{m.total}</span><span>{formatPrice(o.totalCents, o.currency, lang)}</span></p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <form action={decide.bind(null, o.code, 'paid')}><button className="btn btn-dark" type="submit">{m.markPaid}</button></form>
          <form action={decide.bind(null, o.code, 'failed')}><button className="btn btn-line" type="submit">{m.markFailed}</button></form>
        </div>
      </div>
    </section>
  );
}
