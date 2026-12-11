import { requireAdmin } from '@/lib/auth';
import { getSettings, listLegal, getLegalEn } from '@/lib/data';
import { listImages } from '@/lib/media';
import { formatDate } from '@/lib/format';
import { saveLegalAction, saveAboutAction } from '../../actions';
import { AdminTitle, Flash, Panel, Text, Area, ImageField } from '@/components/admin/ui';
import { joinPairs } from '@/components/admin/EnFields';
import { LangTabs, EnField } from '@/components/admin/LangTabs';
import { progressOf, EN_FIELDS } from '@/lib/translation';
import { isLegalDraft } from '@/lib/legal';

export const metadata = { title: 'Sayfalar' };

const LEGAL_HINT = 'Ara başlık için satıra “## ” ile başlayın. Metni bir hukuk danışmanıyla gözden geçirin.';

export default async function PagesAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string; dil?: string }> }) {
  await requireAdmin();
  const { ok, hata, dil } = await searchParams;
  const initial = dil === 'en' ? 'en' : 'tr';
  const st = getSettings();
  const a = st.about;
  const ae = st.en?.about;
  const values = (v?: typeof a.values) => joinPairs(v, (x) => [x.title, x.text]);
  return (
    <>
      <AdminTitle title="Sayfalar" />
      <Flash ok={ok} hata={hata} />
      <form action={saveAboutAction} className="mb-10">
        <Panel title="Hakkımızda">
          <LangTabs initial={initial} progress={progressOf(a, ae, EN_FIELDS.about)} className="grid gap-5"
            note="Sitenin /en sürümünde görünür. Boş bıraktığınız alanlarda Türkçe metin gösterilir. Görsel iki dilde ortaktır."
            tr={<>
              <Text name="title" label="Başlık" defaultValue={a.title} required />
              <Area name="lead" label="Giriş" defaultValue={a.lead} rows={3} />
              <Area name="body" label="Metin" defaultValue={a.body} rows={8} hint="Paragrafları boş satırla ayırın." />
              <ImageField name="image" label="Görsel" defaultValue={a.image} images={listImages()} />
              <Area name="values" label="Çalışma ilkeleri" defaultValue={values(a.values)} rows={5} hint="Her satır: Başlık | Açıklama" />
            </>}
            en={<>
              <EnField name="en_title" label="Başlık" tr={a.title} defaultValue={ae?.title} />
              <EnField name="en_lead" label="Giriş" tr={a.lead} defaultValue={ae?.lead} rows={3} />
              <EnField name="en_body" label="Metin" tr={a.body} defaultValue={ae?.body} rows={8} hint="Paragrafları boş satırla ayırın." />
              <EnField name="en_values" label="Çalışma ilkeleri" tr={values(a.values)} defaultValue={values(ae?.values)} rows={5} hint="Her satır: Başlık | Açıklama" />
            </>} />
          <div><button className="btn btn-red" type="submit">Hakkımızda’yı kaydet</button></div>
        </Panel>
      </form>
      <h2 className="mb-2 text-2xl">Yasal sayfalar</h2>
      <p className="mb-4 max-w-3xl text-sm text-muted">Yayından önce bu 4 metin (KVKK aydınlatma, gizlilik, çerez, hizmet koşulları) Türkçe ve İngilizce olarak gerçek şirket bilgileriyle (unvan, adres, e-posta) tamamlanmalı ve bir hukuk danışmanına gösterilmelidir. Taslak cümlesi ya da [köşeli parantezli] yer tutucular kaldığı sürece sayfa sitede “hazırlanıyor” notuyla görünür ve arama motorlarına kapalı kalır.</p>
      <div className="grid gap-4">
        {listLegal().map((l) => { const le = getLegalEn(l.slug); return (
          <details key={l.slug} className="card p-5">
            <summary className="cursor-pointer font-bold">{l.title} <span className="font-normal text-muted">· son güncelleme {formatDate(l.updatedAt)}</span>{isLegalDraft(l.body) && <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">TR: Taslak – sitede gizli</span>}{isLegalDraft(le?.body ?? '') && <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">EN: Taslak – sitede gizli</span>}</summary>
            <form action={saveLegalAction} className="mt-5 grid gap-4">
              <input type="hidden" name="slug" value={l.slug} />
              <LangTabs initial={initial} progress={progressOf(l, le ?? undefined, EN_FIELDS.legal)} className="grid gap-4"
                tr={<>
                  <Text name="title" label="Başlık" defaultValue={l.title} required />
                  <Area name="body" label="Metin" defaultValue={l.body} rows={14} hint={LEGAL_HINT} />
                </>}
                en={<>
                  <EnField name="en_title" label="Başlık" tr={l.title} defaultValue={le?.title} />
                  <EnField name="en_body" label="Metin" tr={l.body} defaultValue={le?.body} rows={14} hint={LEGAL_HINT} />
                </>} />
              <div className="flex gap-3"><button className="btn btn-red btn-sm" type="submit">Kaydet</button><a className="btn btn-line btn-sm" href={`/yasal/${l.slug}`} target="_blank">Sitede gör ↗</a><a className="btn btn-line btn-sm" href={`/en/yasal/${l.slug}`} target="_blank">English ↗</a></div>
            </form>
          </details>
        ); })}
      </div>
    </>
  );
}
