import Link from '@/components/i18n/Link';
import { getSettings, listServices } from '@/lib/data';
import { Logo } from './Logo';
import { SocialIcons } from './SocialIcons';
import { textOf } from '@/lib/texts';
import { getLang } from '@/lib/i18n-server';
import { localize, localizeSettings, pick } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';

export async function Footer() {
  const lang = await getLang();
  const m = pick(lang, commonMsg);
  const s = localizeSettings(getSettings(), lang);
  const t = (k: Parameters<typeof textOf>[1]) => textOf(s.texts, k, lang);
  const edit = (k: string) => `t:${k}`; // önizlemede satır içi düzenleme anahtarı (iki dilde)
  const services = listServices().map((sv) => localize(sv, lang));
  const wa = s.contact.whatsapp.replace(/\D/g, '');

  return (
    <footer className="on-dark bg-dark text-bg">
      {/* Telefonda Hizmetler ve Kurumsal yan yana; marka ve iletişim tam satır. */}
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-12 md:py-16">
        <div className="col-span-2 md:col-span-1" data-reveal="up">
          <Link href="/" className="inline-flex" aria-label={m.homeAria}><Logo light className="h-14" /></Link>
          <p className="mt-5 max-w-[22em] text-bg/75" data-edit={edit('footer.about')}>{t('footer.about')}</p>
          <Link href="/teklif-al" className="foot-cta mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-bg underline decoration-red underline-offset-8"><span data-edit={edit('footer.cta')}>{t('footer.cta')}</span> <span aria-hidden="true">↗</span></Link>
        </div>
        <nav aria-label={m.services} data-reveal="up" style={{ ['--i' as string]: 1 }}>
          <p className="mb-3 font-bold">{m.services}</p>
          <ul className="grid gap-1">
            {services.map((sv) => <li key={sv.slug}><Link className="inline-flex min-h-9 items-center text-bg/75 hover:text-bg foot-link" href={`/hizmetler/${sv.slug}`}>{sv.title}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label={m.company} data-reveal="up" style={{ ['--i' as string]: 2 }}>
          <p className="mb-3 font-bold">{m.company}</p>
          <ul className="grid gap-1">
            {[['/referanslar', t('nav.referanslar')], ['/projeler', t('nav.projeler')], ['/hakkimizda', t('nav.hakkimizda')], ['/paketler', t('nav.paketler')], ['/blog', t('nav.blog')], ['/teklif-al', m.getQuote], ['/iletisim', t('nav.iletisim')]].map(([h, l]) => (
              <li key={h}><Link className="inline-flex min-h-9 items-center text-bg/75 hover:text-bg foot-link" href={h}>{l}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="col-span-2 md:col-span-1" data-reveal="up" style={{ ['--i' as string]: 3 }}>
          <p className="mb-3 font-bold">{m.contact}</p>
          <ul className="grid min-w-0 gap-1 text-bg/75">
            {s.contact.email && <li className="min-w-0"><a className="inline-flex min-h-9 max-w-full items-center break-all hover:text-bg foot-link" href={`mailto:${s.contact.email}`}>{s.contact.email}</a></li>}
            {s.contact.phone && <li><a className="inline-flex min-h-9 items-center hover:text-bg foot-link" href={`tel:${s.contact.phone.replace(/[^\d+]/g, '')}`}>{s.contact.phone}</a></li>}
            {s.contact.address && <li className="py-1.5">{s.contact.address}</li>}
            {s.contact.hours && <li className="py-1.5">{s.contact.hours}</li>}
            {!s.contact.email && !s.contact.phone && !wa && <li><Link className="inline-flex min-h-9 items-center hover:text-bg foot-link" href="/iletisim">{m.contactForm}</Link></li>}
          </ul>
          <div className="mt-5"><SocialIcons socials={s.socials} whatsapp={s.contact.whatsapp} tone="dark" lang={lang} /></div>
        </div>
      </div>
      {/* Telefonda alt boşluk: asistan düğmesi son satırı örtmesin. */}
      <div className="wrap flex flex-wrap items-center justify-between gap-4 border-t border-dark-line pb-24 pt-6 text-sm text-bg/65 sm:pb-6">
        <p>© {new Date().getFullYear()} <span data-edit={edit('footer.copyright')}>{t('footer.copyright')}</span></p>
        <nav aria-label={m.legal} className="flex flex-wrap gap-x-5 gap-y-0">
          <Link className="inline-flex min-h-11 items-center hover:text-bg foot-link" href="/yasal/gizlilik-politikasi">{m.privacy}</Link>
          <Link className="inline-flex min-h-11 items-center hover:text-bg foot-link" href="/yasal/cerez-politikasi">{m.cookies}</Link>
          <Link className="inline-flex min-h-11 items-center hover:text-bg foot-link" href="/yasal/hizmet-kosullari">{m.terms}</Link>
          <Link className="inline-flex min-h-11 items-center hover:text-bg foot-link" href="/yasal/kvkk-aydinlatma-metni">{m.kvkk}</Link>
        </nav>
      </div>
    </footer>
  );
}
