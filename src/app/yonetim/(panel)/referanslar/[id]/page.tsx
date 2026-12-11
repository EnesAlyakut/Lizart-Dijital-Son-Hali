import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { getRefById, type RefItem } from '@/lib/refs';
import { listImages } from '@/lib/media';
import { REF_GROUPS } from '@/lib/references';
import { AdminTitle, Flash, Panel, Text, Select, Check, SaveBar } from '@/components/admin/ui';
import { ShotField } from '../ShotField';
import { saveRefAction } from '../actions';

export const metadata = { title: 'Referans' };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> };
const EMPTY: Omit<RefItem, 'id'> = { slug: '', name: '', url: 'https://', sector: '', sectorEn: '', group: 'kurumsal', shots: { pc: ['', ''], mobil: ['', ''] }, sort: 100, published: false };

export default async function RefEdit({ params, searchParams }: P) {
  await requireAdmin();
  const { id } = await params;
  const r = id === 'yeni' ? EMPTY : getRefById(Number(id));
  if (!r) notFound();
  const { ok, hata } = await searchParams;
  const images = listImages();
  const rid = 'id' in r ? (r as RefItem).id : '';
  return (
    <>
      <AdminTitle title={r.name || 'Yeni referans'} back={{ href: '/yonetim/referanslar', label: 'Referanslar' }} />
      <Flash ok={ok} hata={hata} />
      <form action={saveRefAction} className="grid gap-6">
        <input type="hidden" name="id" value={rid} />
        <Panel title="Referans">
          <div className="grid gap-5 md:grid-cols-2">
            <Text name="name" label="Firma adı" defaultValue={r.name} required />
            <Text name="url" label="Site adresi" type="url" defaultValue={r.url} required hint="https:// ile başlamalı." />
            <Text name="sector" label="Sektör (Türkçe)" defaultValue={r.sector} required />
            <Text name="sectorEn" label="Sektör (İngilizce)" defaultValue={r.sectorEn} hint="Boşsa İngilizce sitede Türkçesi görünür." />
            <Select name="group" label="Grup" options={REF_GROUPS.map((g) => ({ id: g.id, label: g.label }))} defaultValue={r.group} />
            <Text name="slug" label="Kısa ad" defaultValue={r.slug} hint="Boş bırakılırsa firma adından üretilir. Benzersiz olmalı." />
            <Text name="sort" label="Sıra" type="number" defaultValue={r.sort} hint="Küçük sayı önce gösterilir." />
            <Check name="published" label="Yayında" defaultChecked={r.published} />
          </div>
        </Panel>
        <Panel title="Ekran görüntüleri">
          <p className="text-sm text-stone-600">Her referansta bir masaüstü ve bir mobil görüntü kullanılır. Masaüstü görüntüsü 1440 px genişlikte ve uzun olabilir: kartta üst bölümü görünür, üzerine gelince sayfa aşağı kayar. Mobil görüntü telefonun ilk ekranıdır.</p>
          <div className="grid gap-6 md:grid-cols-2">
            <ShotField name="pc1" label="Masaüstü" defaultValue={r.shots.pc[0] ?? ''} images={images} />
            <ShotField name="mobil1" label="Mobil" defaultValue={r.shots.mobil[0] ?? ''} images={images} phone />
          </div>
        </Panel>
        <SaveBar><button className="btn btn-red" type="submit">Kaydet</button></SaveBar>
      </form>
    </>
  );
}
