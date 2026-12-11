import type { DatabaseSync } from 'node:sqlite';
import type { Service, Package, Project, Post, SiteSettings } from './types';

// İlk kurulum içeriği. Tümü yönetim panelinden değiştirilebilir.
// Bilinmeyen iletişim bilgileri boş bırakılır; sitede yalnızca doldurulanlar görünür.

export const DEFAULT_SETTINGS: SiteSettings = {
  brandName: 'Lizart Dijital',
  contact: { email: 'info@lizartdijital.com', phone: '0 262 301 01 34', whatsapp: '902623010134', address: 'Mustafapaşa, 717. Sk. No:25, 41400 Gebze / Kocaeli', hours: '' },
  socials: { instagram: 'https://www.instagram.com/lizartdijital', linkedin: '', youtube: '', behance: '' },
  home: {
    heroTitle: 'Markanız için tasarlıyor, geliştiriyor ve üretiyoruz.',
    heroLead: 'Web tasarımından reklama, video prodüksiyonundan mobil uygulamalara kadar markanızın dijital ihtiyaçlarını aynı yaratıcı bakışla ele alıyoruz.',
    heroImageWeb: '/img/foto/web-detay.webp',
    heroImagePoster: '/img/foto/basili-hero.webp',
    heroImageVideo: '/img/foto/video-kamera.webp',
    heroImageApp: '/img/foto/uygulama-hero.webp',
    servicesTitle: 'Yedi uzmanlık, tek ekip',
    servicesLead: 'Bir afişten uçtan uca dijital dönüşüme kadar her işi aynı planla, aynı özenle ve tek bir muhatapla yürütüyoruz.',
    projectsTitle: 'Seçili çalışmalar',
    processTitle: 'Dört adımda netlik',
    packagesTitle: 'Başlamak için üç yol',
    blogTitle: 'Karar vermeden önce okuyun',
    faqTitle: 'Sık sorulan sorular',
    closingTitle: 'Bir sonraki projenizi birlikte şekillendirelim.',
    closingButton: 'Projenizi Anlatın',
    marquee: ['Web tasarım', 'E-ticaret', 'SEO', 'Meta reklam yönetimi', 'Video çekimi', 'Video kurgu', 'Broşür ve afiş', 'Sosyal medya tasarımı', 'Mobil uygulama'],
  },
  about: {
    title: 'Sakin, net ve sonuca odaklı bir ekip',
    lead: 'Lizart Dijital; tasarım, yazılım, içerik üretimi ve dijital pazarlamayı tek çatı altında toplayan bir ajans. İşletmelerin dijitaldeki bütün ihtiyaçlarını tek bir plan ve tek bir muhatapla yürütmeleri için kurduk.',
    body: 'Bir markanın web sitesi, reklamları, videoları ve basılı materyalleri ayrı ayrı ekiplerin elinden çıktığında dil dağılır, zaman kaybolur. Biz bu parçaları aynı masada ele alıyoruz.\n\nTasarım, yazılım, video ve reklam aynı ekipte buluştuğu için web sitenizdeki dil reklamınızda, reklamınızdaki görsel dil videonuzda devam eder. Siz de her iş için ayrı bir firmayla uğraşmak yerine tek bir muhatapla ilerlersiniz.\n\nHer projeye ihtiyacı dinleyerek başlıyor, kapsamı ve takvimi yazılı olarak netleştiriyor, üretimin her adımında onayınızı alarak ilerliyoruz. Gösterişli vaatler yerine ölçülebilir hedefler koyuyor, teslimden sonra da yanınızda kalıyoruz.',
    image: '/img/foto/studyo.webp',
    values: [
      { title: 'Önce dinlemek', text: 'Ne istediğinizi değil, neye ihtiyacınız olduğunu birlikte netleştiririz.' },
      { title: 'Yazılı netlik', text: 'Kapsam, takvim, revize hakları ve fiyat işe başlamadan yazılı olarak belirlenir.' },
      { title: 'Sahiplik sizde', text: 'Hesaplar, alan adı, kaynak dosyalar ve kod size aittir.' },
      { title: 'Ölçerek geliştirmek', text: 'Yayından sonra sonuçları izler, neyin işe yaradığını birlikte değerlendiririz.' },
    ],
  },
  faq: [
    { q: 'Bir proje nasıl başlıyor?', a: 'Kısa bir tanışma görüşmesiyle başlıyoruz. İhtiyacınızı, hedeflerinizi ve takviminizi konuşuyor, ardından kapsamı ve fiyatı içeren yazılı bir teklif hazırlıyoruz. İş, teklifi onaylamanızla başlar.' },
    { q: 'Teklif almak ücretli mi?', a: 'Hayır. Tanışma görüşmesi ve teklif hazırlığı ücretsizdir ve sizi herhangi bir taahhüt altına sokmaz.' },
    { q: 'Teslim süreleri ne kadar?', a: 'Süre, işin kapsamına göre değişir. Net teslim tarihlerini teklifte, iş takvimiyle birlikte yazılı olarak paylaşıyoruz.' },
    { q: 'Revize hakkım var mı?', a: 'Evet. Her işin revize hakkı ve kapsamı teklifte açıkça yazılır. Kapsam dışında kalan değişiklikler önceden konuşularak planlanır.' },
    { q: 'Teslimden sonra bakım ve destek veriyor musunuz?', a: 'Web siteleri ve uygulamalar için bakım ve destek seçenekleri sunuyoruz. Kapsamı ve süresi projeye göre teklifte belirlenir.' },
    { q: 'Yalnızca tek bir hizmet alabilir miyim?', a: 'Elbette. Tek bir afiş, bir tanıtım videosu ya da yalnızca reklam yönetimi için de çalışıyoruz. Paketler birer başlangıç noktasıdır.' },
  ],
  texts: {},
  homeSections: [],
  seo: {
    seoTitle: 'Lizart Dijital | Web Tasarım, SEO, Video ve Reklam Ajansı',
    seoDescription: 'Web tasarım, e-ticaret, SEO, Meta reklam yönetimi, video çekimi ve kurgu, grafik tasarım ve mobil uygulama. Lizart Dijital ile tek ekip, tek plan.',
    ogImage: '/og.png',
  },
};

