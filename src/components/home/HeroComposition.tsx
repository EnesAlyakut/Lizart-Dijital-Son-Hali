import Image from 'next/image';
import { getLang } from '@/lib/i18n-server';
import { pick } from '@/lib/i18n';
import { homeMsg } from '@/lib/messages/home';

type Props = { web: string; poster: string; video: string; app: string };

/** Gerçek müşteri işi izlenimi vermeden hizmet alanlarını gösteren fotoğraf seçkisi. */
export async function HeroComposition({ web, poster, video, app }: Props) {
  const m = pick(await getLang(), homeMsg).hero;
  return (
    // Saydamlıkla açılmaz: ilk ekran görseli (LCP) ilk karede boyanır; kareler motion-home.css'te açılır.
    <figure className="hero-gallery">
      <div className="hero-gallery__images">
        <div className="hero-gallery__web">
          <Image src={web} alt={m.webAlt} fill priority sizes="(max-width: 640px) 58vw, (max-width: 1023px) 340px, 28vw" className="object-cover" />
          <span className="hero-gallery__label">{m.webLabel}</span>
        </div>
        <div className="hero-gallery__poster">
          <Image src={poster} alt={m.posterAlt} fill sizes="(max-width: 640px) 36vw, (max-width: 1023px) 220px, 18vw" className="object-cover" />
          <span className="hero-gallery__label">{m.posterLabel}</span>
        </div>
        <div className="hero-gallery__video">
          <Image src={video} alt={m.videoAlt} fill sizes="(max-width: 640px) 36vw, (max-width: 1023px) 220px, 18vw" className="object-cover" />
          <span className="hero-gallery__label">{m.videoLabel}</span>
        </div>
        <div className="hero-gallery__app">
          <Image src={app} alt={m.appAlt} fill sizes="(max-width: 640px) 58vw, (max-width: 1023px) 340px, 28vw" className="object-cover object-center" />
          <span className="hero-gallery__label">{m.appLabel}</span>
        </div>
      </div>
      <figcaption className="mt-4 flex items-center gap-2 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full bg-red" aria-hidden="true" />{m.caption}</figcaption>
    </figure>
  );
}
