'use client';
import { useMemo, useRef, useState } from 'react';
import { RichText } from '@/components/ui/RichText';
import { VisualEditor } from './VisualEditor';
import type { EditorImage } from './MediaDialog';
import { textOnly } from '@/lib/format';
import '@/app/post.css';
import { slugify } from '@/lib/format';

type Init = { title: string; slug: string; excerpt: string; body: string; seoTitle: string; seoDescription: string; focusKeyword: string; siteUrl: string; category?: string };
const COPY = ['title', 'excerpt', 'body', 'seoTitle', 'seoDescription', 'focusKeyword'] as const;

const norm = (s: string) => s.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const count = (hay: string, needle: string) => (needle ? hay.split(needle).length - 1 : 0);

/**
 * Blog yazı editörü: araç çubuğu, canlı önizleme ve SEO kontrol listesi.
 * en: İngilizce sürüm. Aynı editör, alan adları "en_" önekiyle; adres (kısa ad) Türkçe sürümle ortaktır.
 */
export function BlogEditor({ init, media, en = false }: { init: Init; media?: EditorImage[]; en?: boolean }) {
  const [v, setV] = useState(init);
  const [veKey, setVeKey] = useState(0); // kopyalamadan sonra görsel alan yeni metinle yeniden kurulur
  const n = (k: string) => (en ? `en_${k}` : k);   // form alan adı
  const i = (k: string) => (en ? `be-${k}` : `b-${k}`); // öğe kimliği (iki editör aynı sayfada)
  // Türkçe sekmedeki güncel değerleri bu editöre kopyalar; ardından yalnızca çevirmek yeterli.
  const copyTr = (form: HTMLFormElement | null) => {
    const val = (k: string) => { const el = form?.elements.namedItem(k); return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : ''; };
    setV((x) => ({ ...x, ...Object.fromEntries(COPY.map((k) => [k, val(k)])) }));
    setVeKey((k) => k + 1);
  };
  const filled = COPY.some((k) => v[k].trim());
  // Görsel: WordPress'teki gibi biçimli yazım; Metin: işaretli yazım (## başlık, **kalın**). İkisi aynı metni düzenler.
  const [tab, setTab] = useState<'gorsel' | 'metin' | 'onizle'>('gorsel');
  const ta = useRef<HTMLTextAreaElement>(null);
  const set = (k: keyof Init) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((x) => ({ ...x, [k]: e.target.value }));

  // Seçili metni biçimlendirir ya da imlecin bulunduğu satıra önek ekler.
  const insert = (kind: 'h2' | 'h3' | 'li' | 'b' | 'link') => {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const sel = value.slice(a, b);
    let next: string, caret: number;
    if (kind === 'b' || kind === 'link') {
      const text = sel || (kind === 'b' ? 'kalın yazı' : 'bağlantı metni');
      const wrapped = kind === 'b' ? `**${text}**` : `[${text}](/iletisim)`;
      next = value.slice(0, a) + wrapped + value.slice(b);
      caret = a + wrapped.length;
    } else {
      const lineStart = value.lastIndexOf('\n', a - 1) + 1;
      const prefix = kind === 'h2' ? '## ' : kind === 'h3' ? '### ' : '- ';
      const line = value.slice(lineStart).replace(/^(#{2,3} |[-*] )/, '');
      next = value.slice(0, lineStart) + prefix + line;
      caret = lineStart + prefix.length + (a - lineStart);
    }
    setV((x) => ({ ...x, body: next }));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(caret, caret); });
  };

  const seo = useMemo(() => {
    const kw = norm(v.focusKeyword);
    const title = v.seoTitle || v.title;
    const desc = v.seoDescription || v.excerpt;
    const text = norm(textOnly(v.body).replace(/^#{2,3} |^[-*] /gm, '').replace(/\*\*|\[|\]\([^)]*\)/g, ''));
    const words = text ? text.split(' ').length : 0;
    const firstPara = norm(textOnly(v.body).split('\n').find((l) => l.trim() && !/^#{2,3} |^[-*] /.test(l.trim())) || '');
    const h2 = (v.body.match(/^## /gm) || []).length;
    const density = kw && words ? (count(text, kw) * kw.split(' ').length * 100) / words : 0;
    const slug = slugify(v.slug || v.title);
    const checks: [boolean, string][] = [
      [!!kw, 'Odak anahtar kelime belirlendi'],
      [!!kw && norm(title).includes(kw), 'SEO başlığında anahtar kelime geçiyor'],
      [title.length >= 30 && title.length <= 60, `SEO başlığı 30–60 karakter (${title.length})`],
      [desc.length >= 120 && desc.length <= 160, `Açıklama 120–160 karakter (${desc.length})`],
      [!!kw && norm(desc).includes(kw), 'Açıklamada anahtar kelime geçiyor'],
      [!!kw && slug.includes(slugify(kw)), 'URL’de anahtar kelime geçiyor'],
      [words >= 300, `İçerik en az 300 kelime (${words})`],
      [!!kw && firstPara.includes(kw), 'İlk paragrafta anahtar kelime geçiyor'],
      [h2 >= 2, `En az 2 ara başlık (H2) var (${h2})`],
      [density >= 0.5 && density <= 2.5, `Anahtar kelime yoğunluğu %0,5–2,5 (%${density.toFixed(1).replace('.', ',')})`],
      [/\]\(\/[^)]*\)/.test(v.body), 'Site içi bir bağlantı eklendi'],
      [v.excerpt.length >= 50, 'Özet yazıldı'],
    ];
    const score = Math.round((checks.filter(([ok]) => ok).length / checks.length) * 100);
    return { checks, score, slug, title, desc, words };
  }, [v]);

  const tone = seo.score >= 80 ? '#3E7A2A' : seo.score >= 50 ? '#B8860B' : '#B3261E';

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      <section className="adm-card grid gap-4">
        {en && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#EEF4E6] px-4 py-3">
            <p className="text-sm text-ink-2">{filled ? 'İngilizce sürüm. Başlık ve metin doluysa yazı İngilizce sitede (/en) de yayımlanır.' : 'İngilizce sürüm boş: yazı yalnızca Türkçe sitede görünür. Doldurursanız İngilizce sitede de yayımlanır.'}</p>
            <button type="button" className="adm-tool" disabled={filled} title={filled ? 'Alanlar dolu. Kopyalamak için önce boşaltın.' : 'Türkçe sekmedeki başlık, özet, metin ve SEO alanlarını buraya kopyalar'} onClick={(e) => copyTr(e.currentTarget.form)}>Türkçeden kopyala</button>
          </div>
        )}
        <div className="field"><label htmlFor={i('title')}>Başlık</label><input id={i('title')} name={n('title')} className="input text-lg font-bold" value={v.title} onChange={set('title')} required={!en} /></div>
        <div className="field"><label htmlFor={i('slug')}>URL (kısa ad)</label>
          <div className="flex items-center gap-2"><span className="hint shrink-0">{en ? '/en/blog/' : '/blog/'}</span><input id={i('slug')} name={n('slug')} className="input" value={v.slug} onChange={set('slug')} placeholder={slugify(v.title)} /></div>
          {en && <p className="hint">Boş bırakırsanız İngilizce başlıktan oluşur. Türkçe adresle gelen ziyaretçi bu adrese yönlendirilir.</p>}
        </div>
        <div className="field"><label htmlFor={i('excerpt')}>Özet <span className="font-normal text-muted">(listede ve paylaşımlarda görünür)</span></label><textarea id={i('excerpt')} name={n('excerpt')} rows={2} className="input" value={v.excerpt} onChange={set('excerpt')} /></div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <div className="flex rounded-full bg-stone p-1" role="tablist" aria-label="Editör görünümü">
            {(['gorsel', 'metin', 'onizle'] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-9 rounded-full px-4 text-sm font-bold ${tab === t ? 'bg-paper shadow-sm' : ''}`}>{t === 'gorsel' ? 'Görsel' : t === 'metin' ? 'Metin' : 'Önizle'}</button>
            ))}
          </div>
          {tab === 'metin' && (
            <div className="flex flex-wrap gap-1" role="toolbar" aria-label="Biçimlendirme">
              <button type="button" className="adm-tool" onClick={() => insert('h2')} title="Ara başlık">H2</button>
              <button type="button" className="adm-tool" onClick={() => insert('h3')} title="Alt başlık">H3</button>
              <button type="button" className="adm-tool" onClick={() => insert('li')} title="Madde">• Liste</button>
              <button type="button" className="adm-tool font-extrabold" onClick={() => insert('b')} title="Kalın">K</button>
              <button type="button" className="adm-tool" onClick={() => insert('link')} title="Bağlantı">Bağlantı</button>
            </div>
          )}
          <span className="ml-auto text-sm text-muted">{seo.words} kelime · ~{Math.max(1, Math.round(seo.words / 200))} dk okuma</span>
        </div>
        <textarea ref={ta} name={n('body')} rows={22} value={v.body} onChange={set('body')} hidden={tab !== 'metin'} aria-label="Yazı metni"
          className="input min-h-[420px] font-[ui-monospace,Consolas,monospace] text-[0.95rem] leading-relaxed"
          placeholder={'Giriş paragrafı…\n\n## Ara başlık\nParagraf metni. **Kalın** yazı ve [bağlantı](/iletisim) ekleyebilirsiniz.\n\n- Madde 1\n- Madde 2'} />
        {tab === 'gorsel' && <VisualEditor key={veKey} media={media} value={v.body} onChange={(body) => setV((x) => ({ ...x, body }))} placeholder="Yazmaya başlayın… Ara başlık için üstteki menüden “Ara başlık (H2)” seçin." />}
        <p className="hint mt-2">Ara başlıklar (H2) sitede yazının solundaki “Bu yazıda” içindekiler listesini otomatik oluşturur (en az 2 ara başlık gerekir). Word ya da başka bir siteden yapıştırdığınız metnin başlık, kalın, liste ve bağlantıları korunur.</p>
        {tab === 'onizle' && (
          // Sitedeki blog yazısı sayfasıyla aynı tipografi: yazarken sitedeki görünümü gösterir.
          <article className="min-h-[420px] rounded-xl border border-line bg-paper px-6 py-8 [animation:adm-in_.35s_var(--ease-out-soft)_both]">
            <h1 className="post-title mx-auto max-w-[42rem] !mt-0 text-center !text-[clamp(1.8rem,3vw,2.6rem)]">{v.title || 'Başlıksız yazı'}</h1>
            {v.excerpt && <p className="post-lead mx-auto max-w-[42rem] text-center">{v.excerpt}</p>}
            <div className="post-body prose-lz mt-8">{v.body ? <RichText body={v.body} /> : <p className="text-muted">Henüz metin yok.</p>}</div>
          </article>
        )}
      </section>

      <aside className="grid gap-4 xl:sticky xl:top-6">
        <section className="adm-card">
          <div className="flex items-center gap-4">
            <div className="adm-score" style={{ ['--p' as string]: seo.score, ['--c' as string]: tone }} role="img" aria-label={`SEO puanı 100 üzerinden ${seo.score}`}><span>{seo.score}</span></div>
            <div><h2 className="text-lg">SEO kontrolü</h2><p className="text-sm text-muted">Yazdıkça güncellenir. Yeşil maddeler tamam.</p></div>
          </div>
          <ul className="mt-4 grid gap-1.5 text-[0.9rem]">
            {seo.checks.map(([ok, label], i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors ${ok ? 'bg-[#DDEFD2] text-[#2F5E1E]' : 'bg-stone text-muted'}`} aria-hidden="true">{ok ? '✓' : '·'}</span>
                <span className={ok ? '' : 'text-ink-2'}>{label}</span>
                <span className="sr-only">{ok ? 'tamam' : 'eksik'}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="adm-card grid gap-4">
          {en && <div className="field"><label htmlFor="be-cat">Kategori adı</label><input id="be-cat" name="en_category" className="input" maxLength={60} defaultValue={init.category ?? ''} placeholder="ör. Web design" /><p className="hint">Boşsa kategori adının hazır İngilizcesi kullanılır.</p></div>}
          <div className="field"><label htmlFor={i('kw')}>Odak anahtar kelime</label><input id={i('kw')} name={n('focusKeyword')} className="input" value={v.focusKeyword} onChange={set('focusKeyword')} placeholder="ör. web sitesi yaptırmak" /></div>
          <div className="field"><label htmlFor={i('st')}>SEO başlığı <span className="font-normal text-muted">({seo.title.length}/60)</span></label><input id={i('st')} name={n('seoTitle')} className="input" maxLength={70} value={v.seoTitle} onChange={set('seoTitle')} placeholder={v.title} /></div>
          <div className="field"><label htmlFor={i('sd')}>Meta açıklama <span className="font-normal text-muted">({seo.desc.length}/160)</span></label><textarea id={i('sd')} name={n('seoDescription')} rows={3} maxLength={170} className="input" value={v.seoDescription} onChange={set('seoDescription')} placeholder={v.excerpt} /></div>
          <div>
            <p className="mb-2 text-sm font-semibold">Google’da görünümü</p>
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="truncate text-[0.8rem] text-[#4D5156]">{init.siteUrl.replace(/^https?:\/\//, '')}{en ? ' › en' : ''} › blog › {seo.slug || '…'}</p>
              <p className="mt-1 line-clamp-1 text-[1.05rem] text-[#1A0DAB]">{seo.title || 'Başlık'} | Lizart Dijital</p>
              <p className="mt-1 line-clamp-2 text-[0.85rem] text-[#4D5156]">{seo.desc || 'Açıklama yazın; boşsa özet kullanılır.'}</p>
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}
