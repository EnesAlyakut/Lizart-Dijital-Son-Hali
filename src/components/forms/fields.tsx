'use client';
import { useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/forms';
import { pick } from '@/lib/i18n';
import { formsMsg } from '@/lib/messages/forms';
import { useLang } from '@/components/i18n/useLang';
import '@/app/motion-forms.css';

/** Etiketli alan; hata mesajını alanla ilişkilendirir. */
export function Field({ name, label, state, optional, hint, children }: { name: string; label: string; state: FormState; optional?: boolean; hint?: string; children: (p: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string; defaultValue?: string }) => React.ReactNode }) {
  const m = pick(useLang(), formsMsg);
  const err = state.errors?.[name];
  const id = `f-${name}`;
  const desc = [hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="font-normal text-muted">{m.optional}</span>}</label>
      {children({ id, 'aria-invalid': err ? true : undefined, 'aria-describedby': desc, defaultValue: state.values?.[name] })}
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
      {err && <p id={`${id}-err`} className="error-text">{err}</p>}
    </div>
  );
}

/** Gönder düğmesi: gönderim sırasında devre dışı kalır ve durumu söyler. */
export function Submit({ children, pending, className = 'btn btn-red' }: { children: React.ReactNode; pending?: string; className?: string }) {
  const { pending: p } = useFormStatus();
  const m = pick(useLang(), formsMsg);
  return <button type="submit" className={className} disabled={p} aria-disabled={p} data-pending={p || undefined}>{p ? pending ?? m.sending : children}</button>;
}

/** Bot tuzağı, imzalı zaman damgası ve insan etkileşimi kaydı (_h: formda gerçek bir tıklama ya da tuş olunca dolar). */
export function Guard({ token }: { token: string }) {
  const m = pick(useLang(), formsMsg);
  const h = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = h.current?.form;
    if (!form) return;
    // isTrusted: betikle üretilen sahte olaylar sayılmaz. React gönderim sonrası alanı boşaltır; sonraki tıklama/tuş yeniden doldurur.
    const mark = (e: Event) => { if (e.isTrusted && h.current) h.current.value = token.split('.')[0]; };
    const events = ['pointerdown', 'keydown', 'click', 'input'];
    for (const n of events) form.addEventListener(n, mark, true);
    return () => { for (const n of events) form.removeEventListener(n, mark, true); };
  }, [token]);
  return (
    <>
      <input type="hidden" name="_t" value={token} />
      <input ref={h} type="hidden" name="_h" defaultValue="" />
      <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">{m.honeypot}</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
    </>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  return (
    <p role={state.ok ? 'status' : 'alert'} aria-live="polite" className={state.message ? `form-msg rounded-2xl px-4 py-3 font-semibold ${state.ok ? 'bg-stone text-ink' : 'bg-[#FBE9E7] text-[#8C1D18]'}` : 'sr-only'}>
      {state.message}
    </p>
  );
}
