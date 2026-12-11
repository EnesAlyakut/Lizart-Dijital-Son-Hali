'use client';
// Sepet tarayıcıda tutulur; fiyatlar ödeme adımında sunucuda veritabanından yeniden hesaplanır.
export type CartLine = { slug: string; extras: string[]; qty: number };
const KEY = 'lz-cart';
const EVT = 'lz-cart-change';

export function readCart(): CartLine[] {
  if (typeof window === 'undefined') return [];
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((l) => typeof l?.slug === 'string').map((l) => ({ slug: l.slug, extras: Array.isArray(l.extras) ? l.extras : [], qty: Math.min(10, Math.max(1, Number(l.qty) || 1)) })) : [];
  } catch { return []; }
}
export function writeCart(lines: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(EVT));
}
export function addToCart(line: CartLine) {
  const lines = readCart();
  const same = lines.find((l) => l.slug === line.slug && l.extras.join() === line.extras.join());
  if (same) same.qty = Math.min(10, same.qty + line.qty); else lines.push(line);
  writeCart(lines);
}
export const clearCart = () => writeCart([]);
export function onCartChange(fn: () => void) {
  window.addEventListener(EVT, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVT, fn); window.removeEventListener('storage', fn); };
}
