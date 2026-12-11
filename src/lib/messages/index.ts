// Sabit site yazılarının kayıt defteri: her sözlüğe kalıcı bir kimlik verir.
// Kimlik, veritabanındaki anahtarın ilk parçasıdır (ör. "home.hero.webLabel"); değiştirilirse kayıtlı yazılar eşleşmez.
import { registerMsg } from '../i18n';
import { aboutMsg } from './about';
import { blogMsg } from './blog';
import { commerceMsg } from './commerce';
import { commonMsg, assistantMsg } from './common';
import { formsMsg } from './forms';
import { homeMsg } from './home';
import { projectsMsg, referencesMsg } from './projects';
import { servicesMsg } from './services';

export const MESSAGES = {
  common: commonMsg, assistant: assistantMsg, home: homeMsg, services: servicesMsg, projects: projectsMsg,
  references: referencesMsg, about: aboutMsg, blog: blogMsg, forms: formsMsg, commerce: commerceMsg,
} as const;

// Panelde gruplar için okunur adlar.
export const MESSAGE_GROUPS: Record<keyof typeof MESSAGES, string> = {
  common: 'Genel (menü, alt bilgi, hata sayfaları)', assistant: 'Asistan', home: 'Ana sayfa', services: 'Hizmetler',
  projects: 'Projeler', references: 'Referanslar', about: 'Hakkımızda', blog: 'Blog ve yasal sayfalar', forms: 'Formlar (iletişim, teklif)', commerce: 'Paketler, sepet, ödeme',
};

for (const [id, m] of Object.entries(MESSAGES)) registerMsg(id, m);
