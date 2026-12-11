'use client';
import Link from '@/components/i18n/Link';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useLang } from '@/components/i18n/useLang';
import { pick, type Lang } from '@/lib/i18n';
import { assistantMsg } from '@/lib/messages/common';
import type { AssistantContact } from './Assistant';

// Lizart Asistan sohbet paneli (düğmesi Assistant.tsx'te; bu parça ilk açılışta yüklenir).
// Sık sorulan sorulara anında, kural tabanlı otomatik yanıt verir.
// shortcut: anahtar kelime eşleştirir, serbest sohbet anlamaz; yapay zekâ için bir API anahtarı ve sunucu uç noktası gerekir.
type L = { label: string; href: string };
type Msg = { role: 'bot' | 'user'; text: string; links?: L[] };
type Intent = { id: string; keys: string[]; answer: string; links?: L[] };

const svc = (slug: string, label: string): L => ({ label, href: `/hizmetler/${slug}` });
const quote: L = { label: 'Teklif formu', href: '/teklif-al' };

const INTENTS: Intent[] = [
  { id: 'hizmetler', keys: ['hangi hizmet', 'neler yapiyorsunuz', 'hizmetleriniz', 'ne is yapiyorsunuz'], answer: 'Web ve e-ticaret, SEO, Meta reklam yönetimi, video çekimi, video kurgu, grafik tasarım ve mobil uygulama alanlarında çalışıyoruz. İsterseniz birini, isterseniz birkaçını tek planda alabilirsiniz.', links: [{ label: 'Tüm hizmetler', href: '/hizmetler' }, quote] },
  { id: 'selam', keys: ['merhaba', 'selam', 'iyi gunler', 'gunaydin', 'iyi aksamlar'], answer: 'Merhaba! Hizmetlerimiz, süreç, teklif ya da paketler hakkında sorunuzu yazabilirsiniz.' },
  { id: 'web', keys: ['web', 'site', 'internet sitesi', 'e ticaret', 'eticaret', 'magaza', 'landing', 'domain', 'hosting'], answer: 'Kurumsal web siteleri ve e-ticaret mağazaları için mobil uyumlu tasarım ve geliştirme hizmeti sunuyoruz. İçerik yönetimi, entegrasyonlar ve teslim kapsamı proje ihtiyacına göre belirlenir.', links: [svc('web-ve-e-ticaret', 'Web ve E-Ticaret'), quote] },
  { id: 'seo', keys: ['seo', 'google', 'arama', 'siralama', 'ilk sayfa', 'organik', 'isletme profili'], answer: 'SEO; teknik altyapı, içerik ve arama görünürlüğünü birlikte ele alır. Hedefler ve raporlama kapsamı proje öncesinde netleştirilir; belirli bir sıralama garanti edilemez.', links: [svc('seo', 'SEO'), quote] },
  { id: 'reklam', keys: ['reklam', 'instagram', 'facebook', 'meta', 'sosyal medya', 'kampanya', 'sponsorlu'], answer: 'Meta, Instagram ve Facebook reklamlarınızı kuruyor, görsellerini hazırlıyor ve düzenli olarak iyileştiriyoruz. Reklam bütçesi doğrudan sizin hesabınızdan ödenir.', links: [svc('meta-reklam-yonetimi', 'Meta Reklam Yönetimi'), quote] },
  { id: 'video', keys: ['video', 'cekim', 'tanitim filmi', 'film', 'produksiyon', 'kamera', 'drone'], answer: 'Tanıtım filmi, ürün ve mekân çekimi ile sosyal medya videoları hazırlıyoruz. Çekim planı, kullanılacak formatlar ve teslimler ihtiyacınıza göre belirlenir.', links: [svc('video-cekimi', 'Video Çekimi'), quote] },
  { id: 'kurgu', keys: ['kurgu', 'video kurgu', 'video edit', 'edit', 'montaj', 'reels', 'shorts', 'tiktok', 'youtube', 'altyazi'], answer: 'Elinizdeki görüntüleri kurgu, renk, altyazı ve ses düzenlemeleriyle yayına hazırlıyoruz. Görüntülerinizi ve istediğiniz yayın formatını paylaşarak başlayabilirsiniz.', links: [svc('video-kurgu', 'Video Kurgu'), quote] },
  { id: 'grafik', keys: ['brosur', 'afis', 'katalog', 'kartvizit', 'baski', 'menu', 'poster', 'logo', 'grafik', 'gorsel tasarim'], answer: 'Broşür, afiş, katalog, kartvizit ve sosyal medya görsellerini baskıya ve paylaşıma hazır dosyalarla teslim ediyoruz.', links: [svc('grafik-tasarim', 'Grafik Tasarım'), quote] },
  { id: 'mobil', keys: ['uygulama', 'mobil', 'ios', 'android', 'app store', 'google play'], answer: 'iOS ve Android uygulamalarını prototipten mağaza yayınına kadar tasarlıyor ve geliştiriyoruz.', links: [svc('mobil-uygulama', 'Mobil Uygulama'), quote] },
  { id: 'fiyat', keys: ['fiyat', 'ucret', 'kac para', 'ne kadar', 'butce', 'paket', 'maliyet', 'tl'], answer: 'Fiyat işin kapsamına göre belirlenir. Paketleri inceleyebilir ya da ihtiyacınızı teklif formunda paylaşabilirsiniz; teklif almak ücretsizdir.', links: [{ label: 'Paketler', href: '/paketler' }, quote] },
  { id: 'sure', keys: ['sure', 'ne zaman', 'kac gun', 'hafta', 'teslim', 'acil'], answer: 'Teslim süresi işin kapsamına göre değişir. Net tarihleri teklifte, iş takvimiyle birlikte yazılı olarak paylaşıyoruz.' },
  { id: 'surec', keys: ['surec', 'nasil calis', 'adim', 'revize', 'revizyon', 'onay'], answer: 'Tanışma ve ihtiyaç analiziyle başlıyor, strateji ve planla devam ediyor, tasarım ve üretimi onayınızla yürütüyor, yayından sonra ölçüp geliştiriyoruz. Revize hakları teklifte yazılıdır.' },
  { id: 'sahiplik', keys: ['hesap', 'sahip', 'kaynak kod', 'alan adi', 'dosyalar', 'kimin'], answer: 'Hesap erişimleri, kaynak dosyalar, kod teslimi ve kullanım hakları hizmetin kapsamına göre yazılı teklifte netleştirilir. Özel bir beklentiniz varsa teklif formunda belirtin.', links: [quote] },
  { id: 'iletisim', keys: ['telefon', 'numara', 'iletisim', 'ulas', 'mail', 'e posta', 'eposta', 'adres', 'nerede'], answer: 'İletişim sayfasındaki formdan bize yazabilirsiniz; en kısa sürede dönüş yaparız.', links: [{ label: 'İletişim', href: '/iletisim' }] },
  { id: 'teklif', keys: ['teklif', 'baslamak', 'proje', 'gorusme', 'randevu', 'calismak istiyorum'], answer: 'Teklif formunda ihtiyacınızı kısaca anlatmanız yeterli. Kapsamı birlikte netleştirip yazılı teklif hazırlıyoruz.', links: [quote] },
  { id: 'insan', keys: ['canli', 'temsilci', 'insan', 'yetkili', 'biriyle', 'konusmak'], answer: 'Tabii. Ekibimize iletmek için aşağıdaki bağlantıyı kullanabilirsiniz.' },
  { id: 'tesekkur', keys: ['tesekkur', 'sagol', 'tamam', 'harika'], answer: 'Rica ederim! Başka bir sorunuz olursa buradayım.' },
];

