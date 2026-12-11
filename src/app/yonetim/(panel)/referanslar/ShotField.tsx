'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

/** Ekran görüntüsü alanı: listeden seçim ya da yol + doğrudan yükleme. Önizleme seçime göre anında değişir. */
export function ShotField({ name, label, defaultValue, images, phone }: { name: string; label: string; defaultValue: string; images: string[]; phone?: boolean }) {
  const [path, setPath] = useState(defaultValue);
  const [file, setFile] = useState<string | null>(null);
  useEffect(() => () => { if (file) URL.revokeObjectURL(file); }, [file]);
  const src = file ?? (/^\/(img|media)\/[\w./-]+$/.test(path) ? path : '');
  return (
    <div className="field">
      <label htmlFor={`a-${name}`}>{label}</label>
      <div className={`relative overflow-hidden border border-line bg-stone ${phone ? 'aspect-[390/844] max-w-40 rounded-2xl' : 'aspect-[1440/900] rounded-lg'}`}>
        {src
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={src} alt={`${label} önizlemesi`} className="absolute inset-0 h-full w-full object-cover object-top" />
          : <span className="absolute inset-0 grid place-items-center p-2 text-center text-sm text-muted">Görsel seçilmedi</span>}
      </div>
      <input id={`a-${name}`} name={name} list={`dl-${name}`} className="input" value={path} onChange={(e) => setPath(e.target.value)} placeholder="/img/... ya da /media/..." aria-describedby={`a-${name}-h`} />
      <datalist id={`dl-${name}`}>{images.map((i) => <option key={i} value={i} />)}</datalist>
      <label htmlFor={`a-${name}_file`} className="mt-1 text-sm font-semibold">Ya da yeni görsel yükleyin</label>
      <input id={`a-${name}_file`} name={`${name}_file`} type="file" accept="image/png,image/jpeg,image/webp" className="text-sm"
        onChange={(e) => { const f = e.target.files?.[0]; setFile(f ? URL.createObjectURL(f) : null); }} />
      <p id={`a-${name}-h`} className="hint">Yüklenen dosya seçili yolun yerine geçer. PNG, JPG ya da WebP, en fazla 5 MB. Tüm görseller <Link href="/yonetim/medya" className="underline">Medya</Link> sayfasında.</p>
    </div>
  );
}
