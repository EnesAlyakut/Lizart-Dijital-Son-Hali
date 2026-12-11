'use client';
import { memo, useDeferredValue, useState } from 'react';
import { SaveBar, Badge } from './ui';
import { saveUiTextsAction } from '@/app/yonetim/(panel)/yazilar/actions';

export type UiTextItem = { key: string; tr: string; en: string; defTr: string; defEn: string; updatedAt: string | null };
export type UiTextGroup = { id: string; title: string; items: UiTextItem[] };

const MAX = 2000;
const norm = (s: string) => s.toLocaleLowerCase('tr');
const isChanged = (x: UiTextItem) => x.tr !== x.defTr || x.en !== x.defEn;

// Sık geçen anahtarlar için Türkçe etiketler (grup adından sonraki kısım); listede olmayanlar labelOf ile üretilir.
const LABELS: Record<string, string> = {
  metaTitle: 'Sayfa başlığı (SEO)', metaDescription: 'Sayfa açıklaması (SEO)', metaDesc: 'Sayfa açıklaması (SEO)',
  blogMetaTitle: 'Blog sayfa başlığı (SEO)', blogMetaDesc: 'Blog sayfa açıklaması (SEO)',
  contactMetaTitle: 'İletişim sayfa başlığı (SEO)', contactMetaDesc: 'İletişim sayfa açıklaması (SEO)',
  quoteMetaTitle: 'Teklif sayfa başlığı (SEO)', quoteMetaDesc: 'Teklif sayfa açıklaması (SEO)',
  packagesMetaTitle: 'Paketler sayfa başlığı (SEO)', packagesMetaDesc: 'Paketler sayfa açıklaması (SEO)',
  nfMeta: '404 sayfa başlığı (SEO)', nfTitle: '404 sayfası başlığı', nfText: '404 sayfası metni',
  errTitle: 'Hata sayfası başlığı', errText: 'Hata sayfası metni', retry: 'Tekrar dene düğmesi',
  statSites: 'Sayaç etiketi: yayındaki siteler', statSectors: 'Sayaç etiketi: sektör sayısı', statViews: 'Sayaç etiketi: masaüstü/mobil görünüm',
  title: 'Başlık', lead: 'Giriş metni', home: 'Ana sayfa bağlantısı', closing: 'Kapanış cümlesi', closingTitle: 'Kapanış başlığı', closingText: 'Kapanış metni', closingButton: 'Kapanış düğmesi',
  getQuote: 'Teklif al düğmesi', viewService: 'Hizmeti incele bağlantısı', all: 'Tümü filtresi', contact: 'İletişim',
  email: 'E-posta', phone: 'Telefon', name: 'Ad soyad', services: 'Hizmetler', emptyTitle: 'Boş liste başlığı', emptyText: 'Boş liste metni',
  checkFields: 'Form hatası uyarısı', faqTitle: 'SSS başlığı', processTitle: 'Süreç başlığı', projectsTitle: 'Projeler başlığı',
  privacy: 'Gizlilik politikası bağlantısı', cookies: 'Çerez politikası bağlantısı', terms: 'Hizmet koşulları bağlantısı', kvkk: 'KVKK bağlantısı',
  skip: 'İçeriğe atla bağlantısı', openMenu: 'Menüyü aç', closeMenu: 'Menüyü kapat', legalDraft: 'Yasal sayfa hazırlanıyor notu',
};
const labelFor = (key: string) => LABELS[key.split('.').slice(1).join('.')] ?? labelOf(key);

