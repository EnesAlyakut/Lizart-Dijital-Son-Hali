'use client';
import { useRouter } from 'next/navigation';
import { localePath, type Lang } from '@/lib/i18n';
import { useBarePath, useLang } from './useLang';

const LABEL: Record<Lang, { short: string; name: string; aria: string }> = {
  tr: { short: 'TR', name: 'Türkçe', aria: 'Türkçeye geç' },
  en: { short: 'EN', name: 'English', aria: 'Switch to English' },
};

// TR | EN anahtarı. Tıklanınca perde iner (html.lang-out), yeni dildeki sayfa gelince HtmlLang perdeyi kaldırır.
// Bağlantılar gerçek <a> olduğu için JS yokken ve yeni sekmede açarken de çalışır.
export function LangSwitch() {
  const lang = useLang();
  const path = useBarePath();
  const router = useRouter();

  const go = (e: React.MouseEvent<HTMLAnchorElement>, to: Lang) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const h = document.documentElement;
    // Geçiş sürerken ya da zaten bu dildeyken yeni tıklama yok sayılır (perde yarıda kalmasın).
    if (to === lang || h.classList.contains('lang-out') || h.classList.contains('lang-in')) return;
    const href = localePath(to, path) + window.location.search;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { router.push(href); return; }
    const name = document.querySelector('.lang-veil__name');
    if (name) name.textContent = LABEL[to].name;
    h.classList.remove('lang-in');
    h.classList.add('lang-out');
    router.prefetch(href);
    setTimeout(() => router.push(href), 600);
    // Gezinme takılırsa perde açık kalmasın.
    setTimeout(() => h.classList.remove('lang-out'), 4000);
  };

  return (
    <div className="lang-switch" data-active={lang} role="group" aria-label={lang === 'en' ? 'Language' : 'Dil'}>
      {(['tr', 'en'] as const).map((l) => (
        <a key={l} href={localePath(l, path)} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined}
          aria-label={l === lang ? LABEL[l].name : LABEL[l].aria} onClick={(e) => go(e, l)}>{LABEL[l].short}</a>
      ))}
    </div>
  );
}
