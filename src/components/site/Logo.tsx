import Image from 'next/image';

// Lizart marka logosu. Açık zeminde "art" siyah (asıl logo), koyu zeminde (light) beyaz görünür.
export function Logo({ light = false, className = 'h-11 max-md:h-10' }: { light?: boolean; className?: string }) {
  return (
    <Image src={light ? '/img/marka/logo-koyu-zemin.png' : '/img/marka/logo.png'} alt="Lizart Dijital" width={828} height={469}
      preload={!light} sizes="160px" className={`w-auto ${className}`} />
  );
}
