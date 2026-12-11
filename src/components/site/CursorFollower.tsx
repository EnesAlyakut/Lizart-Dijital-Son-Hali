'use client';
import { useEffect, useRef } from 'react';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';

// Fareyi yumuşakça takip eden halka ve nokta. Bağlantı ve düğmelerin üzerinde büyür;
// sayfaya götüren kartlarda (a.group ya da data-cursor="…") içinde "İncele" yazar.
// Yalnızca fareli cihazlarda ve hareket azaltma tercihi yoksa çalışır; sistem imleci yerinde kalır.
export function CursorFollower() {
  const viewLabel = pick(useLang(), commonMsg).view;
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = ring.current!, d = dot.current!;
    let x = -100, y = -100, rx = x, ry = y, raf = 0;
    const tick = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      r.style.translate = `${rx}px ${ry}px`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      d.style.translate = `${x}px ${y}px`;
      document.documentElement.classList.add('cursor-on');
      const t = e.target as Element;
      const view = t?.closest?.<HTMLElement>('a.group:not([target="_blank"]), [data-cursor]');
      const hot = t?.closest?.('a, button, summary, label, [role="button"], input, select, textarea');
      // Yalnızca değişince yazılır: her harekette DOM'a dokunup yeniden düzen hesaplatmasın.
      const txt = view && (view.dataset.cursor || viewLabel);
      if (txt && label.current!.textContent !== txt) label.current!.textContent = txt;
      r.classList.toggle('is-view', !!view);
      d.classList.toggle('is-view', !!view);
      r.classList.toggle('is-hot', !!hot && !view);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => document.documentElement.classList.remove('cursor-on');
    const down = () => r.classList.add('is-down');
    const up = () => r.classList.remove('is-down');
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); };
  }, [viewLabel]);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true"><span ref={label} className="cursor-label">{viewLabel}</span></div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
