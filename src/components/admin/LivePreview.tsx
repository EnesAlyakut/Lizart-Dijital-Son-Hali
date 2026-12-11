'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { saveInlineAction } from '@/app/yonetim/actions';
import { findTextAction, imagePlacesAction, saveTextAction, swapImageAction } from '@/app/yonetim/inline-actions';
import { MediaDialog } from './MediaDialog';
import { Badge } from './ui';
import { mapPath } from '@/lib/i18n';

type Choice = { label: string; refs: string[]; img?: { from: string; to: string } };
type Status = { tone: 'idle' | 'busy' | 'ok' | 'err'; msg: string; link?: boolean; choices?: Choice[] };
type Lang = 'tr' | 'en';
// Düzenlenebilir yazı öğeleri: işaretli olmasalar da tıklanınca kaynağı sunucuda aranır.
const TEXT_SEL = 'h1,h2,h3,h4,h5,h6,p,li,a,button,span,dt,dd,label,figcaption,blockquote,strong,small,summary';
const EDIT_CSS = `
[data-edit]{outline:1.5px dashed rgba(120,170,80,.75);outline-offset:3px;border-radius:4px;cursor:text;transition:outline-color .2s,background-color .2s}
[data-edit]:hover{outline-color:#7FB04F;background:rgba(185,219,162,.22)}
[data-edit]:focus,[data-lz-refs][contenteditable]{outline:2px solid #7FB04F;background:rgba(185,219,162,.32)}
:is(${TEXT_SEL}):not([data-edit],[data-edit] *):not(:has(:is(${TEXT_SEL}):hover)):hover{outline:1px dashed rgba(127,176,79,.8);outline-offset:2px;cursor:text}
img{cursor:pointer}img:hover{outline:3px solid #7FB04F;outline-offset:-3px}
.lz-saved{animation:lz-saved 1s ease}
@keyframes lz-saved{0%{background:rgba(127,176,79,.55)}100%{background:transparent}}
@media (prefers-reduced-motion:reduce){[data-edit]{transition:none}.lz-saved{animation:none}}`;
const textOf = (el: HTMLElement) => el.innerText.replace(/\s+/g, ' ').trim();
const norm = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
const langOf = (p: string): Lang => (/^\/en(?=[/?#]|$)/.test(p) ? 'en' : 'tr');
// Aynı sayfanın öbür dildeki adresi: /hizmetler <-> /en/hizmetler, / <-> /en
const swap = (p: string, to: Lang) => {
  if (langOf(p) === to) return p;
  if (to === 'en') return `/en${p === '/' || /^\/[?#]/.test(p) ? p.slice(1) : mapPath(p, 'en')}`;
  const rest = p.slice(3);
  return mapPath(rest.startsWith('/') ? rest : `/${rest}`, 'tr');
};
// Görselin asıl adresi: /_next/image?url=… çözülür; yalnızca sitenin kendi /img ve /media görselleri.
const srcOf = (img: HTMLImageElement) => {
  try {
    let u = new URL(img.getAttribute('src') ?? '', img.ownerDocument.location.href);
    if (u.pathname === '/_next/image') u = new URL(u.searchParams.get('url') ?? '', u);
    return u.origin === location.origin && /^\/(img|media)\//.test(u.pathname) ? u.pathname : null;
  } catch { return null; }
};
// Kendi kendini doğrulama (yalnızca geliştirmede): adres dönüşümleri iki yönde tutarlı.
if (process.env.NODE_ENV !== 'production') {
  console.assert(swap('/', 'en') === '/en' && swap('/en', 'tr') === '/' && swap('/hizmetler/x', 'en') === '/en/services/x' && swap('/en/about-us', 'tr') === '/hakkimizda' && swap('/en/blog?s=1', 'tr') === '/blog?s=1' && swap('/?a=1', 'en') === '/en?a=1' && langOf('/english') === 'tr', 'LivePreview swap');
}
// Soldaki formun alanları: önizlemeden kaydedilen değer, sonradan "Değişiklikleri yayınla" ile eskisine dönmesin.
type Field = HTMLInputElement | HTMLTextAreaElement;
const formDefaults = () => new Map([...document.querySelectorAll<Field>('form input[name]:not([type=checkbox]), form textarea[name]')].map((f) => [f, f.defaultValue]));
// Kayıt sonrası sayfa verisi yenilenince değişen varsayılanlar, elle değiştirilmemiş alanlara aktarılır.
// shortcut: yenilenmenin 1 sn içinde gelmesi beklenir; gecikirse alan eski kalır (sayfa yenilemek düzeltir).
const syncForm = (before: Map<Field, string>) => setTimeout(() => before.forEach((old, f) => {
  if (!f.isConnected || f.value !== old || f.defaultValue === old) return;
  f.value = f.defaultValue;
  f.dispatchEvent(new Event('input', { bubbles: true }));
}), 1000);
const LANG_NAME = { tr: 'Türkçe', en: 'İngilizce' } as const;
const HINT = {
  tr: 'Türkçe sayfayı düzenliyorsunuz. Herhangi bir yazıya tıklayıp değiştirin, görsele tıklayıp yenisini seçin; Enter’a basınca ya da alandan çıkınca kaydedilir ve sitede hemen değişir. Esc vazgeçer. Bölümlerin sırası ve gizlenmesi soldaki “Bölüm düzeni”nden.',
  en: 'İngilizce sayfayı düzenliyorsunuz. İngilizcesi girilmemiş yazılarda Türkçe metin görünür; değiştirdiğinizde İngilizce karşılığı kaydedilir. Görseller iki dilde ortaktır. Enter kaydeder, Esc vazgeçer.',
};

/** Sitenin canlı önizlemesi (Türkçe ya da İngilizce). "Düzenle" açıkken yazılara tıklanıp yerinde değiştirilir, görseller değiştirilir; kayıt hemen yayına alınır. */
export function LivePreview({ path = '/', images = [], version = '' }: { path?: string; images?: string[]; version?: string }) {
  const [mobile, setMobile] = useState(false);
  const [key, setKey] = useState(0);
  const [src, setSrc] = useState(path);
  const [lang, setLang] = useState<Lang>(langOf(path));
  // Düzenleme baştan açık: önizlemedeki yazıya tıklamak doğrudan düzenlemeye açar (kapatınca bağlantılar çalışır).
  const [editing, setEditing] = useState(true);
  const [status, setStatus] = useState<Status>({ tone: 'idle', msg: HINT[langOf(path)] });
  const [picking, setPicking] = useState<string | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const editingRef = useRef(true);
  const editEl = useRef<HTMLElement | null>(null);
  const keepScroll = useRef(0);
  const formSaved = useRef(false);
  const choosing = useRef(false); // çoklu yer seçimi bekleniyor: önizlemeden çıkan odak kaydetmez

  // Önizlemede o an açık olan sayfa (sitenin kendi bağlantıları ya da dil seçicisiyle değişmiş olabilir).
  const current = () => {
    try { const l = frame.current?.contentWindow?.location; return l && l.pathname ? l.pathname + l.search : src; } catch { return src; }
  };
  const switchLang = (to: Lang) => {
    if (to === langOf(current())) return;
    setSrc(swap(current(), to));
    setKey((k) => k + 1);
    setLang(to);
  };
  // Aynı sayfayı kaydırma konumunu koruyarak yeniler.
  const reload = () => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    keepScroll.current = w.scrollY;
    w.location.reload();
  };

  // Öğeyi verilen yer(ler)e kaydedilecek şekilde düzenlemeye açar ve yazısını seçer.
  const startEdit = (el: HTMLElement, refs: string[]) => {
    el.dataset.lzRefs = JSON.stringify(refs);
    el.dataset.orig ??= norm(el.textContent);
    el.setAttribute('contenteditable', 'plaintext-only');
    if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
    el.focus();
    el.ownerDocument.getSelection()?.selectAllChildren(el);
    editEl.current = el;
  };

  // İşaretsiz yazı: tıklanan öğeden dışa doğru adaylar sunucuda aranır; bulunursa yerinde düzenlemeye açılır.
  const pickText = async (el: HTMLElement, doc: Document) => {
    const cands: HTMLElement[] = [];
    for (let x: HTMLElement | null = el; x && x !== doc.body && cands.length < 4; x = x.parentElement) {
      const s = norm(x.textContent);
      if (!s || s.length > 2000 || x.querySelector('input, select, textarea')) break;
      if (!cands.length || s !== norm(cands[cands.length - 1].textContent)) cands.push(x);
      if (!doc.defaultView?.getComputedStyle(x).display.startsWith('inline')) break; // blok sınırı
    }
    if (!cands.length) return;
    setStatus({ tone: 'busy', msg: 'Yazının kaynağı aranıyor…' });
    const r = await findTextAction(cands.map((x) => norm(x.textContent)), langOf(doc.location.pathname)).catch(() => ({ error: 'Bağlantı hatası; tekrar deneyin.' }));
    if ('error' in r) return setStatus({ tone: 'err', msg: r.error });
    if (r.index < 0) return setStatus({ tone: 'err', msg: 'Bu yazı otomatik oluşturuluyor ya da birleşik; Site yazıları sayfasından düzenleyin.', link: true });
    if (!r.refs.length) return setStatus({ tone: 'err', msg: `Bu satırda kalın yazı ya da bağlantı var; kendi düzenleyicisinden değiştirin (${r.blocked}).` });
    const all = r.refs.map((x) => x.ref);
    startEdit(cands[r.index], all);
    choosing.current = r.refs.length > 1;
    setStatus(r.refs.length > 1
      ? { tone: 'idle', msg: `Bu yazı ${r.refs.length} yerde geçiyor; hepsi değişecek. Yalnızca birini değiştirmek için seçin:`, choices: [{ label: 'Hepsini değiştir', refs: all }, ...r.refs.map((x) => ({ label: `Yalnızca: ${x.label}`, refs: [x.ref] }))] }
      : { tone: 'idle', msg: `${r.refs[0].label} düzenleniyor. Enter kaydeder, Esc vazgeçer.` });
  };

  const saveGeneric = async (el: HTMLElement, doc: Document) => {
    const refs = JSON.parse(el.dataset.lzRefs!) as string[], orig = el.dataset.orig ?? '', value = norm(el.textContent);
    el.removeAttribute('contenteditable');
    delete el.dataset.lzRefs;
    delete el.dataset.orig;
    const lng = langOf(doc.location.pathname), name = LANG_NAME[lng];
    if (value === orig) return setStatus({ tone: 'idle', msg: HINT[lng] });
    if (!value) { el.textContent = orig; return setStatus({ tone: 'err', msg: `${name} yazı boş bırakılamaz; eski hâline döndü.` }); }
    setStatus({ tone: 'busy', msg: `${name} yazı kaydediliyor…` });
    const before = formDefaults();
    const r = await saveTextAction(refs, value, lng).catch(() => ({ error: 'Bağlantı hatası.' }));
    if ('error' in r) { el.textContent = orig; return setStatus({ tone: 'err', msg: `${name} yazı kaydedilemedi: ${r.error}` }); }
    syncForm(before);
    el.classList.remove('lz-saved'); void el.offsetWidth; el.classList.add('lz-saved');
    // Sayfada aynı yazının geçtiği diğer yerler de güncellenir.
    const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (norm(n.nodeValue) === orig) n.nodeValue = value;
    setStatus({ tone: 'ok', msg: `${name} yazı ${r.count > 1 ? `${r.count} yerde ` : ''}kaydedildi ve yayına alındı.` });
  };

  // Görsel birden çok yerde kullanılıyorsa önce hangisinin değişeceği sorulur (varsayılan: yalnızca seçim).
  const swapImage = async (from: string, to: string) => {
    if (from === to) return;
    const pl = await imagePlacesAction(from).catch(() => ({ places: [] as { ref: string; label: string }[] }));
    const places = 'places' in pl ? pl.places : [];
    if (places.length > 1) {
      return setStatus({ tone: 'idle', msg: `Bu görsel ${places.length} yerde kullanılıyor. Hangisi değişsin?`,
        choices: [...places.map((p) => ({ label: `Yalnızca: ${p.label}`, refs: [p.ref], img: { from, to } })), { label: 'Hepsini değiştir', refs: places.map((p) => p.ref), img: { from, to } }] });
    }
    return doSwap(from, to);
  };
  const doSwap = async (from: string, to: string, only?: string[]) => {
    setStatus({ tone: 'busy', msg: 'Görsel değiştiriliyor…' });
    const before = formDefaults();
    const r = await swapImageAction(from, to, only).catch(() => ({ error: 'Bağlantı hatası.' }));
    if ('error' in r) return setStatus({ tone: 'err', msg: r.error });
    syncForm(before);
    reload();
    setStatus({ tone: 'ok', msg: `Görsel ${r.count} yerde değiştirildi ve yayına alındı.` });
  };

  // Önizleme belgesini düzenleme moduna alır ya da çıkarır (her sayfa yüklemesinde yeniden uygulanır).
  const apply = () => {
    const doc = frame.current?.contentDocument;
    if (!doc?.body) return;
    setLang(langOf(current()));
    if (keepScroll.current) { doc.defaultView?.scrollTo(0, keepScroll.current); keepScroll.current = 0; }
    const on = editingRef.current;
    let style = doc.getElementById('lz-edit-css');
    if (on && !style) { style = doc.createElement('style'); style.id = 'lz-edit-css'; style.textContent = EDIT_CSS; doc.head.append(style); }
    if (!on) {
      style?.remove();
      doc.querySelectorAll<HTMLElement>('[data-lz-refs]').forEach((el) => { el.removeAttribute('contenteditable'); delete el.dataset.lzRefs; });
    }
    doc.querySelectorAll<HTMLElement>('[data-edit]').forEach((el) => {
      if (!on) { el.removeAttribute('contenteditable'); return; }
      el.setAttribute('contenteditable', 'plaintext-only');
      if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
      el.spellcheck = true;
      el.dataset.orig = textOf(el);
    });
    if ((doc as Document & { lzBound?: boolean }).lzBound) return;
    (doc as Document & { lzBound?: boolean }).lzBound = true;
    // Düzenlerken bağlantı ve düğmeler çalışmaz; yazıya tıklamak düzenlemeyi, görsele tıklamak değiştirmeyi açar.
    doc.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      // Düzenleme kapalıyken bağlantı dışı bir yazıya tıklanırsa nasıl açılacağı hatırlatılır.
      if (!editingRef.current) { if (!t.closest('a, button')) setStatus({ tone: 'idle', msg: 'Düzenleme kapalı. Yazıları ve görselleri değiştirmek için üstteki “Buradan düzenle”ye basın.' }); return; }
      if (t.closest('a, button, summary, label')) e.preventDefault();
      if (t.closest('[data-edit], [data-lz-refs]')) return;
      const el = t.closest<HTMLElement>(TEXT_SEL);
      const img = el && norm(el.textContent) ? null
        : t.closest('img') ?? doc.elementsFromPoint(e.clientX, e.clientY).find((x): x is HTMLImageElement => x instanceof doc.defaultView!.HTMLImageElement);
      if (!img && !(el && norm(el.textContent))) return;
      e.preventDefault(); e.stopPropagation();
      if (!img) { void pickText(el!, doc); return; }
      const s = srcOf(img);
      if (s?.startsWith('/img/marka/')) setStatus({ tone: 'err', msg: 'Logo buradan değiştirilmez: Medya → logo → “Değiştir” ile yeni dosyayı yükleyin.' });
      else if (s) setPicking(s);
      else setStatus({ tone: 'err', msg: 'Bu görsel sitenin medya kitaplığından değil; buradan değiştirilemez.' });
    }, true);
    doc.addEventListener('keydown', (e) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-edit][contenteditable], [data-lz-refs][contenteditable]');
      if (!el) return;
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
      if (e.key === 'Escape') { el.innerText = el.dataset.orig ?? ''; el.blur(); }
    });
    doc.addEventListener('focusout', async (e) => {
      const gen = (e.target as HTMLElement).closest?.<HTMLElement>('[data-lz-refs][contenteditable]');
      if (gen) return choosing.current && !doc.hasFocus() ? undefined : saveGeneric(gen, doc);
      const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-edit][contenteditable]');
      if (!el) return;
      const k = el.dataset.edit!, value = textOf(el), orig = el.dataset.orig ?? '';
      if (value === orig) return;
      // Dil, bu belgenin adresinden çıkarılır: /en ile başlıyorsa İngilizce karşılık yazılır.
      const lng = langOf(doc.location.pathname), name = LANG_NAME[lng];
      if (!value) { el.innerText = orig; setStatus({ tone: 'err', msg: `${name} yazı boş bırakılamaz; eski hâline döndü.` }); return; }
      setStatus({ tone: 'busy', msg: `${name} yazı kaydediliyor…` });
      const r = await saveInlineAction(k, value, lng);
      if ('error' in r) { el.innerText = orig; setStatus({ tone: 'err', msg: `${name} yazı kaydedilemedi: ${r.error}` }); return; }
      el.dataset.orig = value;
      el.classList.remove('lz-saved'); void el.offsetWidth; el.classList.add('lz-saved');
      // Aynı yazı sayfada başka yerde de varsa (ör. menü) onları da güncelle.
      doc.querySelectorAll<HTMLElement>(`[data-edit="${CSS.escape(k)}"]`).forEach((x) => { if (x !== el) { x.innerText = value; x.dataset.orig = value; } });
      // Soldaki formdaki alan da güncellensin; sonradan "Kaydet"e basılınca eski yazı geri gelmesin.
      const [kind, field] = k.split(':');
      const base = kind === 't' ? k : kind === 'h' ? field : '';
      const input = base && document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${CSS.escape(lng === 'en' ? `en_${base}` : base)}"]`);
      if (input) input.value = value;
      setStatus({ tone: 'ok', msg: `${name} yazı kaydedildi ve yayına alındı.` });
    });
  };

  useEffect(() => { editingRef.current = editing; apply(); }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps
  // Soldaki form (bölüm düzeni dahil) kaydedilince önizleme yenilenir; yerinde düzenlemeler yenileme gerektirmez.
  useEffect(() => {
    const on = () => { formSaved.current = true; };
    document.addEventListener('submit', on);
    return () => document.removeEventListener('submit', on);
  }, []);
  useEffect(() => { if (formSaved.current) { formSaved.current = false; reload(); } }, [version]);
  // Düzenleme modu ya da dil değişince durum satırı ipucuna döner (efekt yerine çizim sırasında; React'in önerdiği kalıp).
  const mode = `${editing}:${lang}`;
  const [prevMode, setPrevMode] = useState(mode);
  if (prevMode !== mode) { setPrevMode(mode); setStatus(editing ? { tone: 'idle', msg: HINT[lang] } : { tone: 'idle', msg: '' }); }

  // Birden çok yerde geçen yazı: hangi yer(ler)in değişeceği seçilip öğe yeniden düzenlemeye açılır.
  const choose = (c: Choice) => {
    if (c.img) return void doSwap(c.img.from, c.img.to, c.refs);
    const el = editEl.current;
    if (!el?.isConnected) return;
    startEdit(el, c.refs);
    choosing.current = false;
    setStatus((s) => ({ ...s, msg: `Seçildi: ${c.label}. Yazıyı değiştirin; Enter kaydeder, Esc vazgeçer.` }));
  };

  const tone = { idle: 'text-muted', busy: 'text-ink-2', ok: 'text-[#3F6B22]', err: 'text-[#8C1D18]' }[status.tone];
  const seg = (on: boolean) => `min-h-8 rounded-full px-3 text-sm font-semibold ${on ? 'bg-paper shadow-sm' : ''}`;
  return (
    <div className="adm-card overflow-hidden p-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <span className="mr-auto flex items-center gap-2 text-sm font-bold">
          <span className="adm-live" aria-hidden="true" />Canlı önizleme
          <Badge tone={lang === 'en' ? 'dark' : 'green'}>{lang === 'en' ? 'İngilizce · /en' : 'Türkçe'}</Badge>
        </span>
        <div className="flex rounded-full bg-stone p-1" role="group" aria-label="Önizleme dili">
          <button type="button" aria-pressed={lang === 'tr'} onClick={() => switchLang('tr')} className={seg(lang === 'tr')} title="Türkçe sayfayı göster">TR</button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => switchLang('en')} className={seg(lang === 'en')} title="Aynı sayfanın İngilizcesini göster">EN</button>
        </div>
        <button type="button" aria-pressed={editing} onClick={() => setEditing((v) => !v)} className={`btn btn-sm ${editing ? 'btn-red' : 'btn-line'}`}
          title="Açınca sitedeki yazılara ve görsellere tıklayıp yerinde değiştirebilirsiniz">{editing ? `✓ Düzenleme açık (${lang.toUpperCase()})` : '✎ Buradan düzenle'}</button>
        <div className="flex rounded-full bg-stone p-1" role="group" aria-label="Önizleme genişliği">
          <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)} className={seg(!mobile)}>Masaüstü</button>
          <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)} className={seg(mobile)}>Mobil</button>
        </div>
        <button type="button" className="btn btn-line btn-sm" onClick={() => { setSrc(current()); setKey((k) => k + 1); }}>Yenile</button>
        <a className="btn btn-line btn-sm" href={src} target="_blank" rel="noopener">Yeni sekmede aç ↗</a>
      </div>
      {status.msg && (
        <div className={`border-b border-line px-4 py-2 text-sm ${tone}`} role="status" aria-live="polite">
          {status.msg}{status.link && <> <Link className="font-semibold underline" href="/yonetim/yazilar">Site yazılarına git →</Link></>}
          {status.choices && (
            <div className="mt-2 flex flex-wrap gap-2">
              {status.choices.map((c) => (
                <button key={c.label} type="button" className="btn btn-line btn-sm" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(c)}>{c.label}</button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="grid place-items-center bg-stone p-3">
        <div className="relative w-full overflow-hidden rounded-xl bg-paper transition-[max-width] duration-500" style={{ maxWidth: mobile ? 390 : '100%' }}>
          {/* Masaüstünde 1280px genişlik küçültülerek gösterilir */}
          <div className="relative" style={{ height: '72vh' }}>
            <iframe key={key} ref={frame} src={src} title={`Site önizlemesi (${LANG_NAME[lang]})`} onLoad={() => setTimeout(apply, 300)} className="absolute left-0 top-0 origin-top-left border-0"
              style={mobile ? { width: '100%', height: '100%' } : { width: '200%', height: '200%', transform: 'scale(.5)' }} />
          </div>
        </div>
      </div>
      {picking && <MediaDialog replace images={images.map((s) => ({ src: s, w: null, h: null, alt: '' }))} onClose={() => setPicking(null)} onPick={(img) => void swapImage(picking, img.src)} />}
    </div>
  );
}
