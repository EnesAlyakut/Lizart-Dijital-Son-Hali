'use client';
import { useEffect } from 'react';
import { useLang } from './useLang';

// Kök düzen dilden bağımsız olduğu için sayfa içi dil geçişinde <html lang> sunucudan yenilenmez; burada eşitlenir.
// Dil anahtarının indirdiği perde (lang-out) varsa yeni dil yüklenince kaldırılır (lang-in ile yukarı kalkar).
export function HtmlLang() {
  const lang = useLang();
  useEffect(() => {
    const h = document.documentElement;
    h.lang = lang;
    // Efekt iki kez çalışsa da (geliştirme modu) perde mutlaka kaldırılır.
    if (!h.classList.contains('lang-out') && !h.classList.contains('lang-in')) return;
    h.classList.replace('lang-out', 'lang-in');
    const t = setTimeout(() => h.classList.remove('lang-in'), 950);
    return () => clearTimeout(t);
  }, [lang]);
  return null;
}
