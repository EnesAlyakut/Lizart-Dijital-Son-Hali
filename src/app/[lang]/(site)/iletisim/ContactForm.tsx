'use client';
import Link from '@/components/i18n/Link';
import { useActionState, useEffect, useRef } from 'react';
import { sendContact } from './actions';
import { Field, Submit, Guard, FormMessage } from '@/components/forms/fields';
import type { FormState } from '@/lib/forms';
import { pick } from '@/lib/i18n';
import { formsMsg } from '@/lib/messages/forms';
import { useLang } from '@/components/i18n/useLang';

const initial: FormState = { ok: false, message: '' };

export function ContactForm({ token, prefill }: { token: string; prefill: string }) {
  const m = pick(useLang(), formsMsg);
  const [state, action, pending] = useActionState(sendContact, initial);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);
  if (state.ok) {
    return (
      <div className="form-success card grid gap-4 p-8" role="status">
        <span className="form-success__icon grid h-12 w-12 place-items-center rounded-full bg-red text-ink" aria-hidden="true"><svg viewBox="0 0 16 16" className="h-6 w-6"><path d="M4 8.4l2.6 2.6L12 5.6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        <p className="text-2xl font-bold">{m.thanks}</p>
        <p className="text-ink-2">{state.message}</p>
        <Link href="/" className="link">{m.backHome}</Link>
      </div>
    );
  }
  return (
    <form ref={form} action={action} aria-busy={pending} className="lz-form card relative grid gap-5 p-6 md:p-9" noValidate>
      <div><h2 className="text-2xl">{m.writeUs}</h2><p className="mt-2 text-sm text-muted">{m.fillRequired}</p></div>
      <Guard token={token} />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label={m.name} state={state}>{(p) => <input {...p} name="name" className="input" autoComplete="name" maxLength={120} required />}</Field>
        <Field name="email" label={m.email} state={state}>{(p) => <input {...p} name="email" type="email" className="input" autoComplete="email" maxLength={160} required />}</Field>
      </div>
      <Field name="phone" label={m.phone} optional state={state}>{(p) => <input {...p} name="phone" type="tel" className="input" autoComplete="tel" maxLength={30} />}</Field>
      <Field name="message" label={m.message} state={state}>{(p) => <textarea {...p} name="message" className="input" defaultValue={p.defaultValue ?? prefill} maxLength={4000} required />}</Field>
      <div className="grid gap-1">
        <label className="flex items-start gap-3 text-[0.9375rem]">
          <input type="checkbox" name="kvkk" required aria-invalid={state.errors?.kvkk ? true : undefined} className="mt-1 h-5 w-5 shrink-0 accent-[#93C572]" aria-describedby={state.errors?.kvkk ? 'kvkk-err' : undefined} />
          <span>{m.consentPre}<Link href="/yasal/kvkk-aydinlatma-metni" className="link font-semibold">{m.kvkkLink}</Link>{m.contactConsent}</span>
        </label>
        {state.errors?.kvkk && <p id="kvkk-err" className="error-text">{state.errors.kvkk}</p>}
      </div>
      <div><Submit>{m.sendMessage}</Submit></div>
    </form>
  );
}
