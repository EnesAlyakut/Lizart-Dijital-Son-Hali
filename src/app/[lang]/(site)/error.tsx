'use client';
import Link from '@/components/i18n/Link';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const m = pick(useLang(), commonMsg);
  return (
    <section className="grid min-h-[70vh] place-items-center py-24" role="alert">
      <div className="wrap-narrow text-center">
        <h1 className="h2">{m.errTitle}</h1>
        <p className="mx-auto mt-5 max-w-[30em] text-ink-2">{m.errText}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-dark">{m.retry}</button>
          <Link href="/" className="btn btn-line">{m.home}</Link>
        </div>
      </div>
    </section>
  );
}
