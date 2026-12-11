'use client';
import { useParams, usePathname } from 'next/navigation';
import { DEFAULT_LANG, isLang, mapPath, type Lang } from '@/lib/i18n';

// İstemci bileşenlerinde geçerli dil: [lang] rota parametresinden okunur.
export function useLang(): Lang {
  const p = useParams<{ lang?: string }>();
  return isLang(p?.lang) ? p.lang : DEFAULT_LANG;
}

// Dil öneki olmadan, Türkçe rota adlarıyla geçerli yol (/en/services ve içeride yeniden yazılmış /tr/hizmetler -> /hizmetler).
export function useBarePath(): string {
  const path = usePathname() || '/';
  return mapPath(path.replace(/^\/(tr|en)(?=\/|$)/, '') || '/', 'tr');
}
