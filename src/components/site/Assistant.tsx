'use client';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { assistantMsg } from '@/lib/messages/common';

// Lizart Asistan düğmesi: sayfayla yalnızca bu küçük parça gelir. Sohbet paneli ve yanıt listeleri
// (AssistantPanel.tsx) ilk açılışta yüklenir; düğmenin üzerine gelince ya da odaklanınca önceden indirilir.
const loadPanel = () => import('./AssistantPanel');
const AssistantPanel = dynamic(loadPanel, { ssr: false });

export type AssistantContact = { phone: string; email: string; address: string };

export function Assistant({ whatsapp, hours, contact }: { whatsapp: string; hours: string; contact: AssistantContact }) {
  const lang = useLang();
  const m = pick(lang, assistantMsg);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false); // panel bir kez açıldıktan sonra bağlı kalır
  const fab = useRef<HTMLButtonElement>(null);
  const warm = () => { void loadPanel(); };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3 max-sm:bottom-3 max-sm:right-3">
      {used && <AssistantPanel open={open} setOpen={setOpen} fab={fab} whatsapp={whatsapp} hours={hours} contact={contact} />}
      {/* Panel kapalıyken DOM'da yoktur; aria-controls yalnızca açıkken verilir. */}
      <button ref={fab} type="button" aria-expanded={open} aria-controls={open ? 'lizart-asistan' : undefined} aria-label={open ? m.close : m.open} onPointerEnter={warm} onFocus={warm} onClick={() => { setUsed(true); setOpen((v) => !v); }}
        className="inline-flex h-14 items-center gap-2.5 rounded-full bg-ink px-5 font-bold text-bg shadow-[0_14px_30px_rgba(24,24,24,.28)] transition-transform hover:scale-[1.03] max-sm:px-4">
        <span className="relative grid h-7 w-7 place-items-center">
          <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true"><path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M8 10.5h8M8 14h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red ring-2 ring-ink" aria-hidden="true" />
        </span>
        <span className={open ? 'sr-only' : 'max-sm:sr-only'}>{open ? m.close : m.fab}</span>
      </button>
    </div>
  );
}
