import { notFound } from 'next/navigation';

// Eşleşmeyen site adresleri (/bu-sayfa-yok, /en/bu-sayfa-yok) başlık ve altbilgiyle birlikte sitenin 404 sayfasını gösterir.
// Panel, görseller, API, sitemap/robots kendi rotalarıyla önce eşleşir; /tr yönlendirmesi proxy.ts'te yapılır.
// generateMetadata da notFound() çağırır; yoksa sayfa başlığı 404 yerine ana sayfa başlığına düşer.
export function generateMetadata(): never {
  notFound();
}

export default function CatchAll() {
  notFound();
}
