'use client';
import { useEffect, useState } from 'react';

// Yazının ara başlıklarından içindekiler listesi; kaydırdıkça okunan başlık vurgulanır.
export function PostToc({ title, items }: { title: string; items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? '');
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (seen[0]) setActive(seen[0].target.id);
    }, { rootMargin: '-15% 0px -70% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  if (items.length < 2) return null;
  return (
    <nav className="post-toc" aria-label={title}>
      <p className="post-toc__title">{title}</p>
      <ol>
        {items.map((i, n) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? 'location' : undefined}>
              <span className="post-toc__n" aria-hidden="true">{String(n + 1).padStart(2, '0')}</span>{i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