// İngilizce sürüm: İngilizce anahtar kelimelerle eşleşir, İngilizce yanıt verir (bağlantılar /en önekini Link ile alır).
const quoteEn: L = { label: 'Quote form', href: '/teklif-al' };
const INTENTS_EN: Intent[] = [
  { id: 'hizmetler', keys: ['what services', 'what do you do', 'your services', 'services do you', 'what do you offer', 'services'], answer: 'We work across web and e-commerce, SEO, Meta ads management, video shooting, video editing, graphic design and mobile apps. You can choose just one or combine several in a single plan.', links: [{ label: 'All services', href: '/hizmetler' }, quoteEn] },
  { id: 'selam', keys: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'], answer: 'Hello! Feel free to ask about our services, process, quotes or packages.' },
  { id: 'web', keys: ['web', 'website', 'site', 'e commerce', 'ecommerce', 'online store', 'shop', 'landing', 'domain', 'hosting'], answer: 'We offer mobile-friendly design and development for corporate websites and e-commerce stores. Content management, integrations and the delivery scope are defined according to each project’s needs.', links: [svc('web-ve-e-ticaret', 'Web and E-Commerce'), quoteEn] },
  { id: 'seo', keys: ['seo', 'google', 'search', 'ranking', 'first page', 'organic', 'business profile'], answer: 'SEO covers technical foundations, content and search visibility together. Goals and reporting scope are agreed before the project starts; no specific ranking can be guaranteed.', links: [svc('seo', 'SEO'), quoteEn] },
  { id: 'reklam', keys: ['ads', 'advert', 'instagram', 'facebook', 'meta', 'social media', 'campaign', 'sponsored'], answer: 'We set up your Meta, Instagram and Facebook ads, prepare the creatives and optimize them on a regular basis. The ad budget is paid directly from your own account.', links: [svc('meta-reklam-yonetimi', 'Meta Ads Management'), quoteEn] },
  { id: 'video', keys: ['video', 'shoot', 'promotional film', 'promo film', 'film', 'production', 'camera', 'drone'], answer: 'We produce promotional films, product and venue shoots, and social media videos. The shooting plan, formats and deliverables are tailored to your needs.', links: [svc('video-cekimi', 'Video Shooting'), quoteEn] },
  { id: 'kurgu', keys: ['editing', 'video editing', 'video edit', 'edit', 'montage', 'reels', 'shorts', 'tiktok', 'youtube', 'subtitle'], answer: 'We get your existing footage ready to publish with editing, color, subtitles and sound adjustments. You can start by sharing your footage and the publishing format you want.', links: [svc('video-kurgu', 'Video Editing'), quoteEn] },
  { id: 'grafik', keys: ['brochure', 'poster', 'catalog', 'business card', 'print', 'menu', 'logo', 'graphic', 'visual design'], answer: 'We deliver brochures, posters, catalogs, business cards and social media visuals as print-ready and share-ready files.', links: [svc('grafik-tasarim', 'Graphic Design'), quoteEn] },
  { id: 'mobil', keys: ['app', 'application', 'mobile', 'ios', 'android', 'app store', 'google play'], answer: 'We design and develop iOS and Android apps, from prototype to store release.', links: [svc('mobil-uygulama', 'Mobile App'), quoteEn] },
  { id: 'fiyat', keys: ['price', 'pricing', 'cost', 'how much', 'budget', 'package', 'fee'], answer: 'Pricing depends on the scope of the work. You can review our packages or share your needs in the quote form; getting a quote is free.', links: [{ label: 'Packages', href: '/paketler' }, quoteEn] },
  { id: 'sure', keys: ['how long', 'when', 'how many days', 'week', 'delivery', 'deadline', 'turnaround', 'urgent'], answer: 'Delivery time depends on the scope of the work. We share firm dates in writing in the quote, together with the work schedule.' },
  { id: 'surec', keys: ['process', 'how do you work', 'how does it work', 'step', 'revision', 'approval'], answer: 'We start with an introduction and needs analysis, continue with strategy and planning, carry out design and production with your approval, and measure and improve after launch. Revision rounds are stated in the quote.' },
  { id: 'sahiplik', keys: ['account', 'owner', 'ownership', 'source code', 'domain name', 'files', 'who owns'], answer: 'Account access, source files, code handover and usage rights are clarified in the written quote according to the scope of the service. If you have specific expectations, please mention them in the quote form.', links: [quoteEn] },
  { id: 'iletisim', keys: ['phone', 'number', 'contact', 'reach', 'mail', 'e mail', 'email', 'address', 'where'], answer: 'You can write to us using the form on our Contact page; we’ll get back to you as soon as possible.', links: [{ label: 'Contact', href: '/iletisim' }] },
  { id: 'teklif', keys: ['quote', 'get started', 'start', 'project', 'meeting', 'appointment', 'work with you'], answer: 'Just describe your needs briefly in the quote form. We’ll clarify the scope together and prepare a written quote.', links: [quoteEn] },
  { id: 'insan', keys: ['live', 'representative', 'human', 'person', 'someone', 'talk', 'speak'], answer: 'Of course. You can use the link below to pass your message on to our team.' },
  { id: 'tesekkur', keys: ['thank', 'thanks', 'ok', 'okay', 'great'], answer: 'You’re welcome! I’m here if you have any other questions.' },
];

const norm = (s: string) => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' } as Record<string, string>)[c]).replace(/[^a-z0-9\s]/g, ' ');
export function matchIntent(text: string, lang: Lang = 'tr'): Intent | null {
  const t = ` ${norm(text).replace(/\s+/g, ' ')} `;
  let best: Intent | null = null, score = 0;
  for (const it of lang === 'en' ? INTENTS_EN : INTENTS) {
    // 'hi', 'ok', 'tl' gibi çok kısa anahtarlar yalnızca tam kelime olarak eşleşir ('hiring', 'okul' yanlış eşleşmesin).
    const s = it.keys.reduce((n, k) => n + ((k.length <= 2 ? t.includes(` ${k} `) : t.includes(` ${k}`)) ? k.split(' ').length + 1 + k.length / 100 + (t.includes(` ${k} `) ? 1 : 0) : 0), 0);
    // Fiyat sorusu bir hizmet adı da içerse ("web sitesi fiyatı") fiyat yanıtı önceliklidir.
    if (s > 0 && it.id === 'fiyat') return it;
    if (s > score) { score = s; best = it; }
  }
  return best;
}

// İletişim yanıtı, ayarlardaki telefon, e-posta ve adresten kurulur; boş alanlar atlanır.
function contactAnswer(c: AssistantContact, lang: Lang): string {
  const address = c.address.trim().replace(/\.$/, '');
  if (lang === 'en') {
    const reach = [c.phone && `call us on ${c.phone}`, c.email && `email ${c.email}`].filter(Boolean).join(', ');
    return `${reach ? `You can ${reach} or use the form on our Contact page.` : 'You can write to us using the form on our Contact page; we’ll get back to you as soon as possible.'}${address ? ` Our address: ${address}.` : ''}`;
  }
  const reach = [c.phone && `${c.phone} numarasından`, c.email && `${c.email} adresinden`].filter(Boolean).join(' ya da ');
  return `${reach ? `Bize ${reach} ulaşabilir veya İletişim sayfasındaki formu kullanabilirsiniz.` : 'İletişim sayfasındaki formdan bize yazabilirsiniz; en kısa sürede dönüş yaparız.'}${address ? ` Adresimiz: ${address}.` : ''}`;
}

export default function AssistantPanel({ open, setOpen, fab, whatsapp, hours, contact }: { open: boolean; setOpen: (v: boolean) => void; fab: RefObject<HTMLButtonElement | null>; whatsapp: string; hours: string; contact: AssistantContact }) {
  const lang = useLang();
  const m = pick(lang, assistantMsg);
  const store = lang === 'en' ? 'lz-asistan-en' : 'lz-asistan'; // dil başına ayrı geçmiş
  // Panel yalnızca istemcide yüklenir (ssr: false); geçmiş ilk render'da sessionStorage'dan okunur.
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try { const h = JSON.parse(sessionStorage.getItem(store) || '[]'); return Array.isArray(h) ? h : []; } catch { return []; }
  });
  const [typing, setTyping] = useState(false);
  const [last, setLast] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { try { sessionStorage.setItem(store, JSON.stringify(msgs.slice(-30))); } catch { /* yok say */ } log.current?.scrollTo({ top: 1e6 }); }, [msgs, typing, store]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => () => { if (replyTimer.current) clearTimeout(replyTimer.current); }, []);

  const ask = (q: string) => {
    q = q.trim();
    if (!q || typing) return;
    setLast(q);
    setMsgs((m) => [...m, { role: 'user', text: q }]);
    setTyping(true);
    const it = matchIntent(q, lang);
    const text = !it ? m.fallback : it.id === 'iletisim' ? contactAnswer(contact, lang) : it.answer;
    replyTimer.current = setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { role: 'bot', text, links: it?.links }]); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250);
  };

  const whatsappNumber = whatsapp.replace(/\D/g, '');
  const handoff = whatsappNumber
    ? { href: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(m.waText(last))}`, label: m.waLabel, external: true }
    : { href: `/iletisim${last ? `?mesaj=${encodeURIComponent(last)}` : ''}`, label: m.formLabel, external: false };

  // Kapalıyken de bağlı kalır: yazışma, son soru ve bekleyen yanıt kaybolmasın.
  if (!open) return null;
  return (
      <section id="lizart-asistan" role="dialog" aria-modal="false" aria-labelledby="asistan-baslik" onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); fab.current?.focus(); } }}
        className="flex max-h-[min(620px,calc(100svh-110px))] w-[min(380px,calc(100vw-24px))] flex-col overflow-hidden rounded-[26px] border border-line bg-paper shadow-[0_30px_60px_-20px_rgba(24,24,24,.35)] [animation:lz-pop_.35s_var(--ease-out-soft)_both]">
        <header className="on-dark flex items-center gap-3 bg-dark px-4 py-3.5 text-bg">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-red text-sm font-extrabold" aria-hidden="true">lz</span>
          <div className="min-w-0 flex-1"><h2 id="asistan-baslik" className="text-base">{m.title}</h2><p className="text-[0.8rem] text-bg/75">{m.subtitle(hours)}</p></div>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10" aria-label={m.close} onClick={() => { setOpen(false); fab.current?.focus(); }}>
            <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </header>
        <div ref={log} role="log" aria-live="polite" className="flex min-h-40 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain px-4 pb-2 pt-4">
          <div className="max-w-[86%] self-start rounded-2xl rounded-bl-md border border-line bg-bg px-3.5 py-2.5 text-[0.95rem]">{m.welcome}</div>
          {msgs.map((m, i) => (
            <div key={i} className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[0.95rem] ${m.role === 'user' ? 'self-end rounded-br-md bg-ink text-bg' : 'self-start rounded-bl-md border border-line bg-bg'}`}>
              <p>{m.text}</p>
              {m.links?.length ? <div className="mt-2.5 flex flex-wrap gap-1.5">{m.links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="inline-flex min-h-8 items-center rounded-full bg-red-soft px-3 text-sm font-bold text-[#3B5E1A] hover:bg-[#D9E8C6]">{l.label}</Link>)}</div> : null}
            </div>
          ))}
          {typing && <p className="self-start px-1 py-2 text-sm text-muted">{m.typing}</p>}
        </div>
        <div className="flex gap-1.5 overflow-x-auto px-4 pb-2.5 pt-1 [scrollbar-width:none]" aria-label={m.quickAria}>
          {m.quick.map((q) => (
            <button key={q} type="button" disabled={typing} onClick={() => ask(q)} className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-[#8A877F] bg-paper px-3 text-sm hover:border-ink disabled:opacity-50">{q}</button>
          ))}
        </div>
        <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); ask(input.current?.value || ''); if (input.current) input.current.value = ''; }}>
          <label htmlFor="asistan-giris" className="sr-only">{m.inputLabel}</label>
          <input ref={input} id="asistan-giris" className="input min-h-11 flex-1 rounded-full" maxLength={300} autoComplete="off" placeholder={m.placeholder} />
          <button type="submit" disabled={typing} aria-label={m.send} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-red text-ink hover:bg-[#7FB15C] disabled:opacity-50"><svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5L4 12z" fill="currentColor" /></svg></button>
        </form>
        {handoff.external
          ? <a href={handoff.href} target="_blank" rel="noopener noreferrer" className="btn btn-dark mx-3 mb-3 min-h-12">{handoff.label}</a>
          : <Link href={handoff.href} onClick={() => setOpen(false)} className="btn btn-dark mx-3 mb-3 min-h-12">{handoff.label}</Link>}
      </section>
  );
}
