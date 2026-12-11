import { NextResponse, type NextRequest } from 'next/server';
import { mapPath } from '@/lib/i18n';

// Dil yönlendirmesi: /en/... İngilizce, öneksiz adresler içeride /tr/... rotasına yeniden yazılır (adres çubuğu değişmez).
// /tr/... ile gelinirse öneksiz adrese kalıcı yönlendirilir (aynı sayfanın iki adresi olmasın).
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Kısa yol: /admin ve /admin/... yönetim paneline (/yonetim) gider.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const u = req.nextUrl.clone();
    u.pathname = `/yonetim${pathname.slice(6)}`;
    return NextResponse.redirect(u, 307);
  }
  if (pathname === '/tr' || pathname.startsWith('/tr/')) {
    const u = req.nextUrl.clone();
    u.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(u, 308);
  }
  const en = pathname === '/en' || pathname.startsWith('/en/');
  const headers = new Headers(req.headers);
  headers.set('x-lang', en ? 'en' : 'tr');
  const u = req.nextUrl.clone();
  if (en) {
    // İngilizce adresler: /en/about-us içeride /en/hakkimizda rotasına yazılır; Türkçe adla gelinirse (/en/hakkimizda) İngilizcesine kalıcı yönlendirilir.
    const bare = pathname.slice(3) || '/';
    const enPath = mapPath(bare, 'en');
    if (enPath !== bare) { u.pathname = `/en${enPath}`; return NextResponse.redirect(u, 308); }
    const route = mapPath(bare, 'tr');
    if (route === bare) return NextResponse.next({ request: { headers } });
    u.pathname = `/en${route}`;
    return NextResponse.rewrite(u, { request: { headers } });
  }
  u.pathname = `/tr${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(u, { request: { headers } });
}

export const config = {
  // Panel, API, görseller, Next iç dosyaları ve uzantılı dosyalar (robots.txt, sitemap.xml, .png…) dil yönlendirmesine girmez.
  matcher: ['/((?!_next|api|yonetim|media|img|.*\\..*).*)'],
};
