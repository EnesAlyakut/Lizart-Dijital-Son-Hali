'use server';
import { z } from 'zod';
import { createLead } from '@/lib/data';
import { guard, fieldErrors, rules, type FormState } from '@/lib/forms';
import { getLang } from '@/lib/i18n-server';
import { pick } from '@/lib/i18n';
import { formsMsg } from '@/lib/messages/forms';

export async function sendContact(_: FormState, fd: FormData): Promise<FormState> {
  const lang = await getLang();
  const m = pick(lang, formsMsg);
  const { str, email, phone, consent } = rules(lang);
  const schema = z.object({
    name: str(120, m.name),
    email,
    phone: phone(false),
    message: str(4000, m.messageLabel),
    kvkk: consent,
  });
  const values = Object.fromEntries(['name', 'email', 'phone', 'message'].map((k) => [k, String(fd.get(k) ?? '')]));
  const blocked = await guard(fd, 'contact');
  if (blocked) return { ok: false, message: blocked, values };
  const parsed = schema.safeParse({ ...values, kvkk: fd.get('kvkk') });
  if (!parsed.success) return { ok: false, message: m.checkFields, errors: fieldErrors(parsed.error), values };
  const d = parsed.data;
  try {
    createLead({ type: 'contact', name: d.name, company: '', email: d.email, phone: d.phone, services: [], message: d.message, budget: '', startTime: '', fileName: null, filePath: null });
  } catch {
    return { ok: false, message: m.contactSaveFailed, values };
  }
  return { ok: true, message: m.contactOk };
}
