'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const I = {
  ozet: 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z',
  mesaj: 'M4 4h16v12H7l-3 3zM8 9h8M8 12h5',
  siparis: 'M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8zM9 7V6a3 3 0 0 1 6 0v1',
  duzen: 'M4 20h4L18.5 9.5a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4',
  hizmet: 'M4 6h16M4 12h16M4 18h10',
  paket: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
  proje: 'M3 5h18v14H3zM3 15l5-5 5 5 3-3 5 5',
  blog: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  sayfa: 'M7 3h10v18H7zM10 8h4M10 12h4',
  medya: 'M4 5h16v14H4zM8 10a2 2 0 1 0 0-.1M20 16l-5-5-8 8',
  referans: 'M3 5h18v11H3zM8 20h8M12 16v4',
  yazi: 'M4 6h16M4 12h10M4 18h7M17 14l4 4M21 14l-4 4',
  yedek: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  ceviri: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
  ayar: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.4-1.4.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L6 7.3 4 7 3 10l2 1v2l-2 1 1 3 2-.3 1.4 1.4-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.4-1.4 2 .3 1-3-2-1z',
};
const NAV: [string, string, keyof typeof I][] = [
  ['/yonetim', 'Özet', 'ozet'], ['/yonetim/talepler', 'Mesajlar', 'mesaj'], ['/yonetim/siparisler', 'Siparişler', 'siparis'],
  ['/yonetim/ana-sayfa', 'Site düzenleyici', 'duzen'], ['/yonetim/blog', 'Blog', 'blog'], ['/yonetim/hizmetler', 'Hizmetler', 'hizmet'],
  ['/yonetim/paketler', 'Paketler', 'paket'], ['/yonetim/projeler', 'Projeler', 'proje'], ['/yonetim/referanslar', 'Referanslar', 'referans'], ['/yonetim/sayfalar', 'Sayfalar', 'sayfa'],
  ['/yonetim/yazilar', 'Site yazıları', 'yazi'], ['/yonetim/ceviriler', 'Çeviriler', 'ceviri'],
  ['/yonetim/medya', 'Medya', 'medya'], ['/yonetim/yedekler', 'Yedekler', 'yedek'], ['/yonetim/ayarlar', 'Ayarlar', 'ayar'],
];

export function AdminNav({ newLeads, untranslated = 0 }: { newLeads: number; untranslated?: number }) {
  const path = usePathname();
  const on = (h: string) => (h === '/yonetim' ? path === h : path.startsWith(h));
  return (
    <nav aria-label="Panel menüsü" className="adm-nav overflow-x-auto px-3 pb-3 lg:min-h-0 lg:flex-1 lg:overflow-x-hidden lg:overflow-y-auto lg:pb-0">
      <ul className="flex gap-1 lg:grid">
        {NAV.map(([h, l, ic], i) => (
          <li key={h} style={{ ['--i' as string]: i }} className="adm-nav-item">
            <Link href={h} aria-current={on(h) ? 'page' : undefined} className="adm-nav-link">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={I[ic]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className="flex-1">{l}</span>
              {h === '/yonetim/talepler' && newLeads > 0 && <span className="adm-badge" aria-label={`${newLeads} yeni mesaj`}>{newLeads}</span>}
              {h === '/yonetim/ceviriler' && untranslated > 0 && <span className="adm-badge" aria-label={`${untranslated} içeriğin çevirisi eksik`}>{untranslated}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
