'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Progress } from '@/lib/translation';
import { status } from '@/lib/translation';
import '@/app/admin-i18n.css';
import { VisualEditor } from './VisualEditor';
import type { EditorImage } from './MediaDialog';

type Lang = 'tr' | 'en';
const LANGS = ['tr', 'en'] as const;
const NOTE = 'Sitenin /en sürümünde görünür. Boş bıraktığınız alanlarda Türkçe metin gösterilir.';

/**
 * Türkçe / English sekmeleri. İki panel de aynı formun içindedir; gizli paneldeki alanlar da gönderilir,
 * böylece tek "Kaydet" iki dili birden kaydeder.
 */
export function LangTabs({ initial = 'tr', progress, tr, en, note = NOTE, className = 'grid gap-6' }: {
  initial?: Lang; progress?: Progress; tr: React.ReactNode; en: React.ReactNode; note?: string; className?: string;
}) {
  const [tab, setTab] = useState<Lang>(initial);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  // Gizli sekmedeki zorunlu alan boşsa tarayıcı uyarıyı gösteremez; gönderim sırasında o sekmeyi hemen açarız.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onInvalid = (e: Event) => {
      const t = e.target as Element;
      const panel = t.closest<HTMLElement>('[data-lang]');
      if (panel?.hidden && panel.parentElement === el) flushSync(() => setTab(panel.dataset.lang as Lang));
      const d = t.closest('details');
      if (d && !d.open && el.contains(d)) d.open = true;
    };
    el.addEventListener('invalid', onInvalid, true);
    return () => el.removeEventListener('invalid', onInvalid, true);
  }, []);

  // Kaydetmeden sonra sayfa ?ok=/?hata= ile yeniden açılır ve ?dil kaybolur; son açık sekme bu oturumda hatırlanır.
  // Anahtar: sayfa yolu + sayfadaki kaçıncı sekme grubu olduğu (useId, bildirim eklenince değiştiği için kullanılmaz).
  const keyRef = useRef('');
  const keyOf = () => {
    if (!keyRef.current && root.current) keyRef.current = `adm-tab:${location.pathname}:${[...document.querySelectorAll('.adm-lang')].indexOf(root.current)}`;
    return keyRef.current;
  };
  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search);
      // Sunucu çizimi her zaman varsayılan sekmeyle eşleşmeli; sessionStorage ancak hidrasyondan sonra okunabilir.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hidrasyon sonrası tek seferlik okuma
      if (!q.has('dil') && (q.has('ok') || q.has('hata')) && sessionStorage.getItem(keyOf()) === 'en') setTab('en');
    } catch { /* depolama kapalıysa varsayılan sekme kalır */ }
  }, []);
  const first = useRef(true);
  useEffect(() => {
    try {
      // Kaydetme sonrası ilk çizimde kayıtlı tercihi ezme; ?dil=en ile açılışta ise tercihi hemen kaydet.
      if (first.current) { first.current = false; const q = new URLSearchParams(location.search); if (q.has('ok') || q.has('hata')) return; }
      sessionStorage.setItem(keyOf(), tab);
    } catch { /* yok say */ }
  }, [tab]);

  const go = (l: Lang) => { setTab(l); btns.current[LANGS.indexOf(l)]?.focus(); };
  const onKey = (e: React.KeyboardEvent) => {
    const next = ({ ArrowLeft: tab === 'tr' ? 'en' : 'tr', ArrowRight: tab === 'tr' ? 'en' : 'tr', Home: 'tr', End: 'en' } as Record<string, Lang>)[e.key];
    if (next) { e.preventDefault(); go(next); }
  };
  const p = progress && progress.total > 0 ? progress : null;

  return (
    <div ref={root} className="adm-lang">
      <div role="tablist" aria-label="İçerik dili" className="adm-lang-tabs" data-active={tab} onKeyDown={onKey}>
        {LANGS.map((l, i) => (
          <button key={l} ref={(b) => { btns.current[i] = b; }} type="button" role="tab" id={`${id}${l}-t`} aria-controls={`${id}${l}`}
            aria-selected={tab === l} tabIndex={tab === l ? 0 : -1} onClick={() => setTab(l)}>
            {l === 'tr' ? 'Türkçe' : (
              <>
                English
                {p && <>
                  <span className="adm-lang-ring" data-s={status(p)} style={{ ['--p' as string]: (p.done / p.total) * 100 }} aria-hidden="true" />
                  <span className="adm-lang-count"><span aria-hidden="true">· </span>{p.done}/{p.total}<span className="sr-only"> alan çevrildi</span></span>
                </>}
              </>
            )}
          </button>
        ))}
        <span className="adm-lang-bar" aria-hidden="true" />
      </div>
      {LANGS.map((l) => (
        <div key={l} role="tabpanel" id={`${id}${l}`} aria-labelledby={`${id}${l}-t`} data-lang={l} hidden={tab !== l} className={`adm-lang-panel ${className}`}>
          {l === 'en' && note && <p className="adm-lang-note">{note}</p>}
          {l === 'tr' ? tr : en}
        </div>
      ))}
    </div>
  );
}

