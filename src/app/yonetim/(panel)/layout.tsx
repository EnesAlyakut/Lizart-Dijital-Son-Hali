import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { dashboardCounts, translationSummary } from '@/lib/data';
import { dailyBackupIfDue } from '@/lib/backup';
import { status } from '@/lib/translation';
import { logoutAction } from '../actions';
import { Logo } from '@/components/site/Logo';
import { AdminNav } from '@/components/admin/AdminNav';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  // Son yedek 24 saatten eskiyse panel açılırken günlük yedek alınır (sunucu uzun süre açık kalsa da).
  try { dailyBackupIfDue(); } catch { /* yedek alınamasa da panel açılır; Yedekler sayfası durumu gösterir */ }
  const c = dashboardCounts();
  const untranslated = translationSummary().filter((x) => status(x.progress) !== 'tam').length;
  return (
    <div className="adm lg:grid lg:min-h-screen lg:grid-cols-[264px_1fr]">
      <aside className="adm-side lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between gap-3 p-5 lg:flex-col lg:items-start lg:gap-1">
          <Link href="/yonetim" className="inline-flex"><Logo light /></Link>
          <Link href="/" className="adm-side-link" target="_blank">Siteyi görüntüle ↗</Link>
        </div>
        <AdminNav newLeads={c.newLeads} untranslated={untranslated} />
        <form action={logoutAction} className="p-5 lg:mt-auto"><button className="adm-side-link w-full justify-center rounded-xl border border-white/15 py-2.5" type="submit">Çıkış yap</button></form>
      </aside>
      <main className="adm-main min-w-0 px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}
