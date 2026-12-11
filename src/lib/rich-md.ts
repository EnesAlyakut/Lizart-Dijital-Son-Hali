// Görsel editör ile yazı biçimi (## başlık, ### alt başlık, - madde, **kalın**, [bağlantı](url), ![görsel](yol)) arasında çeviri.
// Yalnızca tarayıcıda (DOM ile) çalışır; sitedeki RichText aynı biçimi okur.
import { toBlocks, IMG_LINE, parseInline, type Inline } from './format';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const safeHref = (u: string) => /^(https?:\/\/|\/)[^\s)]*$/.test(u) ? u : null;

// Sitedeki RichText ile aynı ayrıştırıcı: iç içe kalın/bağlantı editörde de doğru görünür.
const html = (nodes: Inline[]): string => nodes.map((n) =>
  n.t === 'text' ? esc(n.v) : n.t === 'b' ? `<strong>${html(n.c)}</strong>` : `<a href="${esc(n.href)}">${html(n.c)}</a>`).join('');
const inlineHtml = (text: string) => html(parseInline(text));

/** Editörde görsel: düzenlenemez blok; tıklanınca seçilir, Delete ile silinir. */
export const figureHtml = (src: string, alt: string, w?: number | null, h?: number | null) =>
  `<figure contenteditable="false"><img src="${esc(src)}" alt="${esc(alt)}"${w && h ? ` data-w="${w}" data-h="${h}"` : ''}></figure>`;

export function mdToHtml(md: string) {
  let html = '', list = false;
  for (const b of toBlocks(md)) {
    if (b.type === 'li') { html += (list ? '' : '<ul>') + `<li>${inlineHtml(b.text)}</li>`; list = true; continue; }
    if (list) { html += '</ul>'; list = false; }
    if (b.type === 'img') { html += figureHtml(b.src!, b.text, b.w, b.h); continue; }
    const tag = b.type === 'h2' ? 'h2' : b.type === 'h3' ? 'h3' : 'p';
    html += `<${tag}>${inlineHtml(b.text)}</${tag}>`;
  }
  return html + (list ? '</ul>' : '');
}

// Yapıştırılan içerikte görünmeyen öğeler (kod, stil, gömülü içerik) tamamen atılır.
const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HEAD|TITLE|META|LINK|IFRAME|OBJECT|SVG)$/i;
const BLOCK = /^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|PRE|SECTION|ARTICLE|HEADER|FOOTER|TABLE|TR|FIGURE)$/;
// Görsel, satır içinden bir işaretle taşınır; blok listesine ayrı satır olarak çıkar.
const TOK = '\u0000img:';

function imgLine(img: HTMLImageElement) {
  let src = img.getAttribute('src') || '';
  try {
    const u = new URL(src, location.href);
    if (u.origin === location.origin) src = u.pathname === '/_next/image' ? decodeURIComponent(u.searchParams.get('url') || '') : u.pathname;
  } catch { return ''; }
  const alt = (img.getAttribute('alt') || '').replace(/[[\]\n]/g, ' ').trim();
  const w = Number(img.dataset.w) || img.naturalWidth, h = Number(img.dataset.h) || img.naturalHeight;
  const line = `![${alt}](${src}${w && h ? ` "${w}x${h}"` : ''})`;
  return IMG_LINE.test(line) ? line : ''; // dış sitelerden gelen görseller alınmaz
}

// Satır içi içerik: kalın ve bağlantı korunur, diğer biçimler düz metne iner; <br> yeni satır olur.
function inlineMd(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent || '').replace(/[ \s]+/g, ' ').replace(/​/g, '');
  if (!(node instanceof HTMLElement)) return '';
  if (SKIP.test(node.tagName)) return '';
  if (node.tagName === 'BR') return '\n';
  if (node.tagName === 'IMG') { const l = imgLine(node as HTMLImageElement); return l ? `\n${TOK}${l}\n` : ''; }
  const inner = Array.from(node.childNodes).map(inlineMd).join('');
  if (node.tagName === 'B' || node.tagName === 'STRONG' || (node.style && Number(node.style.fontWeight) >= 600)) {
    const t = inner.trim();
    return t && !t.includes(TOK) ? inner.replace(t, `**${t.replace(/\*\*/g, '')}**`) : inner;
  }
  if (node.tagName === 'A') {
    let href = node.getAttribute('href') || '';
    // Aynı sitenin tam adresi site içi yola çevrilir (dil öneki RichText'te eklenir).
    try { const u = new URL(href, location.href); if (u.origin === location.origin) href = u.pathname.replace(/^\/en(?=\/|$)/, '') + u.search + u.hash || '/'; } catch { /* geçersiz adres düz metin kalır */ }
    const t = inner.trim();
    // Bağlantının kenarındaki boşluklar dışarıda korunur (yoksa "için[metin](…)" gibi bitişik kalırdı).
    return t && !t.includes(TOK) && safeHref(href) ? inner.replace(t, `[${t.replace(/[[\]]/g, '')}](${href})`) : inner;
  }
  return inner;
}

type Out = { type: 'p' | 'h2' | 'h3' | 'li' | 'img'; text: string };

/** Editör içeriğini yazı biçimine çevirir. Bilinmeyen bloklar paragraf olur. */
export function htmlToMd(root: HTMLElement): string {
  const out: Out[] = [];
  let buf = '';
  // Metni satırlara böler; görsel işaretli satırlar ayrı görsel bloğu olur.
  const push = (text: string, type: 'p' | 'li') => text.split('\n').map((l) => l.trim()).filter(Boolean)
    .forEach((l) => out.push(l.startsWith(TOK) ? { type: 'img', text: l.slice(TOK.length) } : { type, text: l }));
  const flush = () => { push(buf, 'p'); buf = ''; };
  const walk = (parent: Node) => {
    parent.childNodes.forEach((n) => {
      if (n instanceof Element && SKIP.test(n.tagName)) return;
      if (!(n instanceof HTMLElement) || !BLOCK.test(n.tagName)) { buf += inlineMd(n); return; }
      flush();
      const tag = n.tagName;
      if (tag === 'UL' || tag === 'OL') {
        n.querySelectorAll(':scope > li').forEach((li) => push(inlineMd(li), 'li'));
        return;
      }
      if (/^H[1-6]$/.test(tag)) {
        const lines = inlineMd(n).split('\n');
        const text = lines.filter((l) => !l.startsWith(TOK)).join(' ').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
        if (text) out.push({ type: tag <= 'H2' ? 'h2' : 'h3', text });
        push(lines.filter((l) => l.startsWith(TOK)).join('\n'), 'p');
        return;
      }
      // İç içe bloklar (ör. tarayıcının satırları <div> ile sarması) özyinelemeyle açılır.
      if (Array.from(n.children).some((c) => BLOCK.test(c.tagName))) { walk(n); flush(); return; }
      buf = inlineMd(n); flush();
    });
  };
  walk(root); flush();
  return out.map((b, i) => {
    const line = b.type === 'h2' ? `## ${b.text}` : b.type === 'h3' ? `### ${b.text}` : b.type === 'li' ? `- ${b.text}` : b.text;
    const sep = i === 0 ? '' : b.type === 'li' && out[i - 1].type === 'li' ? '\n' : '\n\n';
    return sep + line;
  }).join('');
}
