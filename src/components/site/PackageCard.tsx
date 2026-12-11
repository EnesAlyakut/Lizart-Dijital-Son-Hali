'use client';
import Link from '@/components/i18n/Link';
import { useState } from 'react';
import type { Package } from '@/lib/types';
import { formatPrice } from '@/lib/format';
import { addToCart } from '@/lib/cart';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';
import '@/app/motion-forms.css';

/** Paket kartı. Fiyatı tanımlı ve satışa açık paketlerde "Satın Al", diğerlerinde "Teklif Al" gösterir. */
export function PackageCard({ p, purchasable, i = 0 }: { p: Package; purchasable: boolean; i?: number }) {
  const lang = useLang();
  const m = pick(lang, commerceMsg);
  const [extras, setExtras] = useState<string[]>([]);
  const [added, setAdded] = useState(false);
  const dark = p.featured;
  const total = (p.priceCents ?? 0) + p.extras.filter((e) => extras.includes(e.id)).reduce((n, e) => n + e.priceCents, 0);

  return (
    <article className={`pkg-card ${dark ? 'pkg-card--featured ' : ''}relative flex h-full flex-col rounded-[var(--radius-panel)] border p-8 md:p-9 ${dark ? 'on-dark border-transparent bg-dark text-bg' : 'border-line bg-paper'}`} data-reveal="up" style={{ ['--i' as string]: i }}>
      {p.featured && <span className="pkg-badge mb-5 self-start rounded-full bg-red px-3 py-1 text-[0.8rem] font-bold text-ink">{m.recommended}</span>}
      <h3 className="text-[1.75rem]">{p.name}</h3>
      <p className={`mt-3 ${dark ? 'text-bg/75' : 'text-ink-2'}`}>{p.summary}</p>
      <p className="mt-6 text-[1.75rem] font-extrabold tracking-[-0.03em]">
        {purchasable ? <span key={total} className="pkg-price">{formatPrice(total, p.currency, lang)}</span> : <span className="text-xl">{m.askPrice}</span>}
        {purchasable && <span className={`ml-2 text-sm font-semibold ${dark ? 'text-bg/65' : 'text-muted'}`}>{m.exVat}</span>}
      </p>
      <ul className="mt-7 grid gap-3">
        {p.features.map((f, k) => (
          <li key={f} className="pkg-feat flex gap-3" style={{ ['--f' as string]: k }}>
            <span className={`mt-1.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${dark ? 'bg-red' : 'bg-red-soft'}`} aria-hidden="true">
              <svg viewBox="0 0 16 16" className="h-3 w-3"><path d="M4 8.4l2.6 2.6L12 5.6" pathLength={1} fill="none" stroke={dark ? '#181818' : '#4E7A23'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <dl className={`mt-7 grid gap-2 border-t pt-5 text-[0.9375rem] ${dark ? 'border-dark-line text-bg/80' : 'border-line text-ink-2'}`}>
        <div><dt className="inline font-semibold">{m.deliveryLabel}</dt><dd className="inline">{p.delivery}</dd></div>
        <div><dt className="inline font-semibold">{m.revisionsLabel}</dt><dd className="inline">{p.revisions}</dd></div>
      </dl>
      {purchasable && p.extras.length > 0 && (
        <fieldset className="mt-5 grid gap-2">
          <legend className="mb-2 font-semibold">{m.extrasLegend}</legend>
          {p.extras.map((e) => (
            <label key={e.id} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" className="h-5 w-5 accent-[#93C572]" checked={extras.includes(e.id)} onChange={(ev) => setExtras((x) => (ev.target.checked ? [...x, e.id] : x.filter((v) => v !== e.id)))} />
              <span className="flex-1">{e.name}</span><span className="font-semibold">+{formatPrice(e.priceCents, p.currency, lang)}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="mt-auto pt-8">
        {purchasable ? (
          <div className="grid gap-3">
            <button type="button" className="btn btn-red w-full" onClick={() => { addToCart({ slug: p.slug, extras, qty: 1 }); setAdded(true); }}>{m.addToCart}</button>
            <p aria-live="polite" className="min-h-6 text-center text-[0.9375rem]">{added && <span className="pkg-added">{m.added} <Link href="/sepet" className="link">{m.goToCart}</Link></span>}</p>
          </div>
        ) : (
          <Link href={`/teklif-al?paket=${encodeURIComponent(p.slug)}`} className={`btn w-full ${dark ? 'btn-red' : 'btn-dark'}`}>{m.getQuote}</Link>
        )}
      </div>
    </article>
  );
}
