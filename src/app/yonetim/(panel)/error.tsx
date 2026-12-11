'use client';
import Link from 'next/link';

// Panel bölümlerindeki hatalar burada yakalanır; kenar menü (layout) görünür kalır.
export default function PanelError({ retry, reset }: { error: unknown; retry?: () => void; reset: () => void }) {
  return (
    <div className="adm-card max-w-2xl" role="alert">
      <h1 className="text-2xl">Bu bölüm yüklenemedi</h1>
      <p className="adm-sub mt-3">Sayfa hazırlanırken bir sorun oluştu. Yeniden deneyebilir ya da özet sayfasına dönebilirsiniz. Sorun sürerse Yedekler sayfasından veritabanı durumunu kontrol edin.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {/* retry sayfayı sunucudan yeniden ister (Next 16.2+); yoksa reset kullanılır */}
        <button type="button" className="btn btn-red btn-sm" onClick={() => (retry ?? reset)()}>Tekrar dene</button>
        <Link href="/yonetim" className="btn btn-line btn-sm">Özete dön</Link>
      </div>
    </div>
  );
}