const seo = (seoTitle: string, seoDescription: string, ogImage = '') => ({ seoTitle, seoDescription, ogImage });

export const SEED_SERVICES: Omit<Service, 'id'>[] = [
  {
    slug: 'web-ve-e-ticaret', title: 'Web ve E-Ticaret', headline: 'Ziyaretçiyi müşteriye çeviren web siteleri',
    short: 'Hızlı açılan, her ekranda düzgün görünen kurumsal siteler ve satış yapan e-ticaret mağazaları.',
    benefit: 'Web siteniz çoğu zaman markanızla ilk temas noktasıdır. Ne yaptığınızı birkaç saniyede anlatan, güven veren ve ziyaretçiyi iletişime ya da satın almaya yönlendiren bir site tasarlıyor ve geliştiriyoruz. Siteyi teslimden sonra kendiniz güncelleyebilmeniz için yönetim paneli ve kısa bir eğitimle teslim ediyoruz.',
    scope: ['Kurumsal web sitesi tasarımı ve geliştirme', 'E-ticaret mağazası kurulumu ve ödeme entegrasyonu', 'Kampanya ve açılış sayfaları', 'Mevcut sitenin yenilenmesi ve taşınması', 'Hız, erişilebilirlik ve temel SEO altyapısı', 'Bakım ve güncelleme desteği'],
    deliverables: ['Onaylı tasarım dosyaları (masaüstü ve mobil)', 'Yayına alınmış site ve yönetim paneli', 'Alan adı ve barındırma kurulumu', 'Kullanım eğitimi ve kısa rehber', 'Kaynak kod ve erişim bilgileri'],
    process: [
      { title: 'İhtiyaç ve içerik planı', text: 'Sayfa yapısını, içerikleri ve hedef aksiyonları belirliyoruz.' },
      { title: 'Tasarım', text: 'Masaüstü ve mobil tasarımları hazırlayıp onayınıza sunuyoruz.' },
      { title: 'Geliştirme', text: 'Onaylanan tasarımı hızlı ve güvenli bir altyapıyla kodluyoruz.' },
      { title: 'Test ve yayın', text: 'Farklı cihazlarda test edip siteyi yayına alıyor, eğitim veriyoruz.' },
    ],
    faq: [
      { q: 'Siteyi sonradan kendim güncelleyebilir miyim?', a: 'Evet. Sitenizi kullanımı kolay bir yönetim paneliyle teslim ediyor ve kısa bir eğitim veriyoruz.' },
      { q: 'E-ticaret sitesinde hangi ödeme yöntemleri olur?', a: 'Kullanmak istediğiniz ödeme kuruluşuna göre kredi kartı, havale ve kapıda ödeme gibi seçenekler eklenebilir. Uygun sağlayıcıyı birlikte seçiyoruz.' },
      { q: 'Alan adı ve barındırma kimin adına olur?', a: 'Sizin adınıza. Tüm erişim bilgilerini proje sonunda size teslim ediyoruz.' },
    ],
    image: '/img/foto/web-hero.webp', accent: '#93C572', projectCategory: 'web', sort: 1, published: true,
    ...seo('Web Tasarım ve E-Ticaret Sitesi | Lizart Dijital', 'Kurumsal web sitesi tasarımı, e-ticaret mağazası ve kampanya sayfaları. Hızlı, mobil uyumlu ve yönetim panelli siteler.'),
  },
  {
    slug: 'seo', title: 'SEO', headline: 'Google’da sizi arayanlara görünür olun',
    short: 'Teknik altyapı, içerik ve yerel SEO ile arama sonuçlarında kalıcı ve ölçülebilir görünürlük.',
    benefit: 'Arama motorundan gelen ziyaretçiler, sunduğunuz hizmeti zaten arayan kişilerdir. Sitenizin teknik altyapısını düzeltiyor, doğru anahtar kelimelere göre içerik planı çıkarıyor ve yerel aramalarda görünürlüğünüzü artırmaya çalışıyoruz. Sıralama garantisi vermiyoruz; bunun yerine ölçülebilir hedefler koyup her ay neyin değiştiğini raporluyoruz.',
    scope: ['Teknik SEO denetimi ve düzeltmeler', 'Anahtar kelime araştırması ve içerik planı', 'Sayfa içi optimizasyon', 'Google İşletme Profili ve yerel SEO', 'Arama Konsolu ve analiz kurulumu', 'Aylık raporlama ve değerlendirme'],
    deliverables: ['Teknik denetim raporu ve öncelik listesi', 'Anahtar kelime ve içerik takvimi', 'Uygulanan düzeltmelerin listesi', 'Aylık performans raporu'],
    process: [
      { title: 'Denetim', text: 'Sitenizin mevcut durumunu ve rakiplerinizi inceliyoruz.' },
      { title: 'Plan', text: 'Hedefleri ve ölçülecek göstergeleri birlikte belirliyoruz.' },
      { title: 'Uygulama', text: 'Teknik düzeltmeleri ve içerik çalışmalarını hayata geçiriyoruz.' },
      { title: 'Ölçüm', text: 'Her ay sonuçları raporluyor, planı gerektiğinde güncelliyoruz.' },
    ],
    faq: [
      { q: 'İlk sayfaya çıkmayı garanti ediyor musunuz?', a: 'Hayır. Arama sonuçlarını Google belirler; dürüst bir ajans sıralama garantisi veremez. Biz süreci, hedefleri ve ölçümü şeffaf biçimde yönetiyoruz.' },
      { q: 'Sonuçları ne zaman görürüm?', a: 'Bu; sitenin durumuna, rekabete ve sektöre göre değişir. İlk aydan itibaren neyin değiştiğini raporla görürsünüz.' },
    ],
    image: '/img/foto/seo-hero.webp', accent: '#93C572', projectCategory: 'seo', sort: 2, published: true,
    ...seo('SEO Hizmeti ve Danışmanlığı | Lizart Dijital', 'Teknik SEO, içerik planı ve yerel SEO ile Google’da ölçülebilir görünürlük. Aylık raporlama, şeffaf süreç.'),
  },
  {
    slug: 'meta-reklam-yonetimi', title: 'Meta Reklam Yönetimi', headline: 'Bütçenizi doğru kişilere harcayan reklamlar',
    short: 'Instagram ve Facebook reklamlarında hedefleme, kreatif, test ve düzenli optimizasyon.',
    benefit: 'Reklam bütçesinin verimi; doğru hedef kitleye, doğru mesaj ve iyi bir görselle ulaşmaya bağlıdır. Kampanyalarınızı kuruyor, reklam görsellerini hazırlıyor, farklı yaklaşımları test ediyor ve sonuçlara göre düzenli olarak iyileştiriyoruz. Satış ya da gelir garantisi vermiyoruz; hedefleri ve ölçümü baştan birlikte belirliyoruz.',
    scope: ['Reklam hesabı ve ölçüm (Pixel, dönüşüm) kurulumu', 'Hedef kitle ve kampanya stratejisi', 'Reklam görselleri ve kısa videolar', 'Yeniden pazarlama kampanyaları', 'Düzenli test ve optimizasyon', 'Performans raporu'],
    deliverables: ['Kampanya planı ve hedef kitle tanımları', 'Yayındaki reklam setleri', 'Reklam görselleri ve metinleri', 'Düzenli performans raporu'],
    process: [
      { title: 'Hedef', text: 'Kampanyadan ne beklediğinizi ve nasıl ölçeceğimizi netleştiriyoruz.' },
      { title: 'Kurulum', text: 'Hesap, ölçüm ve hedef kitleleri hazırlıyoruz.' },
      { title: 'Yayın ve test', text: 'Farklı görsel ve mesajları test ederek yayına alıyoruz.' },
      { title: 'İyileştirme', text: 'Sonuçları izliyor, bütçeyi iyi çalışan reklamlara yönlendiriyoruz.' },
    ],
    faq: [
      { q: 'Reklam bütçesi hizmet bedeline dâhil mi?', a: 'Hayır. Reklam bütçesi doğrudan sizin hesabınızdan Meta’ya ödenir. Bizim ücretimiz yönetim ve kreatif üretim içindir.' },
      { q: 'Reklam hesabı kimin adına açılır?', a: 'Sizin adınıza. Hesabın ve verilerin sahibi sizsiniz.' },
    ],
    image: '/img/foto/reklam-hero.webp', accent: '#93C572', projectCategory: 'reklam', sort: 3, published: true,
    ...seo('Instagram ve Facebook Reklam Yönetimi | Lizart Dijital', 'Meta, Instagram ve Facebook reklam yönetimi: hedefleme, reklam görselleri, test ve düzenli optimizasyon.'),
  },
  {
    slug: 'video-cekimi', title: 'Video Çekimi', headline: 'Markanızı anlatan videolar çekiyoruz',
    short: 'Tanıtım filmi, ürün ve mekân çekimi, sosyal medya için dikey videolar.',
    benefit: 'İyi bir video, markanızı birkaç saniyede hissettirir. Senaryodan çekim planına, ışıktan sese kadar prodüksiyonun bütün aşamalarını üstleniyoruz. Çekimleri çoğunlukla sizin mekânınızda gerçekleştiriyor, videoları kullanılacağı her mecraya uygun formatlarda teslim ediyoruz.',
    scope: ['Kurumsal tanıtım filmi', 'Ürün ve mekân çekimi', 'Sosyal medya ve Reels çekimi', 'Röportaj ve etkinlik çekimi', 'Senaryo ve çekim planı', 'Işık ve ses kurulumu'],
    deliverables: ['Senaryo ve çekim planı', 'Kurgusu tamamlanmış video', 'Mecralara uygun formatlar (16:9, 9:16, 1:1)', 'Kapak görselleri'],
    process: [
      { title: 'Fikir ve senaryo', text: 'Videonun amacını ve anlatımını birlikte belirliyoruz.' },
      { title: 'Ön hazırlık', text: 'Mekân, ekip, ekipman ve çekim takvimini planlıyoruz.' },
      { title: 'Çekim', text: 'Planlanan gün profesyonel ekipmanla çekimi gerçekleştiriyoruz.' },
      { title: 'Kurgu ve teslim', text: 'Kurgu, renk ve sesi tamamlayıp onayınızla teslim ediyoruz.' },
    ],
    faq: [
      { q: 'Çekim nerede yapılıyor?', a: 'Genellikle sizin mekânınızda. Stüdyo gereken işlerde uygun stüdyoyu birlikte planlıyoruz.' },
      { q: 'Videoyu hangi formatlarda teslim ediyorsunuz?', a: 'Kullanılacağı mecraya göre yatay, dikey ve kare formatlarda teslim ediyoruz.' },
    ],
    image: '/img/foto/video-hero.webp', accent: '#93C572', projectCategory: 'video', sort: 4, published: true,
    ...seo('Video Çekimi ve Tanıtım Filmi | Lizart Dijital', 'Kurumsal tanıtım filmi, ürün ve mekân çekimi, Reels ve sosyal medya videoları. Senaryodan teslime prodüksiyon.'),
  },
  {
    slug: 'video-kurgu', title: 'Video Kurgu', headline: 'Görüntülerinizi izlenen içeriğe çeviriyoruz',
    short: 'Montaj, renk düzenleme, altyazı, ses ve sosyal medyaya uygun video düzenleme.',
    benefit: 'Elinizde çekilmiş görüntüler var ama zaman ya da uzmanlık yok mu? Videolarınızı izleyicinin dikkatini ilk saniyeden yakalayacak biçimde kurguluyor; renk, ses, altyazı ve hareketli grafiklerle tamamlıyoruz. Dosyalarınızı bir bağlantıyla göndermeniz yeterli.',
    scope: ['Reels, TikTok ve Shorts kurgusu', 'YouTube ve uzun format kurgu', 'Kurumsal ve etkinlik videosu montajı', 'Renk düzenleme', 'Altyazı ve ses düzenleme', 'Hareketli grafik ve logo animasyonu'],
    deliverables: ['Kurgusu tamamlanmış videolar', 'Mecraya uygun formatlar', 'Altyazı dosyaları', 'Kapak görselleri'],
    process: [
      { title: 'Dosya teslimi', text: 'Görüntülerinizi bir bağlantıyla paylaşırsınız.' },
      { title: 'İlk kurgu', text: 'Akışı belirleyip ilk kurguyu hazırlıyoruz.' },
      { title: 'Revize', text: 'Geri bildirimlerinize göre düzenliyoruz.' },
      { title: 'Son dokunuş', text: 'Renk, ses ve altyazıyı tamamlayıp teslim ediyoruz.' },
    ],
    faq: [
      { q: 'Ham görüntüleri nasıl gönderebilirim?', a: 'Google Drive, WeTransfer ya da benzeri bir paylaşım bağlantısıyla gönderebilirsiniz.' },
      { q: 'Kaç revize hakkım var?', a: 'Revize hakkı teklifte işin kapsamına göre yazılı olarak belirlenir.' },
    ],
    image: '/img/foto/kurgu-hero.webp', accent: '#93C572', projectCategory: 'video', sort: 5, published: true,
    ...seo('Video Kurgu ve Montaj Hizmeti | Lizart Dijital', 'Reels, YouTube ve kurumsal videolar için kurgu, montaj, renk düzenleme, altyazı ve ses.'),
  },
  {
    slug: 'grafik-tasarim', title: 'Grafik Tasarım', headline: 'Basılı materyallerden sosyal medya görsellerine',
    short: 'Broşür, afiş, katalog, kartvizit ve sosyal medya görselleri; baskıya ve paylaşıma hazır.',
    benefit: 'Markanızın dilini dijitalden kâğıda kadar tutarlı tutuyoruz. Broşür, afiş, katalog ve kurumsal kırtasiye tasarımlarını baskıya hazır dosyalarla; sosyal medya görsellerini ise her mecranın ölçülerine uygun biçimde teslim ediyoruz. İsterseniz matbaa ile iletişimi de biz yürütürüz.',
    scope: ['Broşür ve katalog tasarımı', 'Afiş, poster ve roll-up', 'Kartvizit ve kurumsal kırtasiye', 'Menü ve ambalaj tasarımı', 'Sosyal medya gönderi ve hikâye tasarımları', 'Baskı takibi'],
    deliverables: ['Baskıya hazır PDF dosyaları', 'Düzenlenebilir kaynak dosyalar', 'Sosyal medya ölçülerinde görseller', 'Kâğıt ve baskı önerileri'],
    process: [
      { title: 'Brief', text: 'İçeriği, ölçüleri ve kullanım amacını belirliyoruz.' },
      { title: 'Tasarım', text: 'İlk tasarım önerilerini hazırlıyoruz.' },
      { title: 'Revize', text: 'Geri bildirimlerinizle tasarımı netleştiriyoruz.' },
      { title: 'Baskı ve teslim', text: 'Baskıya hazır dosyaları teslim ediyor, istenirse baskıyı takip ediyoruz.' },
    ],
    faq: [
      { q: 'Baskı ücreti tasarım ücretine dâhil mi?', a: 'Hayır. Baskı ücreti matbaaya ayrıca ödenir. İsterseniz baskı takibini biz yaparız.' },
      { q: 'Kaynak dosyaları alabilir miyim?', a: 'Evet. Düzenlenebilir kaynak dosyaları da teslim ediyoruz.' },
    ],
    image: '/img/foto/grafik-masa.webp', accent: '#93C572', projectCategory: 'grafik', sort: 6, published: true,
    ...seo('Broşür, Afiş ve Sosyal Medya Tasarımı | Lizart Dijital', 'Broşür, afiş, katalog, kartvizit ve sosyal medya görsel tasarımları. Baskıya hazır dosyalar, tutarlı marka dili.'),
  },
  {
    slug: 'mobil-uygulama', title: 'Mobil Uygulama', headline: 'iOS ve Android için kullanımı kolay uygulamalar',
    short: 'Fikirden mağaza yayınına arayüz tasarımı, geliştirme ve bakım.',
    benefit: 'İyi bir uygulama, kullanıcının işini birkaç dokunuşla halletmesini sağlar. Önce tıklanabilir bir prototiple fikri netleştiriyor, ardından uygulamayı geliştirip App Store ve Google Play’de yayına alıyoruz. Yayından sonra güncelleme ve bakım desteği sunuyoruz.',
    scope: ['Kullanıcı deneyimi ve arayüz tasarımı', 'Tıklanabilir prototip', 'iOS ve Android geliştirme', 'Yönetim paneli ve sunucu bağlantıları', 'Mağaza yayını', 'Bakım ve sürüm güncellemeleri'],
    deliverables: ['Arayüz tasarımları ve prototip', 'Mağazalarda yayında uygulama', 'Yönetim paneli', 'Kaynak kod ve hesap erişimleri'],
    process: [
      { title: 'Keşif', text: 'Kullanıcıları, ana işlevleri ve ilk sürümün kapsamını belirliyoruz.' },
      { title: 'Prototip', text: 'Ekranları tasarlayıp tıklanabilir bir prototip hazırlıyoruz.' },
      { title: 'Geliştirme', text: 'Uygulamayı aşamalar hâlinde geliştirip test ediyoruz.' },
      { title: 'Yayın ve bakım', text: 'Mağazalarda yayına alıyor, güncellemeleri planlıyoruz.' },
    ],
    faq: [
      { q: 'Uygulamanın kaynak kodu kime ait olur?', a: 'Size. Kaynak kodu ve mağaza hesaplarına erişimi teslim ediyoruz.' },
      { q: 'Önce küçük bir sürümle başlayabilir miyiz?', a: 'Evet. Çoğu projede temel işlevlerle başlayan bir ilk sürüm öneriyoruz.' },
    ],
    image: '/img/foto/uygulama-hero.webp', accent: '#93C572', projectCategory: 'mobil', sort: 7, published: true,
    ...seo('Mobil Uygulama Geliştirme: iOS ve Android | Lizart Dijital', 'iOS ve Android mobil uygulama tasarımı, geliştirme, mağaza yayını ve bakım.'),
  },
];

