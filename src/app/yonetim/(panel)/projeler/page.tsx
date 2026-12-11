import { requireAdmin } from '@/lib/auth';
import { listProjects } from '@/lib/data';
import { ContentList } from '@/components/admin/ContentList';
import { deleteProjectAction } from '../../actions';
import { categoryLabel } from '@/components/ui/blocks';

export const metadata = { title: 'Projeler' };

export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  await requireAdmin();
  const { ok, hata } = await searchParams;
  return <>
    <ContentList onDelete={deleteProjectAction} title="Projeler" base="/yonetim/projeler" newLabel="Yeni proje" ok={ok} hata={hata}
    items={listProjects({ all: true }).map((p) => ({ id: p.id, title: p.title, meta: `${categoryLabel(p.category)}${p.isConcept ? ' · konsept' : ''}${p.isSolution ? ' · hizmet alanı' : ''}`, badge: p.published ? { tone: 'green', label: 'Yayında' } : { tone: 'stone', label: 'Gizli' }, href: p.published ? `/projeler/${p.slug}` : undefined }))} />
    <p className="mt-4 max-w-3xl text-sm text-muted">Ana sayfadaki “Seçili çalışmalar” bölümünde yayındaki projelerden sıra numarası en küçük ilk 2 proje gösterilir. Orada başka projelerin görünmesini istiyorsanız projelerin sıra numaralarını değiştirin.</p>
  </>;
}
