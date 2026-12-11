'use client';
import Link from '@/components/i18n/Link';
import { useEffect, useState, useTransition } from 'react';
import { readCart, writeCart, onCartChange, type CartLine } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { quoteCart } from '@/app/[lang]/(site)/sepet/actions';
import type { ResolvedItem } from '@/lib/checkout';
import { Empty } from '@/components/ui/blocks';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';
import '@/app/motion-forms.css';

type Resolved = { items: ResolvedItem[]; dropped: string[]; currency: string };

/** Sepeti sunucudan doğrulanmış hâliyle gösterir. `editable` ise adet değiştirme ve silme sunar. */
export function useResolvedCart() {
  const [lines, setLines] = useState<CartLine[] | null>(null);
  const [data, setData] = useState<Resolved | null>(null);
  const [, start] = useTransition();
  useEffect(() => { const u = () => setLines(readCart()); u(); return onCartChange(u); }, []);
  useEffect(() => { if (lines) start(async () => setData(await quoteCart(lines))); }, [lines]);
  return { lines, data };
}

export function CartSummary({ editable }: { editable: boolean }) {
  const lang = useLang();
  const m = pick(lang, commerceMsg);
  const { lines, data } = useResolvedCart();
  const [leaving, setLeaving] = useState<number | null>(null);
  if (!lines || !data) return <p className="cart-loading card p-8 text-ink-2" aria-live="polite">{m.cartLoading}</p>;
  if (!data.items.length) {
    return (
      <div className="grid gap-4">
        {data.dropped.length > 0 && <p role="alert" className="rounded-2xl bg-red-soft px-4 py-3 font-semibold text-[#3B5E1A]">{m.droppedEmpty}{data.dropped.join(', ')}</p>}
        <Empty title={m.emptyTitle} text={m.emptyText}
          action={<div className="flex flex-wrap justify-center gap-3"><Link href="/paketler" className="btn btn-dark">{m.packagesBtn}</Link><Link href="/teklif-al" className="btn btn-line">{m.quoteBtn}</Link></div>} />
      </div>
    );
  }
  const total = data.items.reduce((n, i) => n + i.lineCents, 0);
  const update = (idx: number, qty: number) => {
    const valid = lines.filter((l) => data.items.some((i) => i.slug === l.slug));
    writeCart(qty > 0 ? valid.map((l, k) => (k === idx ? { ...l, qty } : l)) : valid.filter((_, k) => k !== idx));
  };
  return (
    <div className="grid gap-6">
      {data.dropped.length > 0 && <p role="alert" className="rounded-2xl bg-red-soft px-4 py-3 font-semibold text-[#3B5E1A]">{m.dropped}{data.dropped.join(', ')}</p>}
      <ul className="grid gap-4">
        {data.items.map((it, idx) => (
          <li key={`${it.slug}-${idx}`} className={`cart-line card grid gap-5 p-6 md:p-7${leaving === idx ? ' is-leaving' : ''}`} style={{ ['--n' as string]: idx }}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><h3 className="text-xl">{it.name}</h3>{it.extras.length > 0 && <p className="mt-1 text-[0.9375rem] text-ink-2">{m.extrasPrefix}{it.extras.map((e) => e.name).join(', ')}</p>}</div>
              <p key={it.lineCents} className="cart-num text-xl font-extrabold">{formatPrice(it.lineCents, data.currency, lang)}</p>
            </div>
            <div className="grid gap-4 text-[0.9375rem] md:grid-cols-[1.3fr_1fr]">
              <div><p className="font-semibold">{m.scope}</p><ul className="mt-2 grid gap-1 text-ink-2">{it.features.map((f) => <li key={f} className="flex gap-2"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red" aria-hidden="true" />{f}</li>)}</ul></div>
              <dl className="grid content-start gap-2 text-ink-2"><div><dt className="font-semibold text-ink">{m.delivery}</dt><dd>{it.delivery}</dd></div><div><dt className="font-semibold text-ink">{m.revisions}</dt><dd>{it.revisions}</dd></div></dl>
            </div>
            {editable && (
              <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
                <label htmlFor={`qty-${idx}`} className="font-semibold">{m.qty}</label>
                <select id={`qty-${idx}`} className="input w-24" value={it.qty} onChange={(e) => update(idx, Number(e.target.value))}>{Array.from({ length: 10 }, (_, k) => <option key={k + 1}>{k + 1}</option>)}</select>
                <button type="button" className="btn btn-line btn-sm ml-auto" disabled={leaving !== null} onClick={() => { setLeaving(idx); setTimeout(() => { setLeaving(null); update(idx, 0); }, 260); }}>{m.remove}</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="cart-total-card card flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="text-lg">{m.total} <span className="text-sm text-muted">{m.exVatParen}</span></p>
        <p key={total} className="cart-num text-2xl font-extrabold">{formatPrice(total, data.currency, lang)}</p>
      </div>
      {editable && <div className="flex flex-wrap justify-end gap-3"><Link href="/paketler" className="btn btn-line">{m.keepShopping}</Link><Link href="/odeme" className="btn btn-red">{m.toCheckout}</Link></div>}
    </div>
  );
}
