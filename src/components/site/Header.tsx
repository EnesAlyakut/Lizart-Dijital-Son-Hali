'use client';
import Link from '@/components/i18n/Link';
import { LangSwitch } from '@/components/i18n/LangSwitch';
import { useBarePath, useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';
import { useEffect, useRef, useState } from 'react';
import { readCart, onCartChange } from '@/lib/cart';
import { Logo } from './Logo';

export type HeaderLabels = { nav: { href: string; label: string; k?: string }[]; packages: string; cta: string; ctaMobile: string };

// shop: satın alınabilir paket var mı (sunucuda hesaplanır). Yoksa sepet bağlantısı yalnızca sepette ürün kaldıysa görünür.
export function Header({ labels, shop }: { labels: HeaderLabels; shop: boolean }) {
  const NAV = labels.nav;
  const path = useBarePath();
  const m = pick(useLang(), commonMsg);
  const [open, setOpen] = useState(false);
  // Sayfa değişince menü kapanır: effect yerine render sırasında sıfırlanır.
  const [shownPath, setShownPath] = useState(path);
  if (shownPath !== path) { setShownPath(path); setOpen(false); }
  const [scrolled, setScrolled] = useState(false);
  const [count, setCount] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => setCount(readCart().reduce((n, l) => n + l.qty, 0));
    update();
    return onCartChange(update);
  }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
      if (e.key !== 'Tab') return;
      const items = [...(header.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])]
        .filter((item) => item.getClientRects().length > 0);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onResize = () => { if (wide.matches) setOpen(false); };
    const previousOverflow = document.documentElement.style.overflow;
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onResize);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onResize);
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  const active = (href: string) => path === href || path.startsWith(`${href}/`);

  return (
    // Menü açıkken backdrop-filter kapatılır: aksi hâlde sabit konumlu mobil menü başlığın içine hapsolur.
    // Bulanıklık yalnızca md ve üstünde; telefonda her kaydırma karesinde arka plan bulanıklaştırılmaz, zemin neredeyse opaktır.
    // Menü açıkken z-[70]: tam ekran menü, asistan düğmesinin (z-[60]) de üstünde kalır.
    <header ref={header} className={`sticky top-0 transition-[background-color,box-shadow] duration-300 ${open ? 'z-[70] bg-bg shadow-[0_1px_0_var(--color-line)]' : scrolled ? 'z-50 bg-bg/95 shadow-[0_1px_0_var(--color-line)] md:bg-bg/90 md:backdrop-blur-md' : 'z-50 bg-bg'}`}>
      <div className="wrap flex h-[76px] items-center gap-6 max-md:h-[66px]">
        <Link href="/" className="shrink-0" aria-label={m.homeAria}><Logo /></Link>

        <nav aria-label={m.mainNav} className="ml-auto max-lg:hidden">
          <ul className="flex items-center gap-1">
            {/* Paketler yalnızca xl ve üstünde sığar; daha dar masaüstünde mobil menüde ve alt bilgide kalır. */}
            {[...NAV, { href: '/paketler', label: labels.packages, k: 'nav.paketler', wide: true }].map((n) => (
              <li key={n.href} className={'wide' in n ? 'max-xl:hidden' : undefined}>
                <Link href={n.href} aria-current={active(n.href) ? 'page' : undefined}
                  className={`nav-link relative inline-flex min-h-11 items-center rounded-full px-4 text-[0.97rem] font-semibold transition-colors hover:bg-stone ${active(n.href) ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}>
                  <span data-edit={n.k ? `t:${n.k}` : undefined}>{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 max-lg:ml-auto">
          <LangSwitch />
          {(shop || count > 0) && <Link href="/sepet" className="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-stone" aria-label={m.cart(count)}>
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7zM9 7V6a3 3 0 0 1 6 0v1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
            {count > 0 && <span key={count} className="cart-badge absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red px-1 text-[11px] font-bold text-ink">{count}</span>}
          </Link>}
          <Link href="/teklif-al" className="btn btn-red btn-sm max-sm:hidden"><span data-edit="t:header.cta">{labels.cta}</span></Link>
          <button ref={btn} type="button" className="inline-flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-line lg:hidden"
            aria-expanded={open} aria-controls="mobil-menu" aria-label={open ? m.closeMenu : m.openMenu} onClick={() => setOpen((v) => !v)}>
            <span className={`h-[1.8px] w-[18px] bg-ink transition-transform ${open ? 'translate-y-[3.9px] rotate-45' : ''}`} />
            <span className={`h-[1.8px] w-[18px] bg-ink transition-transform ${open ? '-translate-y-[3.9px] -rotate-45' : ''}`} />
          </button>
        </div>
      </div>

      <div id="mobil-menu" hidden={!open} className="fixed inset-x-0 bottom-0 top-[76px] overflow-y-auto overscroll-contain bg-bg px-5 pb-10 pt-2 max-md:top-[66px] lg:hidden [animation:lz-fade_.25s_var(--ease-out-soft)_both]">
        <nav aria-label={m.mobileNav}>
          <ul>
            {NAV.map((n, i) => (
              <li key={n.href} className="mnav-item border-b border-line" style={{ ['--i' as string]: i }}>
                <Link href={n.href} aria-current={active(n.href) ? 'page' : undefined} className="flex min-h-16 items-center justify-between text-2xl font-bold">
                  <span data-edit={n.k ? `t:${n.k}` : undefined}>{n.label}</span>{active(n.href) && <span className="h-2 w-2 rounded-full bg-red" aria-hidden="true" />}
                </Link>
              </li>
            ))}
            <li className="mnav-item border-b border-line" style={{ ['--i' as string]: NAV.length }}><Link href="/paketler" aria-current={active('/paketler') ? 'page' : undefined} className="flex min-h-16 items-center text-2xl font-bold"><span data-edit="t:nav.paketler">{labels.packages}</span></Link></li>
          </ul>
          <Link href="/teklif-al" className="mnav-item btn btn-red mt-8 w-full" style={{ ['--i' as string]: NAV.length + 1 }}><span data-edit="t:header.ctaMobile">{labels.ctaMobile}</span></Link>
        </nav>
      </div>
    </header>
  );
}
