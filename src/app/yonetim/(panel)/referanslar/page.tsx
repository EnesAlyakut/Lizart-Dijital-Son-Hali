import { requireAdmin } from '@/lib/auth';
import { listRefs } from '@/lib/refs';
import { REF_GROUPS } from '@/lib/references';
import { ContentList } from '@/components/admin/ContentList';
import { deleteRefAction } from './actions';

export const metadata = { title: 'Referanslar' };

export default async function RefsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  await requireAdmin();
  const { ok, hata } = await searchParams;
  return <ContentList onDelete={deleteRefAction} title="Referanslar" base="/yonetim/referanslar" newLabel="Yeni referans" ok={ok} hata={hata}
    items={listRefs(true).map((r) => ({
      id: r.id, title: r.name,
      meta: `${r.sector} · ${REF_GROUPS.find((g) => g.id === r.group)?.label ?? r.group} · sıra ${r.sort}`,
      badge: r.published ? { tone: 'green', label: 'Yayında' } : { tone: 'stone', label: 'Gizli' },
      href: r.published ? `/referanslar?kategori=${r.group}` : undefined,
    }))} />;
}
