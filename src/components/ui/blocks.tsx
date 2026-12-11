import Link from '@/components/i18n/Link';
import Image from 'next/image';
import type { Service, Project, FaqItem, Step } from '@/lib/types';
import { PROJECT_CATEGORIES } from '@/lib/types';
import { pick, type Lang } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';

/* Ortak sayfa blokları. Tüm genel sayfalar bunları kullanır; yeni kart dizilimi icat etmeden önce burada arayın. */

export const Arrow = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 20 20" className={`arrow h-5 w-5 ${className}`} aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function Crumbs({ items, lang = 'tr' }: { items: { href?: string; label: string }[]; lang?: Lang }) {
  return (
    <nav aria-label={pick(lang, commonMsg).crumbs} className="text-[0.9375rem] text-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-line">/</span>}
            {it.href ? <Link href={it.href} className="relative hover:text-ink hover:underline before:absolute before:inset-x-0 before:-inset-y-2.5">{it.label}</Link> : <span aria-current="page" className="text-ink">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** İç sayfa başlığı. `aside` sağ tarafa görsel ya da kısa bilgi koymak için. */
export function PageHero({ crumbs, title, lead, children, aside, lang }: { crumbs: { href?: string; label: string }[]; title: string; lead?: string; children?: React.ReactNode; aside?: React.ReactNode; lang?: Lang }) {
  return (
    <section className="pb-16 pt-8 md:pb-24 md:pt-12">
      <div className="wrap">
        <div className="fade-in"><Crumbs items={crumbs} lang={lang} /></div>
        <div className={`mt-10 grid items-end gap-10 ${aside ? 'lg:grid-cols-[1.15fr_.85fr]' : ''}`}>
          <div>
            {/* Ana sayfa kahramanıyla aynı dil: kelimeler sırayla yükselir, açıklama ardından süzülür (JS gerekmez). */}
            <h1 className="display page-hero__title">
              {title.split(' ').filter(Boolean).map((w, i, all) => <span key={i}><span className="hero-word" style={{ ['--i' as string]: i }}>{w}</span>{i < all.length - 1 ? ' ' : null}</span>)}
            </h1>
            {lead && <p className="lead mt-6 fade-in" style={{ ['--delay' as string]: '.12s' }}>{lead}</p>}
            {children && <div className="mt-8 fade-in" style={{ ['--delay' as string]: '.15s' }}>{children}</div>}
          </div>
          {aside && <div data-reveal="right">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

// even: altındaki içerik eşit iki sütunsa (ör. proje kartları) başlık satırı da aynı sütunlara oturur.
export function SectionHead({ title, lead, id, action, edit, even = false }: { title: string; lead?: string; id?: string; action?: React.ReactNode; edit?: { title?: string; lead?: string }; even?: boolean }) {
  return (
    // Açıklama yoksa başlık tüm genişliği alır (tek satır), bağlantı sağ uçta başlıkla aynı taban çizgisinde durur.
    <div className={`mb-12 grid gap-6 md:mb-16 md:gap-8 ${!lead ? 'items-start md:grid-cols-[1fr_auto] md:items-baseline' : `items-start ${even ? 'md:grid-cols-2' : 'md:grid-cols-[1fr_1.1fr]'}`}`} data-reveal="up">
      <div><h2 id={id} className="h2" data-edit={edit?.title}>{title}</h2><span className="grow-line" aria-hidden="true" /></div>
      <div className={`flex flex-col items-start gap-5 ${lead ? 'md:justify-self-start' : 'md:justify-self-end'}`}>
        {lead && <p className="max-w-[32em] text-ink-2 md:pt-1.5" data-edit={edit?.lead}>{lead}</p>}
        {action}
      </div>
    </div>
  );
}

/** Hizmet kartı: hafif görsel yakınlaşma ve yeşil vurgu. */
export function ServiceCard({ s, i = 0, size = 'md', lang = 'tr' }: { s: Service; i?: number; size?: 'md' | 'lg'; lang?: Lang }) {
  return (
    <Link href={`/hizmetler/${s.slug}`} className="group card relative flex h-full flex-col overflow-hidden transition-[border-color] hover:border-ink" data-reveal="up" style={{ ['--i' as string]: i }}>
      <div className={`relative overflow-hidden ${size === 'lg' ? 'aspect-[16/10]' : 'aspect-[3/2]'}`}>
        <Image src={s.image} alt="" fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover transition-transform duration-500 [transition-timing-function:var(--ease-out-soft)] group-hover:scale-[1.025]" />
      </div>
      <span className="h-[3px] w-full origin-left scale-x-0 bg-red transition-transform duration-500 [transition-timing-function:var(--ease-out-soft)] group-hover:scale-x-100 motion-reduce:transition-none" aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-3 p-6 md:p-7">
        <h3 className="text-[1.375rem]" data-edit={`service:${s.id}:title`}>{s.title}</h3>
        <p className="text-ink-2" data-edit={`service:${s.id}:short`}>{s.short}</p>
        <span className="mt-auto inline-flex items-center gap-2 pt-2 font-bold text-red-ink">{pick(lang, commonMsg).viewService} <Arrow /></span>
      </div>
    </Link>
  );
}

export const categoryLabel = (c: string, lang: Lang = 'tr') => (lang === 'en' ? commonMsg.en.categories[c] : undefined) ?? PROJECT_CATEGORIES.find((x) => x.id === c)?.label ?? c;

export function ConceptTag({ lang = 'tr' }: { lang?: Lang }) {
  return <span className="tag tag-concept">{pick(lang, commonMsg).concept}</span>;
}

/** Büyük görselli proje kartı. `eager`: sayfanın ilk görünen kartı (LCP adayı), görsel öncelikli yüklenir. */
export function ProjectCard({ p, i = 0, wide = false, eager = false, lang = 'tr' }: { p: Project; i?: number; wide?: boolean; eager?: boolean; lang?: Lang }) {
  return (
    <Link href={`/projeler/${p.slug}`} className="group block" data-reveal={i % 2 ? 'right' : 'left'} style={{ ['--i' as string]: i % 3 }}>
      <div className={`relative overflow-hidden rounded-[var(--radius-panel)] bg-stone ${wide ? 'aspect-[16/9]' : 'aspect-[4/3]'}`} data-reveal="wipe">
        {/* alt boş: bağlantı metni zaten başlığı içeriyor, ekran okuyucu iki kez okumasın. */}
        <Image src={p.image} alt="" fill sizes="(max-width: 768px) 100vw, 60vw" loading={eager ? 'eager' : undefined} fetchPriority={eager ? 'high' : undefined} className="object-cover transition-transform duration-500 [transition-timing-function:var(--ease-out-soft)] group-hover:scale-[1.025]" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="tag bg-paper">{categoryLabel(p.category, lang)}</span>
          {p.isSolution ? <span className="tag bg-[#E3EED6] text-[#2F4A22]">{pick(lang, commonMsg).solution}</span> : p.isConcept && <ConceptTag lang={lang} />}
        </div>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <h3 className="text-[1.375rem] group-hover:underline group-hover:decoration-red group-hover:decoration-2 group-hover:underline-offset-4">{p.title}</h3>
          <p className="mt-2 text-ink-2">{p.summary}</p>
        </div>
        <span className="mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:border-red group-hover:bg-red group-hover:text-ink" aria-hidden="true"><Arrow /></span>
      </div>
    </Link>
  );
}

export function Steps({ steps, dark = false, editPrefix }: { steps: Step[]; dark?: boolean; editPrefix?: string }) {
  return (
    <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
      <span aria-hidden="true" className={`steps-line pointer-events-none absolute left-5 top-5 h-[calc(100%-2.5rem)] w-0.5 md:left-5 md:right-0 md:h-0.5 md:w-auto ${dark ? 'bg-[#B9DBA2]/35' : 'bg-line'}`} />
      {steps.map((s, i) => (
        <li key={i} className="relative pl-14 md:pl-0 md:pt-14" data-reveal="up" style={{ ['--i' as string]: i }}>
          <span className={`absolute left-0 top-0 z-10 grid h-10 w-10 place-items-center rounded-full border text-sm font-extrabold ${dark ? 'border-dark-line bg-dark text-bg' : 'border-line bg-bg'}`}>{String(i + 1).padStart(2, '0')}</span>
          <h3 className="text-xl" data-edit={editPrefix && `${editPrefix}.${i + 1}.title`}>{s.title}</h3>
          <p className={`mt-2 ${dark ? 'text-bg/72' : 'text-ink-2'}`} data-edit={editPrefix && `${editPrefix}.${i + 1}.text`}>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function Faq({ items, defaultOpen = false }: { items: FaqItem[]; defaultOpen?: boolean }) {
  return (
    <div className="faq-list">
      {items.map((f, i) => (
        <div key={f.q} data-reveal="up" style={{ ['--i' as string]: i % 3 }}>
        <details className="faq-item" name="lizart-faq" open={defaultOpen && i === 0}>
          <summary className="faq-item__summary">
            <span className="faq-item__number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="faq-item__question">{f.q}</span>
            <span className="faq-item__icon" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none"><path d="M4 10h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path className="faq-item__plus" d="M10 4v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
            </span>
          </summary>
          <div className="faq-item__answer"><p>{f.a}</p></div>
        </details>
        </div>
      ))}
    </div>
  );
}

/** Sayfa sonu çağrısı. */
export function Closing({ title, button, href = '/teklif-al', text, edit, lang = 'tr' }: { title: string; button?: string; href?: string; text?: string; edit?: boolean; lang?: Lang }) {
  button ??= pick(lang, commonMsg).closingButton;
  return (
    <section className="manifesto-section on-dark text-bg" aria-labelledby="kapanis">
      {/* Düğme, başlığın tam ortasına hizalanır; çizgi ve açıklama başlığın altında ayrı satırdadır. Mobilde düğme en sonda. */}
      <div className="wrap grid items-center gap-x-12 py-20 md:grid-cols-[minmax(0,1fr)_auto] md:py-28">
        <div data-reveal="left">
          <h2 id="kapanis" className="text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.08] tracking-[-0.03em]" data-edit={edit ? 'h:closingTitle' : undefined}>
            {title.split(' ').filter(Boolean).map((w, i, all) => <span key={i}><span className="closing-word"><span style={{ ['--w' as string]: i }}>{w}</span></span>{i < all.length - 1 ? ' ' : null}</span>)}
          </h2>
        </div>
        <div data-reveal="right" className="max-md:order-3 max-md:mt-10"><Link href={href} className="closing-cta btn btn-red"><span data-edit={edit ? 'h:closingButton' : undefined}>{button}</span> <Arrow /></Link></div>
        <div data-reveal="left" className="max-md:order-2 md:col-start-1">
          <span className="closing-line" aria-hidden="true" />
          {text && <p className="mt-5 max-w-[34em] text-bg/75">{text}</p>}
        </div>
      </div>
    </section>
  );
}

export function Marquee({ items, lang = 'tr' }: { items: string[]; lang?: Lang }) {
  const row = (hidden: boolean) => (
    <ul className="marquee__track" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={i} className="flex items-center whitespace-nowrap text-[clamp(1.25rem,2.4vw,1.875rem)] font-semibold tracking-[-0.02em] text-ink-2">
          {t}<span className="mx-7 h-1.5 w-1.5 rounded-full bg-red" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee border-y border-line bg-paper py-5" aria-label={pick(lang, commonMsg).marquee}>
      <div className="marquee__row">{row(false)}{row(true)}</div>
    </div>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/** Boş durum: içerik yoksa ne yapılacağını söyler. */
export function Empty({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="card grid place-items-center gap-3 px-6 py-16 text-center">
      <p className="text-xl font-bold">{title}</p>
      {text && <p className="max-w-[30em] text-ink-2">{text}</p>}
      {action}
    </div>
  );
}
