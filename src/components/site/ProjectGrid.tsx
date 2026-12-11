'use client';
import { useState } from 'react';
import type { Project } from '@/lib/types';
import { PROJECT_CATEGORIES } from '@/lib/types';
import { ProjectCard, Empty, categoryLabel } from '@/components/ui/blocks';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { projectsMsg } from '@/lib/messages/projects';
import '@/app/motion-work.css';

/** Kategoriye göre filtrelenebilen proje ızgarası. */
export function ProjectGrid({ projects, limit, showFilters = true }: { projects: Project[]; limit?: number; showFilters?: boolean }) {
  const lang = useLang();
  const m = pick(lang, projectsMsg);
  const [cat, setCat] = useState<string>('all');
  const cats = PROJECT_CATEGORIES.filter((c) => projects.some((p) => p.category === c.id)).map((c) => ({ id: c.id, label: categoryLabel(c.id, lang) }));
  const filtered = projects.filter((p) => !showFilters || cat === 'all' || p.category === cat);
  const list = filtered.slice(0, limit);
  return (
    <div>
      {showFilters && <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={m.filterLabel}>
        {[{ id: 'all', label: m.all }, ...cats].map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}
            aria-controls="proje-grid" className={`work-chip min-h-11 rounded-full border px-5 text-[0.9375rem] font-semibold ${cat === c.id ? 'border-ink bg-ink text-bg' : 'border-[#8A877F] bg-paper hover:border-ink'}`}>
            {c.label}
          </button>
        ))}
      </div>}
      {showFilters && <p className="mb-6 text-sm text-muted" role="status" aria-live="polite">{m.showing(list.length)}{cat !== 'all' ? ` · ${cats.find((c) => c.id === cat)?.label}` : ''}</p>}
      <div id={showFilters ? 'proje-grid' : undefined}>
      {list.length ? (
        <div key={cat} className="work-grid grid gap-x-8 gap-y-14 md:grid-cols-2">
          {list.map((p, i) => <div key={p.slug} className={showFilters && i % 3 === 0 ? 'md:col-span-2' : ''}><ProjectCard lang={lang} p={p} i={i} wide={showFilters && i % 3 === 0} eager={showFilters && i === 0} /></div>)}
        </div>
      ) : <Empty title={m.emptyTitle} text={m.emptyText} />}
      </div>
    </div>
  );
}
