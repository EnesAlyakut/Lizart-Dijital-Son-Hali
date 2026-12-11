import type { Post } from '../types';

// İngilizce başlangıç içeriği. Anahtar: kayıt slug'ı. Yalnızca çevrilecek alanlar yazılır.
export const POSTS_EN: Record<string, NonNullable<Post['en']>> = {
  'web-sitesi-yaptirmadan-once-sorulacak-sorular': {
    title: '8 questions to ask before you commission a website',
    category: 'Web design',
    excerpt: 'When comparing quotes, look beyond price: ask about ownership, maintenance and process too.',
    body: 'Comparing website quotes is hard, because the same price can hide very different scopes. Asking these questions before you start helps you avoid surprises later.\n\n## 1. Whose name will the domain and hosting be registered in?\nThe domain and hosting account should be opened in your name. Otherwise, you may struggle to access your site if you decide to switch agencies.\n\n## 2. Will I be able to update the site myself?\nAsk whether there is an admin panel and whether training is included at handover.\n\n## 3. How many revision rounds do I get?\nThe number and scope of revisions should be agreed in writing.\n\n## 4. How will the site look on mobile?\nMost visitors arrive on their phones. Ask whether the mobile design will be presented separately for approval.\n\n## 5. When is the delivery date?\nAsk for the date to be stated in the quote.\n\n## 6. Who will handle maintenance and security updates?\nClarify who will provide support after launch, and on what terms.\n\n## 7. Is basic SEO setup included?\nAsk whether basic settings such as page titles, descriptions and a sitemap will be configured.\n\n## 8. Will the source files and code be handed over?\nReceiving the design files and code at the end of the project makes things easier for you down the road.',
    focusKeyword: 'questions before building a website',
    seoTitle: '8 Questions to Ask Before You Commission a Website',
    seoDescription: 'Domain ownership, revisions, mobile design, maintenance and SEO: the questions to ask when comparing website quotes.',
  },
  'meta-reklam-hesabi-kimin-adina-olmali': {
    title: 'Whose name should your Meta ad account be in?',
    category: 'Advertising',
    excerpt: 'You should own your ad account and its data. Here is why, and how to set it up.',
    body: 'When you start working with an agency on Instagram and Facebook ads, one of the most overlooked questions is whose name the ad account is opened in.\n\n## Why should it be in your name?\nThe ad account holds the data from past campaigns, your audiences and your measurement settings. If the account is opened in the agency\'s name, you may lose all of this when you stop working with that agency.\n\n## What does the right setup look like?\nThe business account is opened in your name, and the agency is given only the permissions it needs. The ad budget is also charged directly to your own payment method.\n\n## What do you pay the agency for?\nThe agency fee covers strategy, setup, ad creatives and ongoing optimization. Keeping it separate from the ad budget ensures transparency.',
    focusKeyword: 'Meta ad account ownership',
    seoTitle: 'Whose Name Should Your Meta Ad Account Be In?',
    seoDescription: 'Why your business should own its Meta ad account and data, and how to give an agency access the right way.',
  },
  'tanitim-filmi-cekimine-hazirlik': {
    title: 'Promotional video shoot prep checklist',
    category: 'Content production',
    excerpt: 'What to settle in advance so your shoot day runs smoothly.',
    body: 'The quality of a promotional video shoot depends largely on the preparation done before the day itself.\n\n## Clarify the purpose of the video\nWhere will the video be used: on your website, in ads or at a trade show? The purpose determines the length, format and storytelling.\n\n## Prepare the location\nTidy shooting areas and knowing which hours have the best daylight will save time.\n\n## Decide who will appear on camera\nPeople giving interviews speak more comfortably if they receive the questions in advance.\n\n## Get permissions\nSecure the necessary permissions in advance for the filming locations and for anyone who will appear on screen.',
    focusKeyword: 'promotional video shoot preparation',
    seoTitle: 'Promotional Video Shoot Prep Checklist',
    seoDescription: 'Purpose, location, on-camera people and permissions: what to settle before your promotional video shoot day.',
  },
};
