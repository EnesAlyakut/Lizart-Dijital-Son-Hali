'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// data-reveal="up|left|right|tilt" taşıyan öğeleri görünür olunca açar. Sayfa değişiminde yeniden tarar.
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('loaded');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('reveal-ready');
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -24px 0px', threshold: 0.04 });
    // Zaten gözlenen öğeler yeniden ölçülmez; yalnızca yeni eklenenler için konum okunur.
    const seen = new WeakSet<Element>();
    const scan = () => document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      // İlk ekrandaki içerik hiçbir zaman animasyon beklemez.
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add('is-in');
      else io.observe(el);
    });
    scan();
    root.classList.add('reveal-ready');
    // DOM değişiklikleri karede bir kez taranır; yalnızca ana içerik izlenir (imleç, asistan vb. dışarıda kalır).
    let frame = 0;
    const mo = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan(); }); });
    mo.observe(document.getElementById('icerik') ?? document.body, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(frame); root.classList.remove('reveal-ready'); io.disconnect(); mo.disconnect(); };
  }, [path]);
  return null;
}
