'use client';
import { useState } from 'react';

// Tıklayınca yüklenen harita: Google Haritalar iframe'i (ve çerezleri) ziyaretçi istemeden yüklenmez.
export function MapEmbed({ src, title, showLabel, note }: { src: string; title: string; showLabel: string; note: string }) {
  const [shown, setShown] = useState(false);
  if (shown) {
    // Düğme kaybolduğu için odak haritaya taşınır.
    return <iframe ref={(el) => el?.focus()} title={title} src={src} className="block aspect-[4/3] w-full border-0" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />;
  }
  return (
    <div className="grid aspect-[4/3] w-full place-content-center justify-items-center gap-3 p-6 text-center">
      <svg viewBox="0 0 24 24" className="h-8 w-8 text-ink-2" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><circle cx="12" cy="10" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
      <button type="button" className="btn btn-dark btn-sm" onClick={() => setShown(true)}>{showLabel}</button>
      <p className="max-w-[28em] text-sm text-ink-2">{note}</p>
    </div>
  );
}
