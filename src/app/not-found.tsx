import Link from 'next/link';
import type { Metadata } from 'next';
import { getLang } from '@/lib/i18n-server';
import { localePath, pick } from '@/lib/i18n';

const M = {
  tr: { meta: 'Sayfa bulunamadı', title: 'Sayfa bulunamadı.', text: 'Aradığınız adres değişmiş ya da kaldırılmış olabilir.', home: 'Ana sayfaya dönün' },
  en: { meta: 'Page not found', title: 'Page not found.', text: 'The address you are looking for may have changed or been removed.', home: 'Back to the home page' },
};

// 404 sayfası ana sayfa başlığını devralmasın; noindex'i Next.js 404 durumunda kendisi ekler.
export async function generateMetadata(): Promise<Metadata> {
  return { title: pick(await getLang(), M).meta };
}

// Site düzeni dışında kalan adresler için sade 404 (eşleşmeyen /en/... adresleri de buraya düşer).
export default async function NotFound() {
  const lang = await getLang();
  const m = pick(lang, M);
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <h1 className="h2">{m.title}</h1>
        <p className="mx-auto mt-4 max-w-[28em] text-ink-2">{m.text}</p>
        <Link href={localePath(lang, '/')} className="btn btn-dark mt-8">{m.home}</Link>
      </div>
    </main>
  );
}
