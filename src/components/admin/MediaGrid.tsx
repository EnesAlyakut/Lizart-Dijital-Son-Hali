'use client';
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';

export type GridItem = { path: string; url: string; href: string; alt: string; dims: string; size: string; builtin: boolean };
const noop = () => () => {};

/** Küçük resim ızgarası. Arama kutusu JS ile çalışır; JS yoksa yalnızca ızgara görünür. */
export function MediaGrid({ items, selected }: { items: GridItem[]; selected?: string }) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [term, setTerm] = useState('');
  const t = term.trim().toLocaleLowerCase('tr');
  const shown = t ? items.filter((i) => `${i.path} ${i.alt}`.toLocaleLowerCase('tr').includes(t)) : items;
  return (
    <div className="grid gap-4">
      {hydrated && (
        <div className="field">
          <label htmlFor="m-search" className="sr-only">Görsel ara</label>
          <input id="m-search" type="search" className="input" placeholder="Yol ya da açıklamaya göre ara…" value={term} onChange={(e) => setTerm(e.target.value)} />
          <p role="status" aria-live="polite" className="hint">{t ? `${shown.length} sonuç` : `${items.length} görsel`}</p>
        </div>
      )}
      {shown.length === 0 ? <p className="adm-card text-muted">{t ? 'Aramanızla eşleşen görsel yok.' : 'Bu bölümde görsel yok.'}</p> : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-4">
          {shown.map((i) => {
            const on = i.path === selected;
            return (
              <li key={i.path}>
                <Link href={i.href} aria-current={on ? 'true' : undefined} className={`group block overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-18px_rgb(24_24_24/.25)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${on ? 'border-[#93C572] ring-2 ring-[#B9DBA2]' : 'border-[#E3E6DE] hover:border-[#C9DDB9]'}`}>
                  <span className="block aspect-[4/3] bg-[repeating-conic-gradient(#F1F4EC_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.url} alt={i.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </span>
                  <span className="grid gap-1 p-3">
                    <span className="truncate text-xs font-semibold" title={i.path}>{i.path.split('/').pop()}</span>
                    <span className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted"><span>{i.dims}</span><span>{i.size}</span></span>
                    {i.builtin && <span className="text-[0.7rem] font-bold uppercase tracking-wide text-[#3F6B22]">Yerleşik</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
