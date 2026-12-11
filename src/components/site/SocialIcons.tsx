import { pick, type Lang } from '@/lib/i18n';
import { commonMsg } from '@/lib/messages/common';
// Sosyal medya ve WhatsApp bağlantıları için yuvarlak simgeli düğmeler. Yalnızca dolu olan bağlantılar görünür.
const ICONS: Record<string, React.ReactNode> = {
  whatsapp: <path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2zm4.9 12.2c-.2.6-1.2 1.1-1.7 1.2-.4 0-.9.1-2.9-.7-2.4-1-4-3.4-4.1-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.2.1.7-.1 1.3z" fill="currentColor" />,
  instagram: <g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" stroke="none" /></g>,
  linkedin: <path d="M6.5 9.5v8M6.5 6.4v.1M10.5 17.5v-4.6c0-1.9 1.2-3.1 2.8-3.1s2.7 1.1 2.7 3.1v4.6M10.5 9.5v8" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />,
  youtube: <g><rect x="2.8" y="5.8" width="18.4" height="12.4" rx="3.6" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M10.3 9.4v5.2l4.4-2.6z" fill="currentColor" /></g>,
  behance: <path d="M3.5 7h4.3c1.6 0 2.6.8 2.6 2.1 0 .9-.5 1.5-1.3 1.8 1 .2 1.7 1 1.7 2.1 0 1.6-1.2 2.6-3 2.6H3.5zM3.5 11h4.4M14 13.2h6.3c0-2.2-1.2-3.6-3.1-3.6s-3.2 1.5-3.2 3.4 1.3 3.3 3.3 3.3c1.3 0 2.3-.6 2.8-1.6M15 7.3h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />,
};
const NAMES: Record<string, string> = { whatsapp: 'WhatsApp', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube', behance: 'Behance' };

type Props = { socials: Record<string, string>; whatsapp?: string; tone?: 'dark' | 'light'; labels?: boolean; lang?: Lang };

export function SocialIcons({ socials, whatsapp = '', tone = 'light', labels = false, lang = 'tr' }: Props) {
  const wa = whatsapp.replace(/\D/g, '');
  const links = [
    ...(wa ? [['whatsapp', `https://wa.me/${wa}`]] : []),
    ...Object.entries(socials).filter(([k, v]) => v && ICONS[k]),
  ];
  if (!links.length) return null;
  const ring = tone === 'dark' ? 'border-white/20 text-bg hover:border-red hover:bg-red hover:text-ink' : 'border-line text-ink hover:border-red hover:bg-red';
  return (
    <ul className="flex flex-wrap gap-2.5">
      {links.map(([k, href]) => (
        <li key={k}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={labels ? undefined : `${NAMES[k]} (${pick(lang, commonMsg).newTab})`}
            className={`group inline-flex min-h-11 items-center gap-2.5 rounded-full border transition-[background-color,border-color,color,translate] duration-300 hover:-translate-y-0.5 ${labels ? 'pl-1.5 pr-4 font-semibold' : 'w-11 justify-center'} ${ring}`}>
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" aria-hidden="true">{ICONS[k]}</svg>
            {labels && <span>{NAMES[k]}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
