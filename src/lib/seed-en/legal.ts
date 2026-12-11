import type { LegalEn } from '../types';

const BODY = (phrase: string) => `This page is an editable draft. Before publishing, prepare your ${phrase} text together with a legal advisor and update it from the admin panel.\n\n## Data controller\n[Company name], [address], [email].\n\n## What information do we collect?\nThe name, company, email, phone number, message and optional file attachments you share in our quote and contact forms, and the billing and contact details you share when placing an order.\n\n## What do we use it for?\nTo respond to your request, prepare a quote, fulfill your order and meet our legal obligations.\n\n## Payment information\nYour card details are not stored on our site; payments are processed on the payment provider's secure page.\n\n## Your rights\nTo exercise your rights under Article 11 of Turkish Law No. 6698 on the Protection of Personal Data (KVKK), you can contact us at [email].`;
const page = (title: string, phrase = title.toLowerCase()) => ({ title, body: BODY(phrase) });

// Yasal sayfaların İngilizce taslakları. Anahtar: sayfa slug'ı.
export const LEGAL_EN: LegalEn = {
  'gizlilik-politikasi': page('Privacy Policy'),
  'cerez-politikasi': page('Cookie Policy'),
  'hizmet-kosullari': page('Terms of Service'),
  'kvkk-aydinlatma-metni': page('KVKK Privacy Notice', 'KVKK privacy notice'),
};
