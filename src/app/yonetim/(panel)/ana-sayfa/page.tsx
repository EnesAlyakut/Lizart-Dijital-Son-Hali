import { createHash } from 'node:crypto';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { listImages } from '@/lib/media';
import { TEXT_GROUPS, TEXT_DEFAULTS, HOME_SECTIONS, sectionOrder, type HomeSection, type TextKey } from '@/lib/texts';
import { saveHomeAction } from '../../actions';
import { AdminTitle, Flash, Text, Area, ImageField, SaveBar } from '@/components/admin/ui';
import { SectionOrder } from '@/components/admin/SectionOrder';
import { LivePreview } from '@/components/admin/LivePreview';
import { joinLines, joinPairs } from '@/components/admin/EnFields';
import { LangTabs, EnField } from '@/components/admin/LangTabs';
import { progressOf } from '@/lib/translation';
import { TEXT_DEFAULTS_EN } from '@/lib/seed-en/texts';

// İngilizce ana sayfa yazıları (görseller iki dilde ortak).
const EN_HOME = [
  ['heroTitle', 'İlk ekran başlığı'], ['heroLead', 'İlk ekran açıklaması'], ['servicesTitle', 'Hizmetler başlığı'], ['servicesLead', 'Hizmetler açıklaması'],
  ['projectsTitle', 'Projeler başlığı'], ['processTitle', 'Süreç başlığı'], ['packagesTitle', 'Paketler başlığı'], ['blogTitle', 'Blog başlığı'],
  ['faqTitle', 'SSS başlığı'], ['closingTitle', 'Kapanış başlığı'], ['closingButton', 'Kapanış düğmesi'],
] as const;
const FAQ_HINT = 'Her satır: Soru | Cevap. Belirlenmemiş süreleri ya da koşulları kesin vaat gibi yazmayın.';

export const metadata = { title: 'Site düzenleyici' };

function Group({ title, hint, open, children }: { title: string; hint?: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="adm-group" open={open}>
      <summary><span><strong>{title}</strong>{hint && <small>{hint}</small>}</span><span className="adm-chevron" aria-hidden="true" /></summary>
      <div className="grid gap-4 px-5 pb-5">{children}</div>
    </details>
  );
}

