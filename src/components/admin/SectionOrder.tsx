'use client';
import { useState } from 'react';

type Item = { id: string; label: string; visible: boolean };

/** Ana sayfa bölümlerini yukarı/aşağı taşıyıp gizleme. Sıra gizli alanlarla forma gönderilir. */
export function SectionOrder({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState(initial);
  const [moved, setMoved] = useState<string | null>(null);
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    setMoved(next[j].id);
  };
  return (
    <div>
      <p className="mb-3 flex items-center gap-3 rounded-xl bg-stone px-4 py-3 text-sm font-semibold"><span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-xs text-bg">1</span>İlk ekran (her zaman en üstte)</p>
      <ol className="grid gap-2" aria-label="Bölüm sırası">
        {items.map((it, i) => (
          <li key={it.id} className={`adm-row flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-paper px-3 py-2.5 ${moved === it.id ? 'adm-row--moved' : ''} ${it.visible ? '' : 'opacity-55'}`} onAnimationEnd={() => setMoved(null)}>
            <input type="hidden" name="sections" value={`${it.id}:${it.visible ? 1 : 0}`} />
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-stone text-xs font-bold">{i + 2}</span>
            <span className="flex-1 font-semibold">{it.label}</span>
            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#4E7A23]" checked={it.visible} onChange={(e) => setItems(items.map((x) => (x.id === it.id ? { ...x, visible: e.target.checked } : x)))} />
              Görünsün
            </label>
            <button type="button" className="adm-icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${it.label} bölümünü yukarı taşı`}>↑</button>
            <button type="button" className="adm-icon" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`${it.label} bölümünü aşağı taşı`}>↓</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
