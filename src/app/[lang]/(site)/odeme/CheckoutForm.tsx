'use client';
import Link from '@/components/i18n/Link';
import { useActionState } from 'react';
import { placeOrder } from './actions';
import { Field, Submit, Guard, FormMessage } from '@/components/forms/fields';
import { CartSummary, useResolvedCart } from '@/components/commerce/CartSummary';
import type { FormState } from '@/lib/forms';
import { useLang } from '@/components/i18n/useLang';
import { pick } from '@/lib/i18n';
import { commerceMsg } from '@/lib/messages/commerce';

const initial: FormState = { ok: false, message: '' };

export function CheckoutForm({ token, testMode }: { token: string; testMode: boolean }) {
  const m = pick(useLang(), commerceMsg);
  const [state, action] = useActionState(placeOrder, initial);
  const { lines, data } = useResolvedCart();
  // Sepet yüklenene kadar da boş sayılır: test uyarısı ve gönder düğmesi veri gelmeden görünmez.
  const empty = !data || !data.items.length;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
      <div>
        <h2 className="text-2xl">{m.orderSummary}</h2>
        <div className="mt-6"><CartSummary editable={false} /></div>
        <p className="mt-4"><Link href="/sepet" className="link">{m.editCart}</Link></p>
      </div>
      {!empty && (
        <form action={action} className="lz-form card relative grid content-start gap-5 p-6 md:p-8" noValidate>
          <h2 className="text-2xl">{m.billing}</h2>
          {testMode && <p className="rounded-2xl border-2 border-dashed border-red px-4 py-3 font-semibold">{m.testNotice}</p>}
          <Guard token={token} />
          <input type="hidden" name="cart" value={JSON.stringify(lines ?? [])} />
          <FormMessage state={state} />
          <Field name="name" label={m.name} state={state}>{(p) => <input {...p} name="name" className="input" autoComplete="name" required />}</Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="email" label={m.email} state={state}>{(p) => <input {...p} name="email" type="email" className="input" autoComplete="email" required />}</Field>
            <Field name="phone" label={m.phone} state={state}>{(p) => <input {...p} name="phone" type="tel" className="input" autoComplete="tel" required />}</Field>
          </div>
          <Field name="company" label={m.company} optional state={state}>{(p) => <input {...p} name="company" className="input" autoComplete="organization" />}</Field>
          <Field name="note" label={m.note} optional state={state}>{(p) => <textarea {...p} name="note" className="input min-h-24" />}</Field>
          <div className="grid gap-1">
            <label className="flex items-start gap-3 text-[0.9375rem]">
              <input type="checkbox" name="terms" required aria-invalid={state.errors?.terms ? true : undefined} aria-describedby={state.errors?.terms ? 'checkout-terms-err' : undefined} className="mt-1 h-5 w-5 shrink-0 accent-[#93C572]" />
              <span>{m.termsStart}<Link href="/yasal/hizmet-kosullari" className="link font-semibold">{m.termsLink}</Link>{m.termsAnd}<Link href="/yasal/kvkk-aydinlatma-metni" className="link font-semibold">{m.privacyLink}</Link>{m.termsEnd}</span>
            </label>
            {state.errors?.terms && <p id="checkout-terms-err" className="error-text">{state.errors.terms}</p>}
          </div>
          <p className="hint">{m.cardHint}</p>
          <Submit pending={m.creating}>{testMode ? m.submitTest : m.submitLive}</Submit>
        </form>
      )}
    </div>
  );
}