export default async function SiteEditor({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string; dil?: string }> }) {
  await requireAdmin();
  const { ok, hata, dil } = await searchParams;
  const s = getSettings();
  const h = s.home;
  const e = s.en ?? {};
  const images = listImages();
  const order = sectionOrder(s.homeSections as HomeSection[]).map((x) => ({ ...x, label: HOME_SECTIONS.find((y) => y.id === x.id)!.label }));
  const faq = (v?: typeof s.faq) => joinPairs(v, (f) => [f.q, f.a]);

  // Çeviri ilerlemesi: kısa yazılarda boş Türkçe varsayılana, boş İngilizce İngilizce varsayılana düşer.
  const keys = Object.keys(TEXT_DEFAULTS) as TextKey[];
  const trAll = { ...h, faq: s.faq, ...s.seo, ...Object.fromEntries(keys.map((k) => [`t:${k}`, s.texts[k] || TEXT_DEFAULTS[k]])) };
  const enAll = { ...e.home, faq: e.faq, ...e.seo, ...Object.fromEntries(keys.map((k) => [`t:${k}`, e.texts?.[k] || TEXT_DEFAULTS_EN[k] || ''])) };
  const progress = progressOf(trAll, enAll, [...EN_HOME.map(([k]) => k), 'marquee', 'faq', 'seoTitle', 'seoDescription', ...keys.map((k) => `t:${k}`)]);

  return (
    <>
      <AdminTitle title="Site düzenleyici" />
      <p className="adm-sub -mt-5 mb-6">Yazıları, düğmeleri, görselleri ve ana sayfa bölümlerinin sırasını buradan değiştirin. Boş bıraktığınız yazı varsayılan hâline döner. Kaydettiğinizde değişiklik sitede hemen görünür.</p>
      <Flash ok={ok} hata={hata} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <form action={saveHomeAction} className="grid min-w-0 gap-3">
          <LangTabs initial={dil === 'en' ? 'en' : 'tr'} progress={progress} className="grid gap-3"
            note="Sitenin /en sürümünde görünür. Boş bıraktığınız alanlarda Türkçe metin, kısa yazılarda İngilizce varsayılan gösterilir. Bölüm düzeni ve görseller iki dilde ortaktır."
            tr={<>
              <Group title="Bölüm düzeni" hint="Sırayı değiştirin, istemediğiniz bölümü gizleyin" open>
                <SectionOrder initial={order} />
              </Group>
              <Group title="İlk ekran" hint="Büyük başlık, açıklama ve 4 görsel">
                <Text name="heroTitle" label="Başlık" defaultValue={h.heroTitle} required />
                <Area name="heroLead" label="Açıklama" defaultValue={h.heroLead} rows={3} />
                <ImageField name="heroImageWeb" label="Web arayüzündeki görsel" defaultValue={h.heroImageWeb} images={images} />
                <ImageField name="heroImagePoster" label="Afiş görseli" defaultValue={h.heroImagePoster} images={images} />
                <ImageField name="heroImageVideo" label="Video karesi" defaultValue={h.heroImageVideo} images={images} />
                <ImageField name="heroImageApp" label="Mobil ekran görseli" defaultValue={h.heroImageApp} images={images} />
              </Group>
              <Group title="Bölüm başlıkları" hint="Ana sayfadaki büyük başlıklar">
                <Text name="servicesTitle" label="Hizmetler başlığı" defaultValue={h.servicesTitle} />
                <Area name="servicesLead" label="Hizmetler açıklaması" defaultValue={h.servicesLead} rows={2} />
                <Text name="projectsTitle" label="Projeler başlığı" defaultValue={h.projectsTitle} hint="“Seçili çalışmalar” bölümünde, Projeler’de yayındaki ve sıra numarası en küçük ilk 2 proje gösterilir; değiştirmek için oradaki sıra numaralarını düzenleyin." />
                <Text name="processTitle" label="Süreç başlığı" defaultValue={h.processTitle} />
                <Text name="packagesTitle" label="Paketler başlığı" defaultValue={h.packagesTitle} />
                <Text name="blogTitle" label="Blog başlığı" defaultValue={h.blogTitle} />
                <Text name="faqTitle" label="SSS başlığı" defaultValue={h.faqTitle} />
                <Text name="closingTitle" label="Kapanış başlığı" defaultValue={h.closingTitle} />
                <Text name="closingButton" label="Kapanış düğmesi" defaultValue={h.closingButton} />
                <Area name="marquee" label="Kayan şerit" defaultValue={h.marquee.join('\n')} rows={4} hint="Her satıra bir hizmet adı." />
              </Group>
              {TEXT_GROUPS.map((g) => (
                <Group key={g.id} title={g.title} hint={`${g.items.length} yazı`}>
                  {g.items.map(([key, label, def]) => (
                    def.length > 70
                      ? <Area key={key} name={`t:${key}`} label={label} defaultValue={s.texts[key] ?? ''} rows={2} hint={`Varsayılan: ${def}`} />
                      : <Text key={key} name={`t:${key}`} label={label} defaultValue={s.texts[key] ?? ''} hint={`Varsayılan: ${def}`} />
                  ))}
                </Group>
              ))}
              <Group title="Sık sorulan sorular" hint={`${s.faq.length} soru`}>
                <Area name="faq" label="Sorular" defaultValue={faq(s.faq)} rows={10} hint={FAQ_HINT} />
              </Group>
            </>}
            en={<>
              <Group title="Ana sayfa" hint="İlk ekran ve bölüm başlıkları" open>
                {EN_HOME.map(([k, label]) => (
                  <EnField key={k} name={`en_${k}`} label={label} tr={h[k]} defaultValue={e.home?.[k]} rows={k === 'heroLead' || k === 'servicesLead' ? 2 : undefined} />
                ))}
                <EnField name="en_marquee" label="Kayan şerit" tr={joinLines(h.marquee)} defaultValue={joinLines(e.home?.marquee)} rows={4} hint="Her satıra bir hizmet adı." />
              </Group>
              {TEXT_GROUPS.map((g) => (
                <Group key={g.id} title={g.title} hint={`${g.items.length} yazı · boş bırakılan yazı İngilizce varsayılanına döner`}>
                  {g.items.map(([key, label, def]) => (
                    <EnField key={key} name={`en_t:${key}`} label={label} tr={s.texts[key] || def} defaultValue={e.texts?.[key] ?? ''}
                      rows={def.length > 70 ? 2 : undefined} hint={TEXT_DEFAULTS_EN[key] ? `Varsayılan: ${TEXT_DEFAULTS_EN[key]}` : undefined} />
                  ))}
                </Group>
              ))}
              <Group title="Sık sorulan sorular" hint={`${e.faq?.length ?? 0} soru · boşsa Türkçe sorular gösterilir`}>
                <EnField name="en_faq" label="Sorular" tr={faq(s.faq)} defaultValue={faq(e.faq)} rows={10} hint={FAQ_HINT} />
              </Group>
              <Group title="Varsayılan SEO" hint="Site başlığı ve açıklaması">
                <EnField name="en_seoTitle" label="Site başlığı" tr={s.seo.seoTitle} defaultValue={e.seo?.seoTitle} hint="En fazla 60–70 karakter." />
                <EnField name="en_seoDescription" label="Site açıklaması" tr={s.seo.seoDescription} defaultValue={e.seo?.seoDescription} rows={3} hint="En fazla 155–170 karakter." />
              </Group>
            </>} />
          <SaveBar><button className="btn btn-red" type="submit">Değişiklikleri yayınla</button></SaveBar>
        </form>
        <div className="2xl:sticky 2xl:top-6"><LivePreview images={images} version={createHash('sha1').update(JSON.stringify(s)).digest('hex')} /></div>
      </div>
    </>
  );
}
