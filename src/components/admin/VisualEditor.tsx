'use client';
import { useEffect, useRef, useState } from 'react';
import { figureHtml, htmlToMd, mdToHtml, safeHref } from '@/lib/rich-md';
import { MediaDialog, type EditorImage } from './MediaDialog';

type Block = 'p' | 'h2' | 'h3';

/** WordPress'teki gibi görsel yazı alanı: biçimler yazarken görünür, kayıtta sitenin yazı biçimine çevrilir. */
export function VisualEditor({ value, onChange, placeholder, label = 'Yazı metni', media }: {
  value: string; onChange: (md: string) => void; placeholder?: string; label?: string; media?: EditorImage[];
}) {
  const ed = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const [state, setState] = useState({ block: 'p' as Block, bold: false, list: false, link: false });
  const [linkOpen, setLinkOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [empty, setEmpty] = useState(!value.trim());
  const [mediaOpen, setMediaOpen] = useState(false);

  // İçerik yalnızca açılışta yüklenir; sonrasında tarayıcının kendi geri al/yinele geçmişi korunur.
  useEffect(() => {
    if (ed.current) ed.current.innerHTML = mdToHtml(value) || '<p><br></p>';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emit = () => {
    const el = ed.current;
    if (!el) return;
    const md = htmlToMd(el);
    setEmpty(!md.trim());
    onChange(md);
  };

  const refresh = () => {
    const sel = document.getSelection();
    const el = ed.current;
    if (!sel?.anchorNode || !el?.contains(sel.anchorNode)) return;
    let n: Node | null = sel.anchorNode;
    let block: Block = 'p', list = false, link = false;
    while (n && n !== el) {
      if (n instanceof HTMLElement) {
        if (n.tagName === 'H2' || n.tagName === 'H1') block = 'h2';
        else if (/^H[3-6]$/.test(n.tagName)) block = 'h3';
        else if (n.tagName === 'LI') list = true;
        else if (n.tagName === 'A') link = true;
      }
      n = n.parentNode;
    }
    setState({ block, bold: document.queryCommandState('bold'), list, link });
  };

  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  });

  const cmd = (name: string, arg?: string) => {
    ed.current?.focus();
    document.execCommand(name, false, arg);
    emit();
    refresh();
  };

  const setBlock = (b: Block) => {
    if (state.list) document.execCommand('insertUnorderedList'); // başlık listede olamaz; önce listeden çıkar
    cmd('formatBlock', `<${b}>`);
  };

  const saveRange = () => {
    const sel = document.getSelection();
    range.current = sel && sel.rangeCount && ed.current?.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
  };
  const restoreRange = () => {
    ed.current?.focus();
    if (range.current) { const sel = document.getSelection(); sel?.removeAllRanges(); sel?.addRange(range.current); }
  };

  const openLink = () => {
    saveRange();
    const a = range.current?.startContainer.parentElement?.closest('a');
    setUrl(a?.getAttribute('href') || '');
    setLinkOpen(true);
  };
  const applyLink = (e: React.SyntheticEvent) => {
    e.preventDefault();
    let u = url.trim();
    if (u && !/^(https?:\/\/|\/)/.test(u)) u = /^[\w-]+(\.[\w-]+)+/.test(u) ? `https://${u}` : `/${u}`;
    restoreRange();
    if (!u || !safeHref(u)) { setLinkOpen(false); return; }
    if (range.current?.collapsed) document.execCommand('insertHTML', false, `<a href="${u.replace(/"/g, '&quot;')}">${u}</a>`);
    else document.execCommand('createLink', false, u);
    setLinkOpen(false);
    emit();
  };
  const removeLink = () => { restoreRange(); document.execCommand('unlink'); setLinkOpen(false); emit(); };

  // Yapıştırılan içerik temizlenir: yalnızca başlık, paragraf, liste, kalın ve bağlantı kalır.
  const onPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    let md: string;
    if (html) { const tmp = document.createElement('div'); tmp.innerHTML = html; md = htmlToMd(tmp); }
    else md = e.clipboardData.getData('text/plain');
    document.execCommand('insertHTML', false, mdToHtml(md));
    emit();
  };

  const insertImage = (img: EditorImage) => {
    setMediaOpen(false);
    restoreRange();
    document.execCommand('insertHTML', false, figureHtml(img.src, img.alt, img.w, img.h) + '<p><br></p>');
    emit();
  };

  // Görsele tıklanınca tümüyle seçilir; Delete/Backspace ile silinir.
  const onClick = (e: React.MouseEvent) => {
    ed.current?.querySelectorAll('figure.is-sel').forEach((f) => f.classList.remove('is-sel'));
    const fig = (e.target as HTMLElement).closest('figure');
    if (!fig || !ed.current?.contains(fig)) return;
    fig.classList.add('is-sel');
    const r = document.createRange(); r.selectNode(fig);
    const sel = document.getSelection(); sel?.removeAllRanges(); sel?.addRange(r);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const fig = ed.current?.querySelector('figure.is-sel');
    if (fig && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); fig.remove(); emit(); return; }
    if (fig) fig.classList.remove('is-sel');
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); openLink(); }
    // Satır içi italik/altı çizili desteklenmez; tarayıcı kısayolları kapatılır.
    if (mod && ['i', 'u'].includes(e.key.toLowerCase())) e.preventDefault();
  };

  const tool = (on: boolean) => `adm-tool ${on ? 'is-on' : ''}`;

  return (
    <div className="ve">
      <div className="ve-bar" role="toolbar" aria-label="Biçimlendirme">
        <select className="ve-select" aria-label="Paragraf biçimi" value={state.list ? 'p' : state.block}
          onMouseDown={saveRange} onChange={(e) => { restoreRange(); setBlock(e.target.value as Block); }}>
          <option value="p">Paragraf</option>
          <option value="h2">Ara başlık (H2)</option>
          <option value="h3">Alt başlık (H3)</option>
        </select>
        <span className="ve-sep" aria-hidden="true" />
        <button type="button" className={tool(state.bold)} aria-pressed={state.bold} title="Kalın (Ctrl+B)" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('bold')}><b>K</b></button>
        <button type="button" className={tool(state.list)} aria-pressed={state.list} title="Madde listesi" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('insertUnorderedList')}>
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="4" cy="5" r="1.6" fill="currentColor" /><circle cx="4" cy="10" r="1.6" fill="currentColor" /><circle cx="4" cy="15" r="1.6" fill="currentColor" /><path d="M8 5h9M8 10h9M8 15h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span className="sr-only">Madde listesi</span>
        </button>
        <button type="button" className={tool(state.link)} aria-pressed={state.link} title="Bağlantı (Ctrl+K)" onMouseDown={(e) => e.preventDefault()} onClick={openLink}>
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5L10 5M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span className="sr-only">Bağlantı</span>
        </button>
        {media && (
          <button type="button" className="adm-tool gap-1.5 !px-3" title="Görsel ekle" onMouseDown={(e) => { e.preventDefault(); saveRange(); }} onClick={() => setMediaOpen(true)}>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="7.5" cy="8" r="1.6" fill="currentColor" /><path d="m3 15 4.5-4.5 3 3 2.5-2.5L17 15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
            Görsel
          </button>
        )}
        <span className="ve-sep" aria-hidden="true" />
        <button type="button" className="adm-tool" title="Geri al (Ctrl+Z)" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('undo')}>
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M7 5 3 9l4 4M3.5 9H12a5 5 0 0 1 0 10h-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="sr-only">Geri al</span>
        </button>
        <button type="button" className="adm-tool" title="Yinele (Ctrl+Y)" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('redo')}>
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="m13 5 4 4-4 4M16.5 9H8a5 5 0 0 0 0 10h2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="sr-only">Yinele</span>
        </button>
      </div>

      {linkOpen && (
        // Sayfadaki yazı formunun içinde olduğu için <form> değil: Enter yazıyı göndermek yerine bağlantıyı uygular.
        <div className="ve-link" role="group" aria-label="Bağlantı ekle" onKeyDown={(e) => {
          if (e.key === 'Enter') applyLink(e);
          if (e.key === 'Escape') { e.preventDefault(); setLinkOpen(false); restoreRange(); }
        }}>
          <label htmlFor="ve-url" className="text-sm font-semibold">Bağlantı adresi</label>
          <input id="ve-url" className="input" autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/iletisim ya da https://…" />
          <button type="button" className="btn btn-dark btn-sm" onClick={applyLink}>Uygula</button>
          {state.link && <button type="button" className="btn btn-line btn-sm" onClick={removeLink}>Kaldır</button>}
          <button type="button" className="btn btn-line btn-sm" onClick={() => { setLinkOpen(false); restoreRange(); }}>Vazgeç</button>
          <p className="hint w-full">Site içi sayfalar için /iletisim gibi yazın; dış siteler yeni sekmede açılır.</p>
        </div>
      )}

      <div ref={ed} className="ve-area post-body prose-lz" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label}
        data-empty={empty || undefined} data-placeholder={placeholder}
        onInput={emit} onPaste={onPaste} onKeyDown={onKey} onKeyUp={refresh} onMouseUp={refresh} onClick={onClick}
        onFocus={() => document.execCommand('defaultParagraphSeparator', false, 'p')} />
      {mediaOpen && media && <MediaDialog images={media} onPick={insertImage} onClose={() => setMediaOpen(false)} />}
    </div>
  );
}