export const SEED_PACKAGES: Omit<Package, 'id'>[] = [
  {
    slug: 'baslangic', name: 'Başlangıç', summary: 'Dijitalde ilk kez profesyonel bir vitrin kurmak isteyen işletmeler için.',
    features: ['5 sayfaya kadar kurumsal web sitesi', 'Mobil uyumlu tasarım', 'Temel SEO kurulumu', 'Google İşletme Profili kurulumu', 'Yönetim paneli ve kısa eğitim'],
    priceCents: null, currency: 'TRY', saleMode: 'quote', delivery: 'Teslim süresi teklifte belirlenir.', revisions: 'Revize hakkı teklifte belirlenir.',
    extras: [], featured: false, sort: 1, published: true,
  },
  {
    slug: 'buyume', name: 'Büyüme', summary: 'Daha çok müşteriye ulaşmak ve satışlarını artırmak isteyen markalar için.',
    features: ['Web sitesi ya da kampanya sayfası', 'Aylık SEO çalışması', 'Meta ve Instagram reklam yönetimi', 'Aylık sosyal medya video kurgusu', 'Aylık performans raporu'],
    priceCents: null, currency: 'TRY', saleMode: 'quote', delivery: 'Aylık hizmet; kapsam teklifte belirlenir.', revisions: 'Revize hakkı teklifte belirlenir.',
    extras: [], featured: true, sort: 2, published: true,
  },
  {
    slug: 'ozel-proje', name: 'Özel Proje', summary: 'E-ticaret, mobil uygulama, prodüksiyon ya da kapsamlı ajans çalışmaları için.',
    features: ['İhtiyaca göre belirlenen kapsam', 'Web yazılımı veya mobil uygulama', 'Video prodüksiyon', 'Basılı ve dijital tasarım seti', 'Tek muhatap ve proje planı'],
    priceCents: null, currency: 'TRY', saleMode: 'quote', delivery: 'Takvim, kapsamla birlikte belirlenir.', revisions: 'Revize hakkı teklifte belirlenir.',
    extras: [], featured: false, sort: 3, published: true,
  },
];

