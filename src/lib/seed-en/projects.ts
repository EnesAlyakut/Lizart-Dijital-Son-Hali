import type { Project } from '../types';

// İngilizce başlangıç içeriği. Anahtar: kayıt slug'ı. Yalnızca çevrilecek alanlar yazılır.
export const PROJECTS_EN: Record<string, NonNullable<Project['en']>> = {
  'butik-otel-web-sitesi': {
    title: 'Booking-focused website for a boutique hotel',
    summary: 'A website concept that brings rooms, the guest experience and booking together in one flow.',
    goal: 'Help visitors explore the rooms and reach a booking request with ease.',
    approach: 'A calm page rhythm built on large images, a booking button visible on every screen and a simple room comparison.',
    outputs: ['Home page and room page design', 'Mobile booking flow', 'Design system'],
    body: 'This is a concept created by Lizart Dijital to show its own design approach; it is not a real client project.',
  },
  'kahve-markasi-reklam-kurgusu': {
    title: 'Instagram ad series for a coffee brand',
    summary: 'A set of vertical ads and posts that show the product in the very first second.',
    goal: 'Make different messages testable for a new product launch.',
    approach: 'Three different opening scenes, consistent color and typography, and ad copy that can each be tested separately.',
    outputs: ['3 vertical ad videos', '6 post visuals', 'Test plan'],
    body: 'This is a concept; it is not a real client project or a published campaign.',
  },
  'mobilya-atolyesi-tanitim-filmi': {
    title: 'Promotional film for a furniture workshop',
    summary: 'A short film edit that conveys craftsmanship and materials through close-up shots.',
    goal: 'Convey the workshop’s handcraft and quality in just a few minutes.',
    approach: 'Natural light, close-up details, a calm pace and shortened vertical versions for social media.',
    outputs: ['Script and shot plan', '2-minute promotional film', '3 short vertical videos'],
    body: 'This is a concept; it is not a real client project.',
  },
  'restoran-menu-ve-afis-seti': {
    title: 'Menu and poster set for a restaurant',
    summary: 'A design set that uses the same visual language across the menu, posters and social media visuals.',
    goal: 'Create a consistent brand look across print and digital materials.',
    approach: 'Clean typography, an easy-to-read price layout and a template system that adapts to any size.',
    outputs: ['Folding menu', 'Poster series', 'Social media templates'],
    body: 'This is a concept; it is not a real client project.',
  },
  'randevu-uygulamasi-arayuzu': {
    title: 'Appointment app interface for a clinic',
    summary: 'A mobile app concept that cuts booking an appointment down to three steps.',
    goal: 'Make it easier for patients to find a suitable time and book an appointment.',
    approach: 'Large touch targets, a simple calendar view and reminder notifications.',
    outputs: ['User flow', 'Interface designs', 'Clickable prototype'],
    body: 'This is a concept; it is not a real client project.',
  },
  'yerel-seo-plani': {
    title: 'Local SEO plan for a law firm',
    summary: 'A content and technical improvement plan for visibility in local search.',
    goal: 'Make it easier for people seeking legal support in the area to find the firm.',
    approach: 'Service page structure, Google Business Profile setup and a Q&A content plan.',
    outputs: ['Technical audit', 'Content calendar', 'Reporting template'],
    body: 'This is a concept; it is not a real client project and makes no claims about results.',
  },
};
