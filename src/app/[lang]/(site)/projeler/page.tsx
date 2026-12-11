import type { Metadata } from 'next';
import { ogFor } from '@/lib/site';
import { listProjects } from '@/lib/data';
import { PageHero, Closing } from '@/components/ui/blocks';
import { ProjectGrid } from '@/components/site/ProjectGrid';
import { getLang } from '@/lib/i18n-server';
import { localePath, localize, pick } from '@/lib/i18n';
import { projectsMsg } from '@/lib/messages/projects';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const m = pick(lang, projectsMsg);
  const path = '/projeler';
  return {
    title: m.title,
    description: m.metaDescription,
    alternates: { canonical: localePath(lang, path), languages: { tr: path, en: localePath('en', path), 'x-default': path } },
    openGraph: ogFor(lang, path),
  };
}

export default async function Projects() {
  const lang = await getLang();
  const m = pick(lang, projectsMsg);
  const projects = listProjects().map((p) => localize(p, lang));
  const onlyConcepts = projects.length > 0 && projects.every((p) => p.isConcept);
  return (
    <>
      <PageHero lang={lang} crumbs={[{ href: '/', label: m.home }, { label: m.title }]} title={m.title}
        lead={onlyConcepts ? m.leadConcepts : m.leadMixed} />
      <section className="pb-20 md:pb-28" aria-labelledby="proje-listesi"><div className="wrap"><h2 id="proje-listesi" className="sr-only">{m.sectionLabel}</h2><ProjectGrid projects={projects} /></div></section>
      <Closing lang={lang} title={m.closing} />
    </>
  );
}