export const SEED_PROJECTS: Omit<Project, 'id'>[] = [
  { slug: 'butik-otel-web-sitesi', title: 'Butik otel için rezervasyon odaklı web sitesi', category: 'web', summary: 'Odaları, deneyimi ve rezervasyonu tek akışta toplayan bir site konsepti.', goal: 'Ziyaretçinin odaları incelemesini ve rezervasyon talebine kolayca ulaşmasını sağlamak.', approach: 'Büyük görsellerle sakin bir sayfa ritmi, her ekranda görünen rezervasyon butonu ve sade bir oda karşılaştırması.', outputs: ['Ana sayfa ve oda sayfası tasarımı', 'Mobil rezervasyon akışı', 'Tasarım sistemi'], body: 'Bu çalışma, Lizart Dijital’in kendi tasarım yaklaşımını göstermek için hazırladığı bir konsepttir; gerçek bir müşteri projesi değildir.', image: '/img/foto/web-detay.webp', isConcept: true, sort: 1, published: true, ...seo('', '') },
  { slug: 'kahve-markasi-reklam-kurgusu', title: 'Kahve markası için Instagram reklam serisi', category: 'reklam', summary: 'Ürünü ilk saniyede gösteren dikey reklam ve gönderi seti.', goal: 'Yeni ürünün tanıtımı için farklı mesajları test edilebilir hâle getirmek.', approach: 'Üç farklı açılış sahnesi, tutarlı renk ve tipografi, her biri ayrı test edilebilecek reklam metinleri.', outputs: ['3 dikey reklam videosu', '6 gönderi görseli', 'Test planı'], body: 'Bu çalışma bir konsepttir; gerçek bir müşteri projesi ya da yayımlanmış bir kampanya değildir.', image: '/img/foto/reklam-detay.webp', isConcept: true, sort: 2, published: true, ...seo('', '') },
  { slug: 'mobilya-atolyesi-tanitim-filmi', title: 'Mobilya atölyesi için tanıtım filmi', category: 'video', summary: 'Ustalığı ve malzemeyi yakın planlarla anlatan kısa bir film kurgusu.', goal: 'Atölyenin el işçiliğini ve kalitesini birkaç dakikada hissettirmek.', approach: 'Doğal ışık, yakın plan detaylar, sakin bir ritim ve sosyal medya için kısaltılmış dikey versiyonlar.', outputs: ['Senaryo ve çekim planı', '2 dakikalık tanıtım filmi', '3 dikey kısa video'], body: 'Bu çalışma bir konsepttir; gerçek bir müşteri projesi değildir.', image: '/img/foto/video-set.webp', isConcept: true, sort: 3, published: true, ...seo('', '') },
  { slug: 'restoran-menu-ve-afis-seti', title: 'Restoran için menü ve afiş seti', category: 'grafik', summary: 'Menü, afiş ve sosyal medya görsellerinde aynı dili kullanan bir tasarım seti.', goal: 'Basılı ve dijital materyallerde tutarlı bir marka görünümü oluşturmak.', approach: 'Sade tipografi, okunaklı fiyat düzeni ve her ölçüye uyarlanabilen bir şablon sistemi.', outputs: ['Katlanır menü', 'Afiş serisi', 'Sosyal medya şablonları'], body: 'Bu çalışma bir konsepttir; gerçek bir müşteri projesi değildir.', image: '/img/foto/basili-detay.webp', isConcept: true, sort: 4, published: true, ...seo('', '') },
  { slug: 'randevu-uygulamasi-arayuzu', title: 'Klinik için randevu uygulaması arayüzü', category: 'mobil', summary: 'Randevu almayı üç adıma indiren mobil uygulama konsepti.', goal: 'Hastaların uygun saati bulup randevu almasını kolaylaştırmak.', approach: 'Büyük dokunma alanları, sade bir takvim görünümü ve hatırlatma bildirimleri.', outputs: ['Kullanıcı akışı', 'Arayüz tasarımları', 'Tıklanabilir prototip'], body: 'Bu çalışma bir konsepttir; gerçek bir müşteri projesi değildir.', image: '/img/foto/uygulama-detay.webp', isConcept: true, sort: 5, published: true, ...seo('', '') },
  { slug: 'yerel-seo-plani', title: 'Hukuk bürosu için yerel SEO planı', category: 'seo', summary: 'Yerel aramalarda görünürlük için içerik ve teknik iyileştirme planı.', goal: 'Bölgede hukuki destek arayan kişilerin büroyu bulmasını kolaylaştırmak.', approach: 'Hizmet sayfası yapısı, Google İşletme Profili düzeni ve soru-cevap içerik planı.', outputs: ['Teknik denetim', 'İçerik takvimi', 'Raporlama şablonu'], body: 'Bu çalışma bir konsepttir; gerçek bir müşteri projesi değildir ve herhangi bir sonuç iddiası içermez.', image: '/img/foto/seo-detay.webp', isConcept: true, sort: 6, published: true, ...seo('', '') },
];

