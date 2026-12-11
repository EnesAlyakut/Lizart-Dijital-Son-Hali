'use client';
import { useEffect, useRef, useState } from 'react';

/** Ekrana girince sıfırdan hedefe sayar. Sunucu çıktısında ve JS kapalıyken gerçek değer görünür. */
export function CountOnView({ to }: { to: number }) {
  const [n, setN] = useState(to);
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Açılışta zaten görünüyorsa saymaya gerek yok; aksi hâlde sayı görünmeden önce sıfırlanır (son sayı → 0 sıçraması olmaz).
    if (node.getBoundingClientRect().top < innerHeight) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1200);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(node);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={el}>{n}</span>;
}
