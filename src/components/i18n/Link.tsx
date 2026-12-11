'use client';
import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLang } from './useLang';
import { localePath } from '@/lib/i18n';

// next/link yerine kullanılır: site içi yolları geçerli dile göre öneklendirir (/hizmetler -> /en/hizmetler).
// Sayfalar dinamik ve loading.tsx yok (404 durum kodunun korunması için); bu yüzden görünen bağlantılar tam önceden yüklenir, geçişler anında olur.
export default function Link({ href, prefetch = true, ...rest }: ComponentProps<typeof NextLink>) {
  const lang = useLang();
  return <NextLink href={typeof href === 'string' ? localePath(lang, href) : href} prefetch={prefetch} {...rest} />;
}