export const SEED_POSTS: Omit<Post, 'id' | 'updatedAt' | 'publishedAt'>[] = [
  {
    slug: 'web-sitesi-yaptirmadan-once-sorulacak-sorular', title: 'Web sitesi yaptırmadan önce sorulacak 8 soru', category: 'Web tasarımı',
    excerpt: 'Teklifleri karşılaştırırken yalnızca fiyata değil, sahiplik, bakım ve süreç sorularına da bakın.',
    body: 'Web sitesi tekliflerini karşılaştırmak zordur; çünkü aynı fiyatın arkasında çok farklı kapsamlar olabilir. İşe başlamadan önce bu soruları sormanız, sonradan yaşanacak sürprizleri önler.\n\n## 1. Alan adı ve barındırma kimin adına olacak?\nAlan adı ve barındırma hesabı sizin adınıza açılmalı. Aksi hâlde ajans değiştirmek istediğinizde sitenize erişmekte zorlanabilirsiniz.\n\n## 2. Siteyi kendim güncelleyebilecek miyim?\nYönetim paneli olup olmadığını ve teslimde eğitim verilip verilmeyeceğini sorun.\n\n## 3. Kaç revize hakkım var?\nRevize hakkının sayısı ve kapsamı yazılı olarak belirlenmeli.\n\n## 4. Site mobilde nasıl görünecek?\nZiyaretçilerin büyük kısmı telefondan gelir. Mobil tasarımın ayrıca onaya sunulup sunulmayacağını sorun.\n\n## 5. Teslim tarihi ne zaman?\nTarihin teklifte yazılı olmasını isteyin.\n\n## 6. Bakım ve güvenlik güncellemelerini kim yapacak?\nTeslimden sonraki süreçte kimin, hangi koşullarla destek vereceğini netleştirin.\n\n## 7. Temel SEO altyapısı dâhil mi?\nSayfa başlıkları, açıklamalar ve site haritası gibi temel ayarların yapılıp yapılmayacağını sorun.\n\n## 8. Kaynak dosyalar ve kod teslim edilecek mi?\nProje sonunda tasarım dosyalarının ve kodun size teslim edilmesi ileride işinizi kolaylaştırır.',
    cover: '/img/foto/web-hero.webp', status: 'published', ...seo('', ''),
  },
  {
    slug: 'meta-reklam-hesabi-kimin-adina-olmali', title: 'Meta reklam hesabı kimin adına olmalı?', category: 'Reklam',
    excerpt: 'Reklam hesabının ve verilerin sahibi siz olmalısınız. Nedenini ve nasıl kurulacağını anlatıyoruz.',
    body: 'Instagram ve Facebook reklamları için bir ajansla çalışmaya başlarken en çok atlanan konulardan biri, reklam hesabının kimin adına açıldığıdır.\n\n## Neden sizin adınıza olmalı?\nReklam hesabı; geçmiş kampanyaların verilerini, hedef kitleleri ve ölçüm ayarlarını barındırır. Hesap ajansın adına açılırsa, ajansla çalışmayı bıraktığınızda bu birikimi kaybedebilirsiniz.\n\n## Doğru kurulum nasıl olur?\nİşletme hesabı sizin adınıza açılır, ajansa yalnızca gerekli yetkiler verilir. Reklam bütçesi de doğrudan sizin ödeme yönteminizden tahsil edilir.\n\n## Ajansa ne ödersiniz?\nAjans ücreti; strateji, kurulum, reklam görselleri ve düzenli optimizasyon için ödenir. Reklam bütçesinden ayrı tutulması şeffaflık sağlar.',
    cover: '/img/foto/reklam-hero.webp', status: 'published', ...seo('', ''),
  },
  {
    slug: 'tanitim-filmi-cekimine-hazirlik', title: 'Tanıtım filmi çekimine hazırlık listesi', category: 'İçerik üretimi',
    excerpt: 'Çekim gününün verimli geçmesi için önceden netleştirmeniz gerekenler.',
    body: 'Bir tanıtım filmi çekiminin kalitesi, büyük ölçüde çekim gününden önce yapılan hazırlığa bağlıdır.\n\n## Videonun amacını netleştirin\nVideo nerede kullanılacak: web sitesinde mi, reklamlarda mı, fuarda mı? Amaç; süreyi, formatı ve anlatımı belirler.\n\n## Mekânı hazırlayın\nÇekim yapılacak alanların düzenli olması ve gün ışığının hangi saatlerde iyi olduğunun bilinmesi zaman kazandırır.\n\n## Kimlerin kamera önüne geçeceğini belirleyin\nRöportaj verecek kişilere sorular önceden iletilirse daha rahat konuşurlar.\n\n## İzinleri alın\nÇekim yapılacak yerler ve görüntüde yer alacak kişiler için gerekli izinleri önceden tamamlayın.',
    cover: '/img/foto/video-set.webp', status: 'published', ...seo('', ''),
  },
];

