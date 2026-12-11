import Link from '@/components/i18n/Link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getOrderByCode, listOrderEvents } from '@/lib/data';
import { localizeOrderItem } from '@/lib/checkout';
import { formatPrice, formatDateTime } from '@/lib/format';
import { ClearCart } from '@/components/commerce/ClearCart';
import { getLang } from '@/lib/i18n-server';
import { pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';
import '@/app/motion-forms.css';

export async function generateMetadata(): Promise<Metadata> {
  return { title: pick(await getLang(), commerceMsg).orderMeta, robots: { index: false, follow: false } };
}

type P = { params: Promise<{ code: string }>; searchParams: Promise<{ yeni?: string }> };

const mask = (e: string) => e.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => `${a}${'•'.repeat(Math.min(6, b.length))}${c}`);

export default async function OrderPage({ params, searchParams }: P) {
  const { code } = await params;
  const { yeni } = await searchParams;
  const lang = await getLang();
  const m = pick(lang, commerceMsg);
  const o = getOrderByCode(code);
  if (!o) notFound();
  const test = o.paymentMode === 'test';
  const t = m.status[o.status];
  const title = test && o.status === 'paid' ? m.testPaidTitle : t.title;
  const text = test && o.status === 'paid' ? m.testPaidText : t.text;
  const events = listOrderEvents(o.id);
  const mark = o.status === 'paid' ? 'M8 12.4l2.8 2.8L16.4 9' : o.status === 'failed' || o.status === 'cancelled' ? 'M9 9l6 6M15 9l-6 6' : 'M12 7.5V12l3 2';

  return (
    <section className="pb-28 pt-12">
      {yeni && <ClearCart />}
      <div className="wrap-narrow">
        {test && <p className="rounded-2xl border-2 border-dashed border-red px-5 py-4 font-bold" role="note">{m.testOrderBanner}</p>}
        <svg viewBox="0 0 24 24" className={`order-mark order-mark--${o.status} mt-10`} aria-hidden="true"><circle cx="12" cy="12" r="10" pathLength={1} /><path d={mark} pathLength={1} /></svg>
        <p className="eyebrow-dot fade-in mt-6">{m.orderEyebrow(o.code)}</p>
        <h1 className="h2 fade-in mt-4" role="status" style={{ ['--delay' as string]: '.06s' }}>{title}</h1>
        <p className="lead fade-in mt-4" style={{ ['--delay' as string]: '.12s' }}>{text}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {o.status === 'pending' && test && <Link href={`/odeme/test/${o.code}`} className="btn btn-dark">{m.backToTest}</Link>}
          {o.status === 'failed' && <Link href="/sepet" className="btn btn-dark">{m.backToCart}</Link>}
          <Link href="/iletisim" className="btn btn-line">{m.contact}</Link>
        </div>

        <div className="card mt-12 p-6 md:p-8" data-reveal="up">
          <h2 className="text-xl">{m.orderDetail}</h2>
          <ul className="mt-5 grid gap-4">
            {o.items.map((raw, k) => {
              const i = localizeOrderItem(raw, lang);
              return (
                <li key={k} className="flex flex-wrap justify-between gap-3 border-b border-line pb-4">
                  <span><strong>{i.name}</strong> × {i.qty}{i.extras.length > 0 && <span className="block text-sm text-ink-2">{m.extraShort}{i.extras.map((e) => e.name).join(', ')}</span>}</span>
                  <span className="font-semibold">{formatPrice(i.lineCents, o.currency, lang)}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex justify-between text-lg font-extrabold"><span>{m.total} <span className="text-sm font-semibold text-muted">{m.exVatParen}</span></span><span>{formatPrice(o.totalCents, o.currency, lang)}</span></p>
          <dl className="mt-6 grid gap-3 border-t border-line pt-5 text-[0.9375rem] sm:grid-cols-2">
            <div><dt className="text-muted">{m.name}</dt><dd className="font-semibold">{o.name}</dd></div>
            <div><dt className="text-muted">{m.email}</dt><dd className="font-semibold">{mask(o.email)}</dd></div>
            <div><dt className="text-muted">{m.created}</dt><dd className="font-semibold">{formatDateTime(o.createdAt, lang)}</dd></div>
            <div><dt className="text-muted">{m.payment}</dt><dd className="font-semibold">{test ? m.testProvider : o.paymentProvider}{o.verifiedAt ? m.verifiedAt(formatDateTime(o.verifiedAt, lang)) : ''}</dd></div>
          </dl>
        </div>

        <div className="mt-10" data-reveal="up">
          <h2 className="text-xl">{m.history}</h2>
          <ol className="mt-4 grid gap-3 border-l border-line pl-6">
            {events.map((e, k) => <li key={k} className="order-event relative" style={{ ['--k' as string]: k }}><span className="absolute -left-[29px] top-2 h-2.5 w-2.5 rounded-full bg-red" aria-hidden="true" /><p className="font-semibold">{m.eventDetail(e.detail)}</p><p className="text-sm text-muted">{formatDateTime(e.createdAt, lang)}</p></li>)}
          </ol>
        </div>
        <p className="mt-10 text-sm text-muted">{m.privateUrl}</p>
      </div>
    </section>
  );
}
