import Link from '@/components/i18n/Link';
import { getLang } from '@/lib/i18n-server';
import { pick } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';
import type { Metadata } from 'next';

// 404 sayfası ana sayfa başlığını devralmasın; noindex'i Next.js 404 durumunda kendisi ekler.
export async function generateMetadata(): Promise<Metadata> {
  return { title: pick(await getLang(), commonMsg).nfMeta };
}

export default async function NotFound() {
  const m = pick(await getLang(), commonMsg);
  return (
    <section className="grid min-h-[70vh] place-items-center py-24">
      <div className="wrap-narrow text-center">
        <p className="eyebrow-dot justify-center">404</p>
        <h1 className="h2 mt-5">{m.nfTitle}</h1>
        <p className="mx-auto mt-5 max-w-[30em] text-ink-2">{m.nfText}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-dark">{m.home}</Link>
          <Link href="/hizmetler" className="btn btn-line">{m.services}</Link>
          <Link href="/iletisim" className="btn btn-line">{m.contact}</Link>
        </div>
      </div>
    </section>
  );
}
