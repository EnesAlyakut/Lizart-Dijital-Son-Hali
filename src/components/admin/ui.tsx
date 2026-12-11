import Link from 'next/link';
import { FormPending } from './FormPending';
import { ImagePicker } from './ImagePicker';

/* Yönetim paneli ortak parçaları. Formlar JS gerektirmeyen sunucu eylemleriyle çalışır. */

export function Flash({ ok, hata }: { ok?: string; hata?: string }) {
  if (!ok && !hata) return null;
  return <p role={hata ? 'alert' : 'status'} className={`adm-flash ${hata ? 'adm-flash--err' : ''}`}><span aria-hidden="true">{hata ? '!' : '✓'}</span>{hata || ok}</p>;
}

export function AdminTitle({ title, action, back }: { title: string; action?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="adm-title mb-8">
      {back && <Link href={back.href} className="text-sm font-semibold text-muted hover:text-ink">← {back.label}</Link>}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl">{title}</h1>{action}</div>
    </div>
  );
}

export function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return <section className="adm-card grid gap-5">{title && <h2 className="text-xl">{title}</h2>}{children}</section>;
}

type Base = { name: string; label: string; hint?: string; required?: boolean };
export function Text({ name, label, hint, required, defaultValue, type = 'text' }: Base & { defaultValue?: string | number | null; type?: string }) {
  return (
    <div className="field">
      <label htmlFor={`a-${name}`}>{label}{!required && <span className="font-normal text-muted"> (isteğe bağlı)</span>}</label>
      <input id={`a-${name}`} name={name} type={type} className="input" defaultValue={defaultValue ?? ''} required={required} aria-describedby={hint ? `a-${name}-h` : undefined} />
      {hint && <p id={`a-${name}-h`} className="hint">{hint}</p>}
    </div>
  );
}
export function Area({ name, label, hint, required, defaultValue, rows = 5 }: Base & { defaultValue?: string; rows?: number }) {
  return (
    <div className="field">
      <label htmlFor={`a-${name}`}>{label}{!required && <span className="font-normal text-muted"> (isteğe bağlı)</span>}</label>
      <textarea id={`a-${name}`} name={name} rows={rows} className="input" defaultValue={defaultValue ?? ''} required={required} aria-describedby={hint ? `a-${name}-h` : undefined} />
      {hint && <p id={`a-${name}-h`} className="hint">{hint}</p>}
    </div>
  );
}
export function Select({ name, label, options, defaultValue }: { name: string; label: string; options: { id: string; label: string }[]; defaultValue?: string }) {
  return (
    <div className="field">
      <label htmlFor={`a-${name}`}>{label}</label>
      <select id={`a-${name}`} name={name} className="input" defaultValue={defaultValue}>{options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
    </div>
  );
}
export function Check({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex min-h-11 items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 h-5 w-5 accent-[#93C572]" />
      <span><span className="font-semibold">{label}</span>{hint && <span className="block text-sm text-muted">{hint}</span>}</span>
    </label>
  );
}
/** Görsel seçici: küçük resimlerden seçilebilir ya da yol yazılabilir (JS yoksa düz metin kutusu + liste). */
export function ImageField({ name, label, defaultValue, images }: { name: string; label: string; defaultValue?: string; images: string[] }) {
  const list = `dl-${name}`;
  return (
    <div className="field">
      <label htmlFor={`a-${name}`}>{label}</label>
      <ImagePicker id={`a-${name}`} name={name} list={list} defaultValue={defaultValue ?? ''} images={images} />
      <datalist id={list}>{images.map((i) => <option key={i} value={i} />)}</datalist>
      
    </div>
  );
}
export function SeoFields({ v, images }: { v: { slug?: string; seoTitle: string; seoDescription: string; ogImage: string }; images: string[] }) {
  return (
    <Panel title="SEO ve paylaşım">
      {v.slug !== undefined && <Text name="slug" label="URL (kısa ad)" defaultValue={v.slug} hint="Boş bırakılırsa başlıktan üretilir. Türkçe karakterler sadeleştirilir." />}
      <Text name="seoTitle" label="SEO başlığı" defaultValue={v.seoTitle} hint="En fazla 60–70 karakter. Boşsa sayfa başlığı kullanılır." />
      <Area name="seoDescription" label="SEO açıklaması" defaultValue={v.seoDescription} rows={3} hint="En fazla 155–170 karakter." />
      <ImageField name="ogImage" label="Sosyal paylaşım görseli" defaultValue={v.ogImage} images={images} />
    </Panel>
  );
}
export function SaveBar({ children }: { children: React.ReactNode }) {
  return <div className="adm-savebar sticky bottom-0 z-10 -mx-1 flex flex-wrap gap-3 border-t border-line bg-bg/95 px-1 py-4 backdrop-blur"><FormPending>{children}</FormPending></div>;
}
export function Badge({ tone = 'stone', children }: { tone?: 'stone' | 'red' | 'green' | 'dark'; children: React.ReactNode }) {
  const c = { stone: 'bg-stone text-ink-2', red: 'bg-red-soft text-[#3B5E1A]', green: 'bg-[#E3EFE6] text-[#1F5132]', dark: 'bg-ink text-bg' }[tone];
  return <span className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-[0.8rem] font-bold ${c}`}>{children}</span>;
}
