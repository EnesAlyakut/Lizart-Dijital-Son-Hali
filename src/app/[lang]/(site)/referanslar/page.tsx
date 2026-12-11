import Image from 'next/image';
import Link from '@/components/i18n/Link';
import type { Metadata } from 'next';
import { ogFor } from '@/lib/site';
import { REF_GROUPS } from '@/lib/references';
import { listRefs } from '@/lib/refs';
import { PageHero, Closing, Arrow } from '@/components/ui/blocks';
import { getLang } from '@/lib/i18n-server';
import { localePath, pick } from '@/lib/i18n';
import { referencesMsg } from '@/lib/messages/projects';
import '@/app/references.css';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const m = pick(lang, referencesMsg);
  const path = '/referanslar';
  return {
    title: m.title,
    description: m.metaDescription,
    alternates: { canonical: localePath(lang, path), languages: { tr: path, en: localePath('en', path), 'x-default': path } },
    openGraph: ogFor(lang, path),
  };
}

const BASE = '/referanslar';
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };

export default async function References({ searchParams }: { searchParams: Promise<{ kategori?: string }> }) {
  const { kategori } = await searchParams;
  const lang = await getLang();
  const m = pick(lang, referencesMsg);
  const en = lang === 'en';
  const refs = listRefs();
  // Boş kategori sekmesi gizli; elle yazılan boş kategori adresi de tüm listeye düşer.
  const active = REF_GROUPS.find((g) => g.id === kategori && refs.some((r) => r.group === g.id));
  const list = active ? refs.filter((r) => r.group === active.id) : refs;
  const tabs = [{ id: '', label: m.all, n: refs.length }, ...REF_GROUPS.map((g) => ({ id: g.id, label: en ? g.label_en : g.label, n: refs.filter((r) => r.group === g.id).length }))].filter((t) => t.n > 0);
  const sectors = new Set(refs.map((r) => (en ? r.sectorEn || r.sector : r.sector))).size;
  const views = refs.reduce((s, r) => s + r.shots.pc.length + r.shots.mobil.length, 0);
  const n = list.length;
  const sectionTitle = active ? m.groupSection(en ? active.label_en : active.label) : m.allSection;

  return (
    <>
      <PageHero lang={lang} crumbs={[{ href: '/', label: m.home }, { label: m.title }]} title={m.title} lead={m.lead(refs.length)} />

      <div className="wrap ra-statbar">
        <dl className="ra-stats">
          <div><dt>{m.statSites}</dt><dd>{refs.length}</dd></div>
          <div><dt>{m.statSectors}</dt><dd>{sectors}</dd></div>
          <div><dt>{m.statViews}</dt><dd>{views}</dd></div>
        </dl>
      </div>

      <section className="ra-section" aria-labelledby="ra-section-title">
        <div className="wrap ra-bar">
          <h2 id="ra-section-title" className="ra-bar__title">{sectionTitle}<span>{n}</span></h2>
          <nav aria-label={m.tabsLabel}>
            <ul className="ra-tabs">
              {tabs.map((t) => (
                <li key={t.id || 'tumu'}>
                  <Link href={t.id ? `${BASE}?kategori=${t.id}` : BASE} scroll={false} aria-current={(active?.id ?? '') === t.id ? 'page' : undefined} className="ra-tab">
                    {t.label}<span>{t.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <ul key={active?.id ?? 'tumu'} className="wrap ra-grid">
          {list.map((r, i) => {
            const sector = en ? r.sectorEn || r.sector : r.sector;
            const [pc1] = r.shots.pc, [m1] = r.shots.mobil;
            return (
              <li key={r.slug} className="ra-item" data-reveal="up" style={{ ['--i' as string]: i % 3 }}>
                <article className="ra-card" aria-labelledby={`ra-${r.slug}`}>
                  <div className={`ra-panel ra-tint-${i % 3}`}>
                    <div className="ra-browser">
                      <div className="ra-browser__bar" aria-hidden="true"><i /><i /><i /><span>{host(r.url)}</span></div>
                      <div className="ra-browser__screen">
                        {pc1 && <Image src={pc1} alt={m.pc1(r.name)} fill sizes="(max-width: 699px) 85vw, (max-width: 1099px) 42vw, 360px" loading={i < 3 ? 'eager' : undefined} fetchPriority={i === 0 ? 'high' : undefined} className="ra-shot" />}
                      </div>
                    </div>
                    {m1 && <div className="ra-phone"><div className="ra-phone__screen"><Image src={m1} alt={m.mobile1(r.name)} fill sizes="(max-width: 699px) 20vw, (max-width: 1099px) 10vw, 90px" className="ra-shot" /></div></div>}
                  </div>
                  <div className="ra-meta">
                    <div className="ra-meta__text">
                      <h3 id={`ra-${r.slug}`} className="ra-name">
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="ra-link">{r.name}<span className="sr-only">{m.newTab}</span></a>
                      </h3>
                      <p className="ra-sub"><span className="ra-sector">{sector}</span><span className="ra-host">{host(r.url)}</span></p>
                    </div>
                    <span className="ra-go" aria-hidden="true"><Arrow /></span>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </section>
      <Closing lang={lang} title={m.closing} button={m.closingButton} href="/teklif-al" />
    </>
  );
}
