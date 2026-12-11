'use client';
import { useState } from 'react';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { homeMsg } from '@/lib/messages/home';

/** Kayan hizmet şeridi; WCAG 2.2.2 gereği durdurulabilir. */
export function PausableMarquee({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  const m = pick(useLang(), homeMsg).marquee;
  const row = (hidden: boolean) => (
    <ul className="marquee__track" aria-hidden={hidden || undefined} style={{ animationPlayState: paused ? 'paused' : undefined }}>
      {items.map((t, i) => (
        <li key={i} className="flex items-center whitespace-nowrap text-[clamp(1.25rem,2.4vw,1.875rem)] font-semibold tracking-[-0.02em] text-ink-2">
          {t}<span className="mx-7 h-1.5 w-1.5 rounded-full bg-red" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative border-y border-line bg-paper">
      <div className="marquee py-5" aria-label={m.label}><div className="marquee__row">{row(false)}{row(true)}</div></div>
      <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused}
        className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-paper hover:border-ink"
        aria-label={paused ? m.play : m.pause}>
        {paused
          ? <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true"><path d="M5 3l8 5-8 5z" fill="currentColor" /></svg>
          : <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor" /></svg>}
      </button>
    </div>
  );
}
