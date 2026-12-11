import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { RevealObserver } from '@/components/site/RevealObserver';
import { IntroSplash } from '@/components/site/IntroSplash';
import { HtmlLang } from '@/components/i18n/HtmlLang';
import { CursorFollower } from '@/components/site/CursorFollower';
import { Assistant } from '@/components/site/Assistant';
import { getSettings, listPackages, isPurchasable } from '@/lib/data';
import { textOf } from '@/lib/texts';
import { notFound } from 'next/navigation';
import { isLang, localizeSettings, pick } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';
import { TextOverrides } from '@/components/i18n/TextOverrides';
import { textOverrides } from '@/lib/ui-texts';
import '@/app/motion-chrome.css';

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = (await params).lang;
  if (!isLang(lang)) notFound();
  const s = localizeSettings(getSettings(), lang);
  const t = (k: Parameters<typeof textOf>[1]) => textOf(s.texts, k, lang);
  const labels = {
    nav: ([['/hizmetler', 'nav.hizmetler'], ['/projeler', 'nav.projeler'], ['/referanslar', 'nav.referanslar'], ['/hakkimizda', 'nav.hakkimizda'], ['/blog', 'nav.blog'], ['/iletisim', 'nav.iletisim']] as const).map(([href, k]) => ({ href, label: t(k), k })),
    packages: t('nav.paketler'), cta: t('header.cta'), ctaMobile: t('header.ctaMobile'),
  };
  const texts = textOverrides();
  // Satın alınabilir paket yoksa site yalnızca teklif modunda çalışır; sepet bağlantısı gizlenir.
  const shop = listPackages().some(isPurchasable);
  return (
    // Veritabanındaki sabit yazılar istemci bileşenlerine de aktarılır.
    <TextOverrides map={texts.map} version={texts.version}>
      <a href="#icerik" className="fixed left-4 top-[-80px] z-[100] rounded-full bg-ink px-5 py-3 text-bg focus:top-4">{pick(lang, commonMsg).skip}</a>
      <IntroSplash />
      <Header labels={labels} shop={shop} />
      {/* overflow-x: clip, yandan kayarak gelen öğelerin sayfayı genişletmesini önler; sticky'yi bozmaz */}
      <main id="icerik" className="overflow-x-clip">{children}</main>
      <Footer />
      <Assistant whatsapp={s.contact.whatsapp.replace(/\D/g, '')} hours={s.contact.hours} contact={{ phone: s.contact.phone, email: s.contact.email, address: s.contact.address }} />
      <RevealObserver />
      <HtmlLang />
      <CursorFollower />
    </TextOverrides>
  );
}
