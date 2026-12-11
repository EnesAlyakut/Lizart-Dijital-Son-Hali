import type { Metadata } from 'next';
import { ogFor } from '@/lib/site';
import { listServices, listPackages, getService, getPackage } from '@/lib/data';
import { formToken } from '@/lib/auth';
import { Crumbs } from '@/components/ui/blocks';
import { QuoteForm } from './QuoteForm';
import { getLang } from '@/lib/i18n-server';
import { localePath, localize, pick } from '@/lib/i18n';
import { formsMsg } from '@/lib/messages/forms';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const m = pick(lang, formsMsg);
  const path = '/teklif-al';
  return {
    title: m.quoteMetaTitle,
    description: m.quoteMetaDesc,
    alternates: { canonical: localePath(lang, path), languages: { tr: path, en: localePath('en', path), 'x-default': path } },
    openGraph: ogFor(lang, path),
  };
}

type P = { searchParams: Promise<{ hizmet?: string; paket?: string }> };

export default async function Quote({ searchParams }: P) {
  const { hizmet, paket } = await searchParams;
  const lang = await getLang();
  const m = pick(lang, formsMsg);
  const services = listServices();
  const pre = hizmet ? getService(hizmet)?.title : undefined;
  const prePkg = paket ? getPackage(paket)?.name ?? '' : '';
  return (
    <section className="pb-28 pt-8 md:pt-12">
      <div className="wrap">
        <Crumbs lang={lang} items={[{ href: '/', label: m.home }, { label: m.quoteCrumb }]} />
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.25fr_.75fr]">
          <div>
            <h1 className="display" data-reveal="up">{m.quoteTitle}</h1>
            <p className="lead mt-6" data-reveal="up" style={{ ['--i' as string]: 1 }}>{m.quoteLead}</p>
            <div className="mt-10" data-reveal="up" style={{ ['--i' as string]: 2 }}>
              <QuoteForm token={formToken()} services={services.map((s) => ({ value: s.title, label: localize(s, lang).title }))} packages={listPackages().map((p) => ({ value: p.name, label: localize(p, lang).name }))} preService={pre ? [pre] : []} prePackage={prePkg} />
            </div>
          </div>
          <aside className="grid content-start gap-6 self-start lg:sticky lg:top-28" data-reveal="right">
            <div className="on-dark rounded-[var(--radius-card)] bg-dark p-8 text-bg">
              <h2 className="text-2xl">{m.nextTitle}</h2>
              <ol className="mt-6 grid gap-5">
                {m.next.map(([t, d], i) => (
                  <li key={t} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-red text-sm font-extrabold">{i + 1}</span><span><strong className="block">{t}</strong><span className="text-bg/75">{d}</span></span></li>
                ))}
              </ol>
            </div>
            <div className="card p-8">
              <h2 className="text-xl">{m.prepTitle}</h2>
              <ul className="mt-4 grid gap-2 text-ink-2">
                {m.prep.map((t) => <li key={t} className="flex gap-2.5"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red" aria-hidden="true" />{t}</li>)}
              </ul>
              <p className="mt-5 text-sm text-muted">{m.budgetNote}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
