import { requireAdmin } from '@/lib/auth';
import { listServices } from '@/lib/data';
import { ContentList } from '@/components/admin/ContentList';
import { deleteServiceAction } from '../../actions';

export const metadata = { title: 'Hizmetler' };

export default async function ServicesAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  await requireAdmin();
  const { ok, hata } = await searchParams;
  return <ContentList onDelete={deleteServiceAction} title="Hizmetler" base="/yonetim/hizmetler" newLabel="Yeni hizmet" ok={ok} hata={hata}
    items={listServices(true).map((s) => ({ id: s.id, title: s.title, meta: `/hizmetler/${s.slug} · sıra ${s.sort}`, badge: s.published ? { tone: 'green', label: 'Yayında' } : { tone: 'stone', label: 'Gizli' }, href: s.published ? `/hizmetler/${s.slug}` : undefined }))} />;
}
