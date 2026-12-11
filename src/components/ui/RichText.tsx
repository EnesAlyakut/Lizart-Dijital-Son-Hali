import { Fragment } from 'react';
import Image from 'next/image';
import { toBlocks, parseInline, type Inline } from '@/lib/format';
import Link from '@/components/i18n/Link';
import { slugify } from '@/lib/format';

// Ara başlığın sayfa içi kimliği: işaretler atılır, Türkçe karakterler sadeleştirilir.
export const headingId = (text: string) => `b-${slugify(text.replace(/\*\*|\[|\]\([^)]*\)/g, ''))}`;

// **kalın** ve [metin](https://…) işaretlerini (iç içe de olsa) satır içi öğelere çevirir; HTML eklenemez.
function render(nodes: Inline[]): React.ReactNode[] {
  return nodes.map((n, i) => {
    if (n.t === 'text') return <Fragment key={i}>{n.v}</Fragment>;
    if (n.t === 'b') return <strong key={i}>{render(n.c)}</strong>;
    // Site içi bağlantılar geçerli dilin önekini alır (/en/...); dış bağlantılar yeni sekmede açılır.
    return n.href.startsWith('http')
      ? <a key={i} href={n.href} target="_blank" rel="noopener noreferrer">{render(n.c)}</a>
      : <Link key={i} href={n.href}>{render(n.c)}</Link>;
  });
}
const inline = (text: string) => render(parseInline(text));

/** Panelde yazılan metni (## ara başlık, ### alt başlık, - madde) güvenli biçimde gösterir. */
// anchors: ## ara başlıklara, içindekiler listesinin atlayabileceği kimlikler verilir (headingId ile aynı kural).
export function RichText({ body, anchors = false }: { body: string; anchors?: boolean }) {
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) { out.push(<ul key={`u${out.length}`}>{list.map((l, i) => <li key={i}>{inline(l)}</li>)}</ul>); list = []; } };
  toBlocks(body).forEach((b, i) => {
    if (b.type === 'li') { list.push(b.text); return; }
    flush();
    if (b.type === 'img' && b.src) out.push(
      <figure key={i} className="post-figure">
        <Image src={b.src} alt={b.text} width={b.w || 1200} height={b.h || 800} sizes="(max-width: 768px) 100vw, 760px" style={{ width: '100%', height: 'auto' }} />
      </figure>,
    );
    else if (b.type === 'h2') out.push(<h2 key={i} id={anchors ? headingId(b.text) : undefined}>{inline(b.text)}</h2>);
    else if (b.type === 'h3') out.push(<h3 key={i}>{inline(b.text)}</h3>);
    else out.push(<p key={i}>{inline(b.text)}</p>);
  });
  flush();
  return <>{out}</>;
}
