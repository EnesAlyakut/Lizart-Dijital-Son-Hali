// Ortak veri tipleri. Veritabanındaki JSON alanlar burada açılmış hâliyle tanımlıdır.

export type Seo = { seoTitle: string; seoDescription: string; ogImage: string };

export type FaqItem = { q: string; a: string };
export type Step = { title: string; text: string };

export type Service = Seo & {
  id: number;
  slug: string;
  title: string;          // menüde ve kartta görünen ad
  headline: string;       // detay sayfası H1
  short: string;          // kartta fayda odaklı kısa açıklama
  benefit: string;        // detay sayfasında "ne kazanırsınız" paragrafı
  scope: string[];        // hizmet kapsamı
  deliverables: string[]; // teslim edilecek çıktılar
  process: Step[];
  faq: FaqItem[];
  image: string;
  accent: string;         // hizmete ait ince vurgu rengi (yalnızca küçük detaylarda)
  projectCategory: ProjectCategory;
  sort: number;
  published: boolean;
  en?: Partial<Pick<Service, 'slug' | 'title' | 'headline' | 'short' | 'benefit' | 'scope' | 'deliverables' | 'process' | 'faq' | 'seoTitle' | 'seoDescription'>>;
};

export type SaleMode = 'quote' | 'buy';
export type PackageExtra = { id: string; name: string; priceCents: number };

export type Package = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  features: string[];
  priceCents: number | null; // null = fiyat belirlenmemiş
  currency: string;
  saleMode: SaleMode;        // 'buy' yalnızca fiyat tanımlıysa geçerlidir
  delivery: string;          // teslim kapsamı / süresi
  revisions: string;         // revize hakkı
  extras: PackageExtra[];
  featured: boolean;
  sort: number;
  published: boolean;
  en?: Partial<Pick<Package, 'name' | 'summary' | 'features' | 'delivery' | 'revisions' | 'extras'>>;
};

export type ProjectCategory = 'web' | 'reklam' | 'video' | 'grafik' | 'mobil' | 'seo';
export const PROJECT_CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'web', label: 'Web' },
  { id: 'reklam', label: 'Reklam' },
  { id: 'video', label: 'Video' },
  { id: 'grafik', label: 'Grafik' },
  { id: 'mobil', label: 'Mobil' },
  { id: 'seo', label: 'SEO' },
];

export type Project = Seo & {
  id: number;
  slug: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  body: string;        // paragraflar boş satırla ayrılır
  goal: string;
  approach: string;
  outputs: string[];
  image: string;
  isConcept: boolean;  // gerçek müşteri işi değilse true
  isSolution?: boolean; // müşteri projesi değil, sunduğumuz bir hizmet alanını anlatır
  sort: number;
  published: boolean;
  en?: Partial<Pick<Project, 'slug' | 'title' | 'summary' | 'body' | 'goal' | 'approach' | 'outputs' | 'seoTitle' | 'seoDescription'>>;
};

export type PostStatus = 'draft' | 'published';
export const POST_CATEGORIES = ['SEO', 'Web tasarımı', 'Reklam', 'İçerik üretimi'] as const;
export type Post = Seo & {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;        // paragraflar boş satırla, "## " ile başlayan satırlar ara başlık
  cover: string;
  focusKeyword?: string;
  status: PostStatus;
  publishedAt: string | null;
  updatedAt: string;
  // en.slug (hizmet, proje, yazı): kaydın İngilizce sitedeki kısa adı (/en/blog/<slug>); boşsa Türkçe kısa ad kullanılır.
  en?: Partial<Pick<Post, 'slug' | 'title' | 'category' | 'excerpt' | 'body' | 'focusKeyword' | 'seoTitle' | 'seoDescription'>>;
};

export type LegalPage = { slug: string; title: string; body: string; updatedAt: string };

export type LeadType = 'quote' | 'contact';
export type LeadStatus = 'new' | 'in_progress' | 'answered' | 'won' | 'lost' | 'closed';
export const LEAD_STATUSES: { id: LeadStatus; label: string }[] = [
  { id: 'new', label: 'Yeni' },
  { id: 'in_progress', label: 'İnceleniyor' },
  { id: 'answered', label: 'Yanıtlandı' },
  { id: 'won', label: 'Kazanıldı' },
  { id: 'lost', label: 'Kaybedildi' },
  { id: 'closed', label: 'Kapatıldı' },
];
export type Lead = {
  id: number;
  type: LeadType;
  name: string;
  company: string;
  email: string;
  phone: string;
  services: string[];
  message: string;
  budget: string;
  startTime: string;
  fileName: string | null;
  filePath: string | null;
  status: LeadStatus;
  note: string;
  createdAt: string;
};

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded';
export const ORDER_STATUSES: { id: OrderStatus; label: string }[] = [
  { id: 'pending', label: 'Ödeme bekleniyor' },
  { id: 'paid', label: 'Ödendi' },
  { id: 'failed', label: 'Ödeme başarısız' },
  { id: 'cancelled', label: 'İptal edildi' },
  { id: 'refunded', label: 'İade edildi' },
];
export type OrderItem = { slug: string; name: string; unitCents: number; extras: PackageExtra[]; qty: number; lineCents: number };
export type Order = {
  id: number;
  code: string;          // müşteriye verilen, tahmin edilemeyen sipariş kodu
  name: string;
  email: string;
  phone: string;
  company: string;
  note: string;
  items: OrderItem[];
  totalCents: number;
  currency: string;
  status: OrderStatus;
  paymentProvider: string;
  paymentMode: 'test' | 'live';
  paymentRef: string;
  verifiedAt: string | null; // ödeme sağlayıcısı tarafından doğrulandığı an
  createdAt: string;
  updatedAt: string;
};

export type SiteSettings = {
  brandName: string;
  contact: { email: string; phone: string; whatsapp: string; address: string; hours: string };
  socials: { instagram: string; linkedin: string; youtube: string; behance: string };
  home: {
    heroTitle: string;
    heroLead: string;
    heroImageWeb: string;
    heroImagePoster: string;
    heroImageVideo: string;
    heroImageApp: string;
    servicesTitle: string;
    servicesLead: string;
    projectsTitle: string;
    processTitle: string;
    packagesTitle: string;
    blogTitle: string;
    faqTitle: string;
    closingTitle: string;
    closingButton: string;
    marquee: string[];
  };
  about: { title: string; lead: string; body: string; image: string; values: Step[] };
  faq: FaqItem[];
  seo: Seo;
  texts: Record<string, string>;
  homeSections: { id: string; visible: boolean }[];
  // Koddaki sabit görsellerin panelden seçilen yerine geçenleri (eski adres -> yeni adres).
  imageMap?: Record<string, string>;
  // İngilizce karşılıklar; boş bırakılan alanlar Türkçeye düşer.
  en?: SiteSettingsEn;
};
export type SiteSettingsEn = {
  contact?: { hours?: string };
  home?: Partial<SiteSettings['home']>;
  about?: Partial<SiteSettings['about']>;
  faq?: FaqItem[];
  seo?: Partial<Seo>;
  texts?: Record<string, string>;
};
export type LegalEn = Record<string, { title: string; body: string }>;