const LEGAL = [
  { slug: 'gizlilik-politikasi', title: 'Gizlilik Politikası' },
  { slug: 'cerez-politikasi', title: 'Çerez Politikası' },
  { slug: 'hizmet-kosullari', title: 'Hizmet Koşulları' },
  { slug: 'kvkk-aydinlatma-metni', title: 'KVKK Aydınlatma Metni' },
];
const LEGAL_BODY = (title: string) => `Bu sayfa düzenlenebilir bir taslaktır. Yayına almadan önce ${title.toLocaleLowerCase('tr')} metninizi bir hukuk danışmanıyla birlikte hazırlayıp yönetim panelinden güncelleyin.\n\n## Veri sorumlusu\n[Şirket unvanı], [adres], [e-posta].\n\n## Hangi bilgileri topluyoruz?\nTeklif ve iletişim formlarında paylaştığınız ad soyad, firma, e-posta, telefon, mesaj ve isteğe bağlı dosya ekleri; sipariş sırasında paylaştığınız fatura ve iletişim bilgileri.\n\n## Bilgileri ne için kullanıyoruz?\nTalebinizi yanıtlamak, teklif hazırlamak, siparişinizi yerine getirmek ve yasal yükümlülüklerimizi karşılamak için.\n\n## Ödeme bilgileri\nKart bilgileriniz sitemizde saklanmaz; ödeme, ödeme kuruluşunun güvenli sayfasında işlenir.\n\n## Haklarınız\n6698 sayılı Kanun’un 11. maddesi kapsamındaki haklarınız için [e-posta] adresine başvurabilirsiniz.`;

