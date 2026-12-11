import Image from 'next/image';

// Açılış animasyonu: logo soldan açılır, çizgi uzar, ardından iki katlı perde (zemin + fıstık yeşili) yukarı kalkar.
// Yalnızca CSS ile çalışır. Sitenin hangi sayfasından girilirse girilsin, tarayıcı oturumunda bir kez oynar:
// aşağıdaki satır içi betik perde boyanmadan önce çalışır, daha önce görüldüyse html'e hemen "intro-seen" ekler.
// Sayfa perdenin altında hazır çizilir; perde içeriği gizlemez, yalnızca üstünü örter (LCP etkilenmez).
export const INTRO_ONCE = `(function(){var h=document.documentElement;try{if(sessionStorage.getItem('lz-intro')){h.classList.add('intro-seen');return}sessionStorage.setItem('lz-intro','1')}catch(e){h.classList.add('intro-seen');return}setTimeout(function(){h.classList.add('intro-seen')},1900)})()`;

export function IntroSplash() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__panel intro__panel--accent" />
      <div className="intro__panel intro__panel--main">
        <div className="intro__inner">
          <Image src="/img/marka/logo.png" alt="" width={828} height={469} sizes="230px" loading="eager" className="intro__logo" />
          <span className="intro__line" />
        </div>
      </div>
    </div>
  );
}
