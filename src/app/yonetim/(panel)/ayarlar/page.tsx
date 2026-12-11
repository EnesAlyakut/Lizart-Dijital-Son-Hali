import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { listImages } from '@/lib/media';
import { saveSettingsAction } from '../../actions';
import { AdminTitle, Flash, Panel, Text, Area, ImageField, SaveBar } from '@/components/admin/ui';
import { LangTabs, EnField } from '@/components/admin/LangTabs';
import { progressOf } from '@/lib/translation';

export const metadata = { title: 'Ayarlar' };

export default async function SettingsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string; dil?: string }> }) {
  await requireAdmin();
  const { ok, hata, dil } = await searchParams;
  const s = getSettings();
  return (
    <>
      <AdminTitle title="Ayarlar" />
      <Flash ok={ok} hata={hata} />
      <form action={saveSettingsAction} className="grid gap-6">
        <LangTabs initial={dil === 'en' ? 'en' : 'tr'} progress={progressOf(s.contact, s.en?.contact, ['hours'])}
          note="Sitenin /en sürümünde görünür. İletişim bilgileri ve sosyal medya iki dilde ortaktır; İngilizce site başlığı ve açıklaması Site düzenleyici’dedir."
          tr={
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="İletişim bilgileri">
                <p className="text-sm text-ink-2">Boş bıraktığınız bilgiler sitede görünmez.</p>
                <Text name="email" label="E-posta" type="email" defaultValue={s.contact.email} />
                <Text name="phone" label="Telefon" defaultValue={s.contact.phone} />
                <Text name="whatsapp" label="WhatsApp numarası" defaultValue={s.contact.whatsapp} hint="Ülke koduyla, örneğin 905321234567. Lizart Asistan bu numaraya yönlendirir." />
                <Area name="address" label="Adres" defaultValue={s.contact.address} rows={2} />
                <Text name="hours" label="Çalışma saatleri" defaultValue={s.contact.hours} hint="Örneğin: Hafta içi 09.00–18.00" />
              </Panel>
              <div className="grid content-start gap-6">
                <Panel title="Sosyal medya">
                  {(['instagram', 'linkedin', 'youtube', 'behance'] as const).map((k) => <Text key={k} name={k} label={k[0].toUpperCase() + k.slice(1)} defaultValue={s.socials[k]} hint={k === 'instagram' ? 'Tam bağlantı, https:// ile' : undefined} />)}
                </Panel>
                <Panel title="Varsayılan SEO">
                  <Text name="seoTitle" label="Site başlığı" defaultValue={s.seo.seoTitle} />
                  <Area name="seoDescription" label="Site açıklaması" defaultValue={s.seo.seoDescription} rows={3} />
                  <ImageField name="ogImage" label="Varsayılan paylaşım görseli" defaultValue={s.seo.ogImage} images={['/og.png', ...listImages()]} />
                </Panel>
              </div>
            </div>
          }
          en={
            <Panel title="İletişim bilgileri">
              <EnField name="en_hours" label="Çalışma saatleri" tr={s.contact.hours} defaultValue={s.en?.contact?.hours ?? ''} hint="Örneğin: Weekdays 09:00–18:00. Boş bırakılırsa İngilizce sayfada Türkçesi görünür." />
            </Panel>
          } />
        <SaveBar><button className="btn btn-red" type="submit">Kaydet</button></SaveBar>
      </form>
    </>
  );
}
