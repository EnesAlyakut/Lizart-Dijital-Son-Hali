// Ana sayfa ve ana sayfa bileşenlerindeki sabit metinler.
const tr = {
  viewService: 'Hizmeti inceleyin',
  conceptProjectsLead: 'Tasarım ve üretim yaklaşımımızı keşfedin. Bu seçkideki çalışmalar konsepttir; gerçek müşteri projeleri değildir.',
  hero: {
    webAlt: 'Web tasarımı için dizüstü bilgisayarda yürütülen çalışma',
    webLabel: 'Tasarım & Geliştirme',
    posterAlt: 'Basılı yayınlarda sayfa düzeni ve görsel tasarım',
    posterLabel: 'Kurumsal Tasarım',
    videoAlt: 'Video prodüksiyonunda kullanılan profesyonel kamera',
    videoLabel: 'Video Prodüksiyon',
    appAlt: 'Akıllı telefonda mobil uygulama kullanımı',
    appLabel: 'Mobil Deneyimler',
    caption: 'Hizmet alanlarımızdan temsili görseller.',
  },
  marquee: { label: 'Hizmet alanları', play: 'Kayan şeridi başlat', pause: 'Kayan şeridi durdur' },
};

const en: typeof tr = {
  viewService: 'View service',
  conceptProjectsLead: 'Explore our approach to design and production. The work in this selection is concept work, not real client projects.',
  hero: {
    webAlt: 'Web design work in progress on a laptop',
    webLabel: 'Design & Development',
    posterAlt: 'Page layout and visual design for print',
    posterLabel: 'Brand Design',
    videoAlt: 'Professional camera used in video production',
    videoLabel: 'Video Production',
    appAlt: 'Using a mobile app on a smartphone',
    appLabel: 'Mobile Experiences',
    caption: 'Representative images from our service areas.',
  },
  marquee: { label: 'Service areas', play: 'Play the scrolling strip', pause: 'Pause the scrolling strip' },
};

export const homeMsg = { tr, en };
