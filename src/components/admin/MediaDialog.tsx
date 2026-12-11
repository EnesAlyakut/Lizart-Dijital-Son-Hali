'use client';
import { useRef, useState } from 'react';
import { uploadInlineImageAction } from '@/app/yonetim/(panel)/medya/actions';

export type EditorImage = { src: string; w: number | null; h: number | null; alt: string };

/** Yazıya görsel ekleme penceresi: medya kitaplığından seçim ya da bilgisayardan yükleme, ardından açıklama (alt). */
// replace: canlı önizlemede var olan görselin yerine seçim (açıklama alanı yok).
export function MediaDialog({ images, onPick, onClose, replace }: { images: EditorImage[]; onPick: (img: EditorImage) => void; onClose: () => void; replace?: boolean }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [list, setList] = useState(images);
  const [sel, setSel] = useState<EditorImage | null>(null);
  const [alt, setAlt] = useState('');
  const [term, setTerm] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const t = term.trim().toLowerCase();
  const shown = t ? list.filter((i) => (i.src + ' ' + i.alt).toLowerCase().includes(t)) : list;

  const choose = (img: EditorImage) => { setSel(img); setAlt(img.alt); setErr(''); };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true); setErr('');
    const fd = new FormData();
    fd.set('file', file);
    const res = await uploadInlineImageAction(fd).catch(() => ({ error: 'Yükleme başarısız oldu; bağlantınızı kontrol edin.' }));
    setBusy(false);
    if ('error' in res) { setErr(res.error); return; }
    const img = { ...res, alt: '' };
    setList((l) => [img, ...l]);
    choose(img);
  };

  // Önce pencere kapanır: açık modal pencere sayfanın geri kalanını etkisiz kıldığından ekleme editöre ulaşmaz.
  const pick = (img: EditorImage) => { dlg.current?.close(); onPick(img); };
  // Yazıya eklenen görselin açıklaması zorunlu (erişilebilirlik ve Google görselleri); değiştirmede gerekmez.
  const needAlt = !replace && !alt.trim();
  const add = () => { if (sel && !needAlt) pick({ ...sel, alt: alt.trim() }); };

  return (
    <dialog ref={(el) => { dlg.current = el; if (el && !el.open) el.showModal(); }} className="ve-media" aria-labelledby="ve-media-t"
      onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) dlg.current?.close(); }}>
      <div className="grid max-h-[88vh] grid-rows-[auto_auto_minmax(0,1fr)_auto] gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="ve-media-t" className="text-lg">{replace ? 'Görseli değiştir' : 'Görsel ekle'}</h2>
          <button type="button" className="adm-tool" onClick={() => dlg.current?.close()}>Kapat</button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className={`btn btn-dark btn-sm cursor-pointer ${busy ? 'opacity-60' : ''}`}>
            {busy ? 'Yükleniyor…' : 'Bilgisayardan yükle'}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={busy} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          <span className="hint">PNG, JPG ya da WEBP · en fazla 5 MB. Yüklenen görsel Medya’ya da eklenir.</span>
          <input type="search" className="input ml-auto max-w-56" placeholder="Kitaplıkta ara…" aria-label="Kitaplıkta ara" value={term}
            onChange={(e) => setTerm(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
          {err && <p className="w-full text-sm font-semibold text-[#B3261E]" role="alert">{err}</p>}
        </div>
        <ul className="ve-media__grid" aria-label="Medya kitaplığı">
          {shown.map((img) => (
            <li key={img.src}>
              <button type="button" aria-pressed={sel?.src === img.src} onClick={() => choose(img)} onDoubleClick={() => { if (replace || img.alt.trim()) pick({ ...img, alt: img.alt }); else choose(img); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
          {!shown.length && <li className="col-span-full text-sm text-muted">Eşleşen görsel yok.</li>}
        </ul>
        <div className="flex flex-wrap items-end gap-3 border-t border-line pt-4">
          {replace ? <p className="hint flex-1">Seçtiğiniz görsel, eskisinin sitede geçtiği her yere konur.</p> : <div className="field min-w-64 flex-1">
            <label htmlFor="ve-alt">Görsel açıklaması <span className="font-normal text-muted">(ekran okuyucular ve Google için)</span></label>
            <input id="ve-alt" className="input" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="ör. Toplantı masasında web sitesi taslakları"
              disabled={!sel} aria-required="true" aria-describedby="ve-alt-h" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
            <p id="ve-alt-h" className="hint">{sel && needAlt ? 'Eklemek için görselde ne olduğunu kısaca yazın.' : 'Görselde ne olduğunu kısaca anlatın; Google görsellerde de kullanılır.'}</p>
          </div>}
          <button type="button" className="btn btn-dark" disabled={!sel || needAlt} onClick={add}>{replace ? 'Bu görseli kullan' : 'Yazıya ekle'}</button>
        </div>
      </div>
    </dialog>
  );
}
