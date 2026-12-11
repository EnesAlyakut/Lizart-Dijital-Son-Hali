import { requireAdmin } from '@/lib/auth';
import { listPackages, isPurchasable } from '@/lib/data';
import { formatPrice } from '@/lib/format';
import { ContentList } from '@/components/admin/ContentList';
import { deletePackageAction } from '../../actions';

export const metadata = { title: 'Paketler' };

export default async function PackagesAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  await requireAdmin();
  const { ok, hata } = await searchParams;
  return <ContentList onDelete={deletePackageAction} title="Paketler" base="/yonetim/paketler" newLabel="Yeni paket" ok={ok} hata={hata}
    items={listPackages(true).map((p) => ({ id: p.id, title: p.name, meta: `${p.priceCents ? formatPrice(p.priceCents) : 'Fiyat yok'} · ${p.published ? 'yayında' : 'gizli'}`, badge: isPurchasable(p) ? { tone: 'green', label: 'Satın alınabilir' } : { tone: 'stone', label: 'Teklif ile' }, href: p.published ? '/paketler' : undefined }))} />;
}
