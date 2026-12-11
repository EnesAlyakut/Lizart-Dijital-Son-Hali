// Referans grupları ve türleri. Referanslar veritabanındaki `refs` tablosunda (src/lib/refs.ts, panel: /yonetim/referanslar).
// REFERENCES yalnızca ilk kurulum verisidir (db-migrate okur); siteyi etkilemez.
export const REF_GROUPS = [
  { id: 'saglik', label: 'Sağlık', label_en: 'Healthcare' },
  { id: 'e-ticaret', label: 'E-ticaret', label_en: 'E-commerce' },
  { id: 'kurumsal', label: 'Kurumsal', label_en: 'Corporate' },
] as const;
export type RefGroup = (typeof REF_GROUPS)[number]['id'];
export type Reference = { slug: string; name: string; sector: string; sectorEn: string; url: string; group: RefGroup };

// Sıra sitedeki sıradır: en iyi görünen işler başta.
export const REFERENCES: Reference[] = [
  { slug: 'isvespeyzaj', name: 'İsveş Peyzaj', sector: 'Peyzaj ve fidanlık', sectorEn: 'Landscaping and plant nursery', url: 'https://www.isvespeyzaj.com/', group: 'kurumsal' },
  { slug: 'lazoglukuruyemis', name: 'Lazoğlu Kuruyemiş', sector: 'Kuruyemiş ve e-ticaret', sectorEn: 'Nuts, dried fruit and e-commerce', url: 'https://lazoglukuruyemis.com/', group: 'e-ticaret' },
  { slug: 'zenitdent', name: 'Zenit Dental', sector: 'Diş kliniği', sectorEn: 'Dental clinic', url: 'https://zenitdent.com/', group: 'saglik' },
  { slug: 'yegtextile', name: 'YEG Textile', sector: 'Tekstil ve moda', sectorEn: 'Textiles and fashion', url: 'https://yegtextile.com/', group: 'kurumsal' },
  { slug: 'fkkuruyemis', name: 'FK Kuruyemiş', sector: 'Kuruyemiş ve e-ticaret', sectorEn: 'Nuts, dried fruit and e-commerce', url: 'https://fkkuruyemis.com/', group: 'e-ticaret' },
  { slug: 'kuruoglukerestecilik', name: 'Kuruoğlu Kerestecilik', sector: 'Kereste ve dış ticaret', sectorEn: 'Timber and foreign trade', url: 'https://www.kuruoglukerestecilik.com/', group: 'kurumsal' },
  { slug: 'tuzlaplevne', name: 'Tuzla Plevne', sector: 'Satranç kursu ve futbol okulu', sectorEn: 'Chess course and football school', url: 'https://tuzlaplevne.com/', group: 'kurumsal' },
  { slug: 'offshoresirketkurulusu', name: 'Offshore Şirket Kuruluşu', sector: 'Yurt dışında şirket kuruluşu', sectorEn: 'Offshore company formation', url: 'https://offshoresirketkurulusu.com/', group: 'kurumsal' },
  { slug: 'nuraevon', name: 'Nuraevon Pharma', sector: 'İlaç geliştirme', sectorEn: 'Pharmaceutical development', url: 'https://www.nuraevon.com/', group: 'saglik' },
  { slug: 'fmshukuk', name: 'FMS Hukuk', sector: 'Hukuk bürosu', sectorEn: 'Law firm', url: 'https://fmshukuk.com/', group: 'kurumsal' },
  { slug: 'alfadentclinic', name: 'Alfadent Clinic', sector: 'Diş kliniği', sectorEn: 'Dental clinic', url: 'https://www.alfadentclinic.com/', group: 'saglik' },
  { slug: 'dentsolo', name: 'Dent Solo', sector: 'Diş kliniği', sectorEn: 'Dental clinic', url: 'https://dentsolo.com/', group: 'saglik' },
  { slug: 'itcdent', name: 'İTC Diş Kliniği', sector: 'Diş kliniği', sectorEn: 'Dental clinic', url: 'https://itcdent.com/', group: 'saglik' },
  { slug: 'everydent', name: 'Everydent', sector: 'Diş kliniği', sectorEn: 'Dental clinic', url: 'https://everydent.com.tr/', group: 'saglik' },
  { slug: 'urgendis', name: 'Ürgen Diş Polikliniği', sector: 'Ağız ve diş sağlığı polikliniği', sectorEn: 'Oral and dental health clinic', url: 'https://urgendis.com/', group: 'saglik' },
  { slug: 'ndnarsa', name: 'NDN Arsa', sector: 'Gayrimenkul', sectorEn: 'Real estate', url: 'https://ndnarsa.com/', group: 'kurumsal' },
  { slug: 'anssigortaaracilik', name: 'ANS Sigorta', sector: 'Sigorta aracılığı', sectorEn: 'Insurance brokerage', url: 'https://www.anssigortaaracilik.com/', group: 'kurumsal' },
  { slug: 'curecare', name: 'Cure Care', sector: 'Sağlık ürünleri', sectorEn: 'Health products', url: 'https://curecare.com.tr/', group: 'saglik' },
  { slug: 'kanatmusavirlik', name: 'Kanat Müşavirlik', sector: 'Mali müşavirlik', sectorEn: 'Accounting and financial advisory', url: 'https://kanatmusavirlik.com.tr/', group: 'kurumsal' },
  { slug: 'adamotoristanbul', name: 'Ada Motor İstanbul', sector: 'Motosiklet satışı', sectorEn: 'Motorcycle sales', url: 'https://adamotoristanbul.com/', group: 'kurumsal' },
];

// v2: görseller yenilendiğinde yol da değişir; aynı yoldaki dosya veritabanında güncellenmez (içe aktarma var olanı atlar).
export const refShot = (slug: string, kind: 'pc' | 'mobil') => `/img/referanslar/v2/${slug}-${kind}-1.jpg`;
