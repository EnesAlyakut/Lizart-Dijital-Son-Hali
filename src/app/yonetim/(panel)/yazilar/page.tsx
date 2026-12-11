import { requireAdmin } from '@/lib/auth';
import { listUiTexts } from '@/lib/ui-texts';
import { AdminTitle, Flash } from '@/components/admin/ui';
import { UiTextsEditor } from '@/components/admin/UiTextsEditor';

export const metadata = { title: 'Site yazıları' };

export default async function UiTexts({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string; grup?: string }> }) {
  await requireAdmin();
  const { ok, hata, grup } = await searchParams;
  return (
    <>
      <AdminTitle title="Site yazıları" />
      <p className="adm-sub -mt-5 mb-6">Sitedeki sabit yazıları (menü, düğme, başlık, form metinleri) iki dilde buradan düzenleyin; boş bıraktığınız alan varsayılan metne döner, değişken içeren cümleler (ör. sayı ya da ad geçenler) kodda kalır.</p>
      <Flash ok={ok} hata={hata} />
      <UiTextsEditor groups={listUiTexts()} openGroup={grup} />
    </>
  );
}
