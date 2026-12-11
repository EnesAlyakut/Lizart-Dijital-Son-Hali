import Link from '@/components/i18n/Link';
import { Arrow } from '@/components/ui/blocks';

type Props = { eyebrow: string; intro: string; highlight: string; outro: string; link: string };

export async function Manifesto({ eyebrow, intro, highlight, outro, link }: Props) {
  // Önizlemede satır içi düzenleme anahtarı; kaydedilen dil önizlemenin dilinden çıkarılır.
  const e = (k: string) => `t:manifesto.${k}`;
  const INTRO = intro.split(' ').filter(Boolean);
  const HIGHLIGHT = highlight.split(' ').filter(Boolean);
  const OUTRO = outro.split(' ').filter(Boolean);
  return (
    <section className="manifesto-section on-dark py-16 md:py-20" aria-labelledby="konsept">
      <div className="wrap flex flex-col items-center gap-7 text-center">
        <h2 id="konsept" className="eyebrow-dot justify-center" data-reveal="up" data-edit={e('eyebrow')}>{eyebrow}</h2>
        <div className="w-full">
          <p className="manifesto__copy mx-auto max-w-[1040px] text-[clamp(1.5rem,2.9vw,2.5rem)] font-semibold leading-[1.4] tracking-[-0.025em]" data-reveal="up" style={{ ['--i' as string]: 1 }}>
            <span data-edit={e('intro')}>{INTRO.map((word, i) => <span key={`i${i}`}><span className="manifesto__word" style={{ ['--word' as string]: i }}>{word}</span>{' '}</span>)}</span>
            {HIGHLIGHT.length > 0 && <span className="manifesto__highlight" data-edit={e('highlight')}>{HIGHLIGHT.map((word, i) => <span key={`h${i}`}><span className="manifesto__word" style={{ ['--word' as string]: INTRO.length + i }}>{word}</span>{i < HIGHLIGHT.length - 1 ? ' ' : null}</span>)}</span>}{' '}
            <span data-edit={e('outro')}>{OUTRO.map((word, i) => <span key={`o${i}`}><span className="manifesto__word" style={{ ['--word' as string]: INTRO.length + HIGHLIGHT.length + i }}>{word}</span>{i < OUTRO.length - 1 ? ' ' : null}</span>)}</span>
          </p>
          <div data-reveal="up" style={{ ['--i' as string]: 3 }}><Link href="/hakkimizda" className="link mt-7 inline-flex min-h-11 items-center gap-2 text-base"><span data-edit={e('link')}>{link}</span> <Arrow /></Link></div>
        </div>
      </div>
    </section>
  );
}