/**
 * İngilizce alan: üstünde Türkçe aslı (salt okunur, uzunsa kısaltılmış) ve boş alana "Türkçeden kopyala" düğmesi.
 * Kopyalama formdaki Türkçe alanın güncel değerini (ad: "en_" öneki olmadan) alır; yoksa `tr` değerini kullanır.
 */
export function EnField({ name, label, tr, defaultValue, hint, rows, rich, media }: {
  name: string; label: string; tr?: string | null; defaultValue?: string | null; hint?: string; rows?: number;
  rich?: boolean; media?: EditorImage[]; // rich: WordPress'teki gibi görsel yazı alanı (blog metni)
}) {
  const id = useId();
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const [empty, setEmpty] = useState(!defaultValue?.trim());
  const [open, setOpen] = useState(false);
  const [richVal, setRichVal] = useState(defaultValue ?? '');
  const [richKey, setRichKey] = useState(0); // kopyalamadan sonra görsel alan yeni metinle yeniden kurulur
  const src = tr?.trim() ?? '';
  const long = src.length > 160 || src.split('\n').length > 2;

  const copy = () => {
    const el = ref.current;
    if (!el || el.value.trim()) return;
    const live = el.form?.elements.namedItem(name.replace(/^en_/, ''));
    const cur = live instanceof HTMLInputElement || live instanceof HTMLTextAreaElement || live instanceof HTMLSelectElement ? live.value.trim() : '';
    el.value = cur || src;
    setEmpty(!el.value.trim());
    if (rich) { setRichVal(el.value); setRichKey((k) => k + 1); } else el.focus();
  };

  const desc = [src && `${id}tr`, hint && `${id}h`].filter(Boolean).join(' ') || undefined;
  const props = { id, ref, name, className: 'input', defaultValue: defaultValue ?? '', 'aria-describedby': desc, onInput: () => setEmpty(!ref.current?.value.trim()) };

  return (
    <div className="field">
      <div className="adm-en-head">
        <label htmlFor={id}>{label}</label>
        {src && (
          <button type="button" className="adm-en-copy" onClick={copy} disabled={!empty} aria-label={`${label}: Türkçeden kopyala`}
            title={empty ? 'Türkçe metni bu alana kopyalar' : 'Alan dolu. Kopyalamak için önce boşaltın.'}>Türkçeden kopyala</button>
        )}
      </div>
      {src ? (
        <div className="adm-tr">
          <span className="adm-tr-tag" aria-hidden="true">TR</span>
          <div className="adm-tr-body">
            <p id={`${id}tr`} className={`adm-tr-text ${long && !open ? 'adm-tr-text--clamp' : ''}`}><span className="sr-only">Türkçesi: </span>{src}</p>
            {long && <button type="button" className="adm-tr-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Kısalt' : 'Tamamını göster'}</button>}
          </div>
        </div>
      ) : <p className="adm-tr adm-tr--none">Türkçesi boş</p>}
      {rich ? (
        <>
          <textarea ref={ref} name={name} value={richVal} readOnly hidden aria-hidden="true" />
          <VisualEditor key={richKey} value={richVal} media={media} label={`${label} (İngilizce)`}
            onChange={(md) => { setRichVal(md); setEmpty(!md.trim()); }} placeholder="Write the English text here, or copy the Turkish version first." />
        </>
      ) : rows ? <textarea {...props} rows={rows} /> : <input {...props} />}
      {hint && <p id={`${id}h`} className="hint">{hint}</p>}
    </div>
  );
}
