import Link from 'next/link';
import { AdminTitle, Badge, Flash } from './ui';
import { DeleteButton } from './DeleteButton';

/** Basit içerik listesi: başlık, durum ve düzenle bağlantısı. */
export function ContentList({ title, base, items, ok, hata, newLabel, onDelete }: { title: string; base: string; newLabel: string; ok?: string; hata?: string; onDelete?: (fd: FormData) => Promise<void>; items: { id: number; title: string; meta?: string; badge?: { tone: 'stone' | 'red' | 'green' | 'dark'; label: string }; href?: string }[] }) {
  return (
    <>
      <AdminTitle title={title} action={<Link href={`${base}/yeni`} className="btn btn-red btn-sm">+ {newLabel}</Link>} />
      <Flash ok={ok} hata={hata} />
      {items.length === 0 ? <p className="card p-8 text-muted">Henüz kayıt yok.</p> : (
        <ul className="card divide-y divide-line">
          {items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="min-w-0"><Link href={`${base}/${i.id}`} className="font-bold hover:underline">{i.title}</Link>{i.meta && <span className="block text-sm text-muted">{i.meta}</span>}</span>
              <span className="flex flex-wrap items-center gap-3">{i.badge && <Badge tone={i.badge.tone}>{i.badge.label}</Badge>}{i.href && <Link href={i.href} target="_blank" className="text-sm font-semibold text-muted hover:text-ink">Sitede gör ↗</Link>}<Link href={`${base}/${i.id}`} className="btn btn-line btn-sm">Düzenle</Link>{onDelete && <DeleteButton id={i.id} name={i.title} action={onDelete} />}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
