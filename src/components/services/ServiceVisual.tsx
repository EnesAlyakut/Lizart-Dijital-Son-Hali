import Image from 'next/image';
import { getLang } from '@/lib/i18n-server';
import { pick } from '@/lib/i18n';
import { servicesMsg } from '@/lib/messages/services';
import { SERVICE_IMAGES, imgOverride } from '@/lib/site-images';

/** Arşiv fotoğrafları hizmeti anlatır; tamamlanmış müşteri işi olarak sunulmaz. */
export async function ServiceVisual({ slug }: { slug: string }) {
  const m = pick(await getLang(), servicesMsg);
  const image = SERVICE_IMAGES[slug] && imgOverride(SERVICE_IMAGES[slug]);
  const visual = m.visuals[slug];
  if (!image || !visual) return null;

  return (
    <figure className="svc-visual grid overflow-hidden rounded-[var(--radius-panel)] bg-stone md:grid-cols-[1.1fr_.9fr]" data-reveal="up">
      <div className="relative aspect-[16/11] md:aspect-auto md:min-h-80">
        <Image src={image} alt={visual.alt} fill sizes="(max-width: 768px) 100vw, 55vw" className="object-cover" />
      </div>
      <figcaption className="flex flex-col justify-center p-7 md:p-10 lg:p-12">
        <p className="text-sm font-semibold text-red-ink">{m.beforeStart}</p>
        <h3 className="mt-3 max-w-[20ch] text-[clamp(1.5rem,2.5vw,2rem)]">{visual.title}</h3>
        <p className="mt-4 max-w-[34em] text-ink-2">{visual.text}</p>
        <p className="mt-6 text-xs text-muted">{m.stockNote}</p>
      </figcaption>
    </figure>
  );
}
