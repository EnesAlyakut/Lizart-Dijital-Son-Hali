'use client';
import { useRef, useState, useSyncExternalStore } from 'react';
import { uploadInlineImageAction } from '@/app/yonetim/(panel)/medya/actions';

const noop = () => () => {};
const isLocal = (v: string) => /^\/(img|media)\/[\w./-]+$/.test(v) || v === '/og.png';

/**
 * Görsel alanı: büyük önizleme kartı, "Görsel seç / Kaldır" düğmeleri ve isteğe bağlı adres kutusu.
 * JS yokken düz metin kutusu görünür. Seçim, kutunun değerini değiştirip "input" olayı yayar; formu dinleyen bileşenler de haberdar olur.
 */
export function ImagePicker({ id, name, defaultValue, images, list }: { id: string; name: string; defaultValue: string; images: string[]; list: string }) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [all, setAll] = useState(images);
  const [term, setTerm] = useState('');
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const t = term.trim().toLowerCase();
  const shown = t ? all.filter((i) => i.toLowerCase().includes(t)) : all;

  const set = (v: string) => {
    const el = input.current!;
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    setValue(v);
  };
  const choose = (v: string) => { set(v); dialog.current?.close(); };

  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true); setErr('');
    const fd = new FormData();
    fd.set('file', file);
    const res = await uploadInlineImageAction(fd).catch(() => ({ error: 'Yükleme başarısız oldu; bağlantınızı kontrol edin.' }));
    setBusy(false);
    if ('error' in res) { setErr(res.error); return; }
    setAll((l) => [res.src, ...l]);
    choose(res.src);
  };

  const file = value.split('/').pop();
  const field = (
    <input ref={input} id={id} name={name} list={list} className="input" defaultValue={defaultValue} placeholder="/img/foto/... ya da /media/..."
      hidden={hydrated && !edit} onInput={(e) => setValue(e.currentTarget.value)} />
  );
  if (!hydrated) return field;

  return (
    <div className="imgf">
      <button type="button" className="imgf-preview" onClick={() => dialog.current?.showModal()} aria-label={value ? `Görseli değiştir (şu an: ${file})` : 'Görsel seç'}>
        {isLocal(value)
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={value} alt="" />
          : (
            <span className="imgf-empty">
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="9" cy="10" r="1.8" fill="currentColor" /><path d="m4 18 5-5 3.5 3.5L15 14l5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
              {value ? 'Önizleme yok' : 'Görsel seçilmedi'}
            </span>
          )}
      </button>
      <div className="imgf-row">
        <button type="button" className="adm-tool" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>{value ? 'Değiştir' : 'Görsel seç'}</button>
        {value && <button type="button" className="adm-tool" onClick={() => set('')}>Kaldır</button>}
        <button type="button" className="imgf-edit" aria-expanded={edit} aria-controls={id} onClick={() => { setEdit(!edit); if (!edit) requestAnimationFrame(() => input.current?.focus()); }}>
          {edit ? 'Adresi gizle' : 'Adresi düzenle'}
        </button>
      </div>
      {value && !edit && <p className="imgf-name" title={value}>{file}</p>}
      {field}

      <dialog ref={dialog} aria-labelledby={`${id}-dlg`} className="ve-media" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="grid max-h-[88vh] grid-rows-[auto_auto_minmax(0,1fr)] gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id={`${id}-dlg`} className="text-lg">Görsel seçin</h2>
            <button type="button" className="adm-tool" onClick={() => dialog.current?.close()}>Kapat</button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className={`btn btn-dark btn-sm cursor-pointer ${busy ? 'opacity-60' : ''}`}>
              {busy ? 'Yükleniyor…' : 'Bilgisayardan yükle'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
            </label>
            <span className="hint">PNG, JPG ya da WEBP · en fazla 5 MB</span>
            <label htmlFor={`${id}-q`} className="sr-only">Görsel ara</label>
            <input id={`${id}-q`} type="search" className="input ml-auto max-w-56" placeholder="Kitaplıkta ara…" value={term}
              onChange={(e) => setTerm(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); /* dış formu göndermesin */ }} />
            {err && <p className="w-full text-sm font-semibold text-[#B3261E]" role="alert">{err}</p>}
          </div>
          <ul className="ve-media__grid">
            {shown.map((src) => (
              <li key={src}>
                <button type="button" onClick={() => choose(src)} aria-pressed={src === value} title={src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={src.split('/').pop()} loading="lazy" decoding="async" />
                </button>
              </li>
            ))}
            {shown.length === 0 && <li className="col-span-full text-sm text-muted">Eşleşen görsel yok.</li>}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
