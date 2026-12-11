'use client';
import Link from '@/components/i18n/Link';
import { useActionState, useEffect, useRef, useState } from 'react';
import { sendQuote } from './actions';
import { BUDGETS, STARTS, ACCEPT, MAX_FILE_MB } from './options';
import { Field, Submit, Guard, FormMessage } from '@/components/forms/fields';
import type { FormState } from '@/lib/forms';
import { pick } from '@/lib/i18n';
import { formsMsg } from '@/lib/messages/forms';
import { useLang } from '@/components/i18n/useLang';

// value: kaydedilen Türkçe ad; label: görünen (dile göre) ad.
type Opt = { value: string; label: string };

const initial: FormState = { ok: false, message: '' };

export function QuoteForm({ token, services, packages, preService, prePackage }: { token: string; services: Opt[]; packages: Opt[]; preService: string[]; prePackage: string }) {
  const m = pick(useLang(), formsMsg);
  const [state, action, pending] = useActionState(sendQuote, initial);
  const form = useRef<HTMLFormElement>(null);
  const [fileErr, setFileErr] = useState('');
  // Başarı ekranında seçilen paketi göstermek için gönderim anındaki seçim saklanır.
  const [sentPackage, setSentPackage] = useState('');
  const sentPackageLabel = packages.find((x) => x.value === sentPackage)?.label;
  const chosen = state.values?.services !== undefined ? state.values.services.split(',') : preService;
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  if (state.ok) {
    return (
      <div className="form-success card grid gap-5 p-8 md:p-10" role="status">
        <span className="form-success__icon grid h-12 w-12 place-items-center rounded-full bg-red text-ink" aria-hidden="true"><svg viewBox="0 0 16 16" className="h-6 w-6"><path d="M4 8.4l2.6 2.6L12 5.6" pathLength={1} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        <h2 className="text-3xl">{m.thanksName(state.values?.name ?? '')}</h2>
        <p className="text-ink-2">{state.message}{m.quoteOkRest}</p>
        <dl className="grid gap-2 border-t border-line pt-5 text-[0.9688rem]">
          <div><dt className="inline font-semibold">{m.servicesDt}</dt><dd className="inline">{state.values?.services}</dd></div>
          {sentPackageLabel && <div><dt className="inline font-semibold">{m.packageDt}</dt><dd className="inline">{sentPackageLabel}</dd></div>}
          {state.values?.file && <div><dt className="inline font-semibold">{m.attachmentDt}</dt><dd className="inline">{state.values.file}</dd></div>}
        </dl>
        <div className="flex flex-wrap gap-3"><Link href="/hizmetler" className="btn btn-line">{m.browseServices}</Link><Link href="/" className="btn btn-dark">{m.homeBtn}</Link></div>
      </div>
    );
  }

  return (
    <form ref={form} action={action} onSubmit={(e) => setSentPackage(String(new FormData(e.currentTarget).get('package') ?? ''))} aria-busy={pending} className="lz-form card relative grid gap-6 p-6 md:p-9" noValidate>
      <div><h2 className="text-2xl">{m.projectInfo}</h2><p className="mt-2 text-sm text-muted">{m.projectInfoHint}</p></div>
      <Guard token={token} />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label={m.name} state={state}>{(p) => <input {...p} name="name" className="input" autoComplete="name" maxLength={120} required />}</Field>
        <Field name="company" label={m.company} optional state={state}>{(p) => <input {...p} name="company" className="input" autoComplete="organization" maxLength={160} />}</Field>
        <Field name="email" label={m.email} state={state}>{(p) => <input {...p} name="email" type="email" className="input" autoComplete="email" maxLength={160} required />}</Field>
        <Field name="phone" label={m.phone} optional state={state}>{(p) => <input {...p} name="phone" type="tel" className="input" autoComplete="tel" maxLength={30} />}</Field>
      </div>

      <fieldset className="field" tabIndex={-1} aria-invalid={state.errors?.services ? true : undefined} aria-describedby={state.errors?.services ? 'svc-err' : undefined}>
        <legend className="mb-1">{m.servicesLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {services.map((s) => <label key={s.value} className="chip-check"><input type="checkbox" name="services" value={s.value} defaultChecked={chosen.includes(s.value)} /><span>{s.label}</span></label>)}
        </div>
        {state.errors?.services && <p id="svc-err" className="error-text">{state.errors.services}</p>}
      </fieldset>

      <div className="grid items-end gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field name="package" label={m.package} optional state={state}>{(p) => (
          <select {...p} name="package" className="input" defaultValue={p.defaultValue ?? prePackage}><option value="">{m.notChosen}</option>{packages.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
        )}</Field>
        <Field name="budget" label={m.budget} optional state={state}>{(p) => (
          <select {...p} name="budget" className="input"><option value="">{m.noBudget}</option>{BUDGETS.map((x, i) => <option key={x} value={x}>{m.budgets[i]}</option>)}</select>
        )}</Field>
        <Field name="startTime" label={m.start} optional state={state}>{(p) => (
          <select {...p} name="startTime" className="input"><option value="">{m.notChosen}</option>{STARTS.map((x, i) => <option key={x} value={x}>{m.starts[i]}</option>)}</select>
        )}</Field>
      </div>

      <Field name="message" label={m.projectDesc} state={state} hint={m.projectDescHint}>{(p) => <textarea {...p} name="message" className="input min-h-40" maxLength={6000} required />}</Field>

      <div className="field">
        <label htmlFor="f-file">{m.fileLabel}<span className="font-normal text-muted">{m.fileOptional}</span></label>
        <input id="f-file" name="file" type="file" accept={ACCEPT} aria-invalid={fileErr || state.errors?.file ? true : undefined} aria-describedby={`f-file-hint${fileErr || state.errors?.file ? ' f-file-err' : ''}`} className="input file:mr-4 file:rounded-full file:border-0 file:bg-stone file:px-4 file:py-2 file:font-semibold"
          onChange={(e) => { const f = e.target.files?.[0]; if (f && f.size > MAX_FILE_MB * 1024 * 1024) { setFileErr(m.fileTooBig(MAX_FILE_MB)); e.target.value = ''; } else setFileErr(''); }} />
        <p id="f-file-hint" className="hint">{m.fileHint(MAX_FILE_MB)}</p>
        {(fileErr || state.errors?.file) && <p id="f-file-err" className="error-text" role="alert">{fileErr || state.errors?.file}</p>}
      </div>

      <div className="grid gap-1">
        <label className="flex items-start gap-3 text-[0.9375rem]">
          <input type="checkbox" name="kvkk" required aria-invalid={state.errors?.kvkk ? true : undefined} aria-describedby={state.errors?.kvkk ? 'quote-kvkk-err' : undefined} className="mt-1 h-5 w-5 shrink-0 accent-[#93C572]" />
          <span>{m.consentPre}<Link href="/yasal/kvkk-aydinlatma-metni" className="link font-semibold">{m.kvkkLink}</Link>{m.quoteConsent}</span>
        </label>
        {state.errors?.kvkk && <p id="quote-kvkk-err" className="error-text">{state.errors.kvkk}</p>}
      </div>
      <div><Submit>{m.sendQuote}</Submit></div>
    </form>
  );
}