export function seedDatabase(d: DatabaseSync) {
  const t = new Date().toISOString();
  d.exec('BEGIN');
  try {
    const st = d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) st.run(k, JSON.stringify(v));
    const ins = (table: string) => d.prepare(`INSERT INTO ${table} (slug, data, sort, published) VALUES (?, ?, ?, ?)`);
    for (const list of [['services', SEED_SERVICES], ['packages', SEED_PACKAGES], ['projects', SEED_PROJECTS]] as const) {
      const q = ins(list[0]);
      for (const item of list[1]) {
        const { slug, sort, published, ...rest } = item;
        q.run(slug, JSON.stringify(rest), sort, published ? 1 : 0);
      }
    }
    const pq = d.prepare('INSERT INTO posts (slug, data, status, published_at, updated_at) VALUES (?, ?, ?, ?, ?)');
    for (const p of SEED_POSTS) {
      const { slug, status, ...rest } = p;
      pq.run(slug, JSON.stringify(rest), status, status === 'published' ? t : null, t);
    }
    const lq = d.prepare('INSERT INTO legal_pages (slug, title, body, updated_at) VALUES (?, ?, ?, ?)');
    for (const l of LEGAL) lq.run(l.slug, l.title, LEGAL_BODY(l.title), t);
    d.exec('COMMIT');
  } catch (e) { d.exec('ROLLBACK'); throw e; }
}
