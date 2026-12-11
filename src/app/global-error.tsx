'use client';
import { usePathname } from 'next/navigation';

const M = {
  tr: { title: 'Beklenmeyen bir hata oluştu.', text: 'Lütfen sayfayı yeniden yükleyin.', retry: 'Tekrar dene' },
  en: { title: 'An unexpected error occurred.', text: 'Please reload the page.', retry: 'Try again' },
};

// Kök düzen dahil her şeyin dışında kalan son hata ekranı; dil, adres çubuğundaki /en önekinden anlaşılır.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = /^\/en(\/|$)/.test(usePathname() || '') ? 'en' : 'tr';
  const m = M[lang];
  return (
    <html lang={lang}>
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#F7F6F2', color: '#181818', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0 }}>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <h1>{m.title}</h1>
          <p>{m.text}</p>
          <button type="button" onClick={reset} style={{ marginTop: 16, padding: '12px 22px', borderRadius: 999, border: 0, background: '#181818', color: '#F7F6F2', fontWeight: 700, cursor: 'pointer' }}>{m.retry}</button>
        </div>
      </body>
    </html>
  );
}
