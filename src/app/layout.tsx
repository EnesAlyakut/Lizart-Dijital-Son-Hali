import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { getSettings } from '@/lib/data';
import { SITE_URL } from '@/lib/site';
import { getLang } from '@/lib/i18n-server';
import { OG_LOCALE, localizeSettings } from '@/lib/i18n';
import { INTRO_ONCE } from '@/components/site/IntroSplash';

// İçerik yönetim panelinden değiştiği için tüm sayfalar istek anında üretilir.
export const dynamic = 'force-dynamic';

const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' });


export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const s = localizeSettings(getSettings(), lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.seo.seoTitle, template: '%s | Lizart Dijital' },
    description: s.seo.seoDescription,
    openGraph: { type: 'website', locale: OG_LOCALE[lang], siteName: 'Lizart Dijital', images: s.seo.ogImage ? [s.seo.ogImage] : undefined },
    twitter: { card: 'summary_large_image' },
    // canonical burada verilmez: her sayfa kendi adresini yazar; 404 ve hata sayfaları ana sayfayı göstermesin.
  };
}

export const viewport: Viewport = { themeColor: '#F7F6F2' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={await getLang()} className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      {/* Açılış animasyonunun oturumda bir kez oynaması için; kök düzende olduğu için dil değişince yeniden çizilmez */}
      <head><script dangerouslySetInnerHTML={{ __html: INTRO_ONCE }} /></head>
      <body>
        {children}
        <div className="lang-veil" aria-hidden="true">
          <div className="lang-veil__panel lang-veil__panel--accent" />
          <div className="lang-veil__panel lang-veil__panel--main">
            {/* lazy: React gizli logoyu her sayfada önceden yüklemesin */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/marka/logo-koyu-zemin.png" alt="" width={827} height={468} className="lang-veil__logo" loading="lazy" fetchPriority="low" decoding="async" />
            <span className="lang-veil__name" />
            <span className="lang-veil__line" />
          </div>
        </div>
      </body>
    </html>
  );
}
