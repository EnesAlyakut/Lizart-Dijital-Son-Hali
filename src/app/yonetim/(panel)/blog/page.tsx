import { requireAdmin } from '@/lib/auth';
import { listPosts, hasEnglish } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { ContentList } from '@/components/admin/ContentList';
import { deletePostAction } from '../../actions';

export const metadata = { title: 'Blog' };

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  await requireAdmin();
  const { ok, hata } = await searchParams;
  return <ContentList onDelete={deletePostAction} title="Blog" base="/yonetim/blog" newLabel="Yeni yazı" ok={ok} hata={hata}
    items={listPosts({ all: true }).map((p) => ({ id: p.id, title: p.title, meta: `${p.category} · ${hasEnglish(p) ? 'Türkçe + İngilizce' : 'Yalnızca Türkçe'} · güncelleme ${formatDate(p.updatedAt)}`, badge: p.status === 'published' ? { tone: 'green', label: 'Yayında' } : { tone: 'red', label: 'Taslak' }, href: p.status === 'published' ? `/blog/${p.slug}` : undefined }))} />;
}
