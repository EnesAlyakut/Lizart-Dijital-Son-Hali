'use server';
import { resolveCart } from '@/lib/checkout';
import { getLang } from '@/lib/i18n-server';

/** Sepetteki satırları sunucuda doğrulayıp güncel fiyatlarla döndürür. */
export async function quoteCart(lines: unknown) {
  return resolveCart(lines, await getLang());
}