/** "home.hero.webLabel" → "Hero › web label"; dizi sırası 1'den sayılır. */
function labelOf(key: string) {
  const s = key.split('.').slice(1).map((p) => (/^\d+$/.test(p) ? `${+p + 1}.` : p.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').toLowerCase())).join(' › ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function Field({ id, lang, label, value, def, long, onChange }: { id: string; lang: 'tr' | 'en'; label: string; value: string; def: string; long: boolean; onChange: (v: string) => void }) {
  const name = `${lang}:${id}`, dom = `yz-${lang}-${id}`;
  const showDef = value.trim() !== '' && value !== def;
  const common = { id: dom, name, value, maxLength: MAX, lang, className: 'input', 'aria-describedby': showDef ? `${dom}-d` : undefined, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value) };
  return (
    <div className="field">
      <label htmlFor={dom} className="text-sm">{lang === 'tr' ? 'Türkçe' : 'İngilizce'}<span className="sr-only"> — {label}</span></label>
      {long ? <textarea {...common} rows={Math.min(6, Math.ceil(Math.max(value.length, def.length) / 70) + 1)} className="input min-h-0" /> : <input {...common} type="text" />}
      {showDef && <p id={`${dom}-d`} className="hint break-words">Varsayılan: <span className="text-muted">{def}</span></p>}
      {!value.trim() && <p className="hint">Boş: varsayılan metin gösterilir.</p>}
    </div>
  );
}

const Item = memo(function Item({ it, hidden }: { it: UiTextItem; hidden: boolean }) {
  const [tr, setTr] = useState(it.tr);
  const [en, setEn] = useState(it.en);
  const label = labelFor(it.key);
  const changed = (tr.trim() || it.defTr) !== it.defTr || (en.trim() || it.defEn) !== it.defEn;
  const dirty = tr !== it.tr || en !== it.en;
  const long = Math.max(it.defTr.length, it.defEn.length, tr.length, en.length) > 90 || /\n/.test(tr + en + it.defTr + it.defEn);
  return (
    <li hidden={hidden} className="grid gap-3 border-t border-line px-5 py-4 first:border-t-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold">{label}</p>
          <p className="truncate font-mono text-xs text-muted" title={it.key}>{it.key}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dirty && <Badge tone="dark">Kaydedilmedi</Badge>}
          {changed && !dirty && <Badge tone="green">Değiştirildi</Badge>}
          <button type="button" className="adm-tool" disabled={!changed} onClick={() => { setTr(it.defTr); setEn(it.defEn); }} aria-label={`${label}: varsayılana dön`}>Varsayılana dön</button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field id={it.key} lang="tr" label={label} value={tr} def={it.defTr} long={long} onChange={setTr} />
        <Field id={it.key} lang="en" label={label} value={en} def={it.defEn} long={long} onChange={setEn} />
      </div>
    </li>
  );
});

export function UiTextsEditor({ groups, openGroup }: { groups: UiTextGroup[]; openGroup?: string }) {
  const [query, setQuery] = useState('');
  const [onlyChanged, setOnlyChanged] = useState(false);
  const [open, setOpen] = useState(() => new Set(openGroup ? [openGroup] : []));
  const q = norm(useDeferredValue(query).trim());
  const filtering = !!q || onlyChanged;
  const match = (x: UiTextItem) => (!onlyChanged || isChanged(x)) && (!q || [x.key, x.tr, x.en].some((s) => norm(s).includes(q)));
  const shown = groups.map((g) => new Set(g.items.filter(match).map((x) => x.key)));
  const total = shown.reduce((n, s) => n + s.size, 0);
  const all = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="grid gap-4">
      <div className="sticky top-0 z-20 -mx-1 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line bg-bg/95 px-1 py-3 backdrop-blur" role="search">
        <label htmlFor="yz-ara" className="sr-only">Yazılarda ara</label>
        <input id="yz-ara" type="search" className="input max-w-md flex-1" placeholder="Anahtar, Türkçe ya da İngilizce metinde ara…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="flex min-h-11 items-center gap-2 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-[#93C572]" checked={onlyChanged} onChange={(e) => setOnlyChanged(e.target.checked)} />
          Yalnızca değiştirilenler
        </label>
        <p role="status" aria-live="polite" className="text-sm text-muted tabular-nums">{filtering ? `${total} / ${all} yazı gösteriliyor` : `${all} yazı`}</p>
      </div>

      {filtering && !total && <p className="adm-card text-muted">Bu aramaya uyan yazı yok.</p>}

      {groups.map((g, gi) => {
        const changed = g.items.filter(isChanged).length;
        const n = shown[gi].size;
        return (
          <details key={g.id} className="adm-group" hidden={filtering && !n} open={filtering ? true : open.has(g.id)}
            onToggle={(e) => { if (filtering) return; const on = e.currentTarget.open; setOpen((s) => { const x = new Set(s); if (on) x.add(g.id); else x.delete(g.id); return x; }); }}>
            <summary>
              <span><strong>{g.title}</strong><small>{filtering ? `${n} eşleşme · ` : ''}{g.items.length} yazı{changed ? ` · ${changed} değiştirildi` : ''}</small></span>
              <span className="adm-chevron" aria-hidden="true" />
            </summary>
            <form action={saveUiTextsAction}>
              <input type="hidden" name="group" value={g.id} />
              <ul className="border-t border-line">
                {g.items.map((it) => <Item key={`${it.key}@${it.updatedAt ?? ''}`} it={it} hidden={!shown[gi].has(it.key)} />)}
              </ul>
              <div className="px-5"><SaveBar><button className="btn btn-red btn-sm" type="submit">Bu grubu kaydet</button></SaveBar></div>
            </form>
          </details>
        );
      })}
    </div>
  );
}
