'use client';
import { useState } from 'react';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { blogMsg } from '@/lib/messages/blog';

// Panoya yazma API'si engelliyse (izin, eski tarayıcı, http) gizli bir metin alanıyla eski yöntem denenir.
function legacyCopy(text: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* desteklenmiyor */ }
  ta.remove();
  return ok;
}

// Yazıyı paylaşma: bağlantıyı kopyala, WhatsApp, LinkedIn, X. Paylaşım bağlantıları yeni sekmede açılır.
export function ShareBar({ url, title, labels }: { url: string; title: string; labels: { share: string; copyLink: string; copied: string } }) {
  const shareOn = pick(useLang(), blogMsg).shareOn;
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  const copy = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch { ok = legacyCopy(url); }
    // Hiçbir yöntem çalışmazsa bağlantı, elle kopyalanabilsin diye seçili hâlde gösterilir.
    if (!ok) { window.prompt(labels.copyLink, url); return; }
    setCopied(true); setTimeout(() => setCopied(false), 2200);
  };
  const links = [
    ['WhatsApp', `https://wa.me/?text=${t}%20${u}`, 'M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2z'],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, 'M6.5 9.5v8M6.5 6.4v.1M10.5 17.5v-4.6c0-1.9 1.2-3.1 2.8-3.1s2.7 1.1 2.7 3.1v4.6M10.5 9.5v8'],
    ['X', `https://x.com/intent/post?url=${u}&text=${t}`, 'M5 5l14 14M19 5L5 19'],
  ] as const;
  return (
    <div className="post-share" role="group" aria-label={labels.share}>
      <span className="post-share__label">{labels.share}</span>
      <button type="button" onClick={copy} className="post-share__btn" aria-label={labels.copyLink} data-done={copied || undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{copied ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2" /></>}</svg>
      </button>
      {links.map(([name, href, d]) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="post-share__btn" aria-label={shareOn(name)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
        </a>
      ))}
      <span className="sr-only" role="status" aria-live="polite">{copied ? labels.copied : ''}</span>
      {copied && <span className="post-share__toast" aria-hidden="true">{labels.copied}</span>}
    </div>
  );
}
