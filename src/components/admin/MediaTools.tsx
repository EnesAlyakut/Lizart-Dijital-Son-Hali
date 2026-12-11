'use client';
import { useState } from 'react';

/** Adresi panoya kopyalar; sonucu ekran okuyuculara da bildirir. */
export function CopyButton({ text }: { text: string }) {
  const [msg, setMsg] = useState('');
  return (
    <>
      <button type="button" className="adm-tool" onClick={async () => {
        try { await navigator.clipboard.writeText(new URL(text, location.origin).href); setMsg('Kopyalandı'); } catch { setMsg('Kopyalanamadı; adresi elle seçin.'); }
        setTimeout(() => setMsg(''), 2500);
      }}>Adresi kopyala</button>
      <span role="status" aria-live="polite" className="text-sm font-semibold text-[#3F6B22]">{msg}</span>
    </>
  );
}

/** Silmeden önce onay sorar; yerleşik görsellerde ayrıca uyarır. */
export function MediaDelete({ path, builtin, action }: { path: string; builtin: boolean; action: (fd: FormData) => Promise<void> }) {
  const warn = builtin
    ? `“${path}” sitenin yerleşik görsellerinden biri. Silinirse bu adresi kullanan yerler boş görünür. Yine de kalıcı olarak silinsin mi?`
    : `“${path}” kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`;
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(warn)) e.preventDefault(); }}>
      <input type="hidden" name="path" value={path} />
      <button type="submit" className="btn btn-sm border-[#E8C2BE] text-[#8C1D18] hover:border-[#B3261E] hover:bg-[#FBE9E7]">Görseli sil</button>
    </form>
  );
}
