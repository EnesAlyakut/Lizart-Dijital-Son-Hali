'use server';
import { z } from 'zod';
import { createLead, listServices } from '@/lib/data';
import { UPLOAD_DIR } from '@/lib/db';
import { saveUpload } from '@/lib/upload';
import { guard, fieldErrors, rules, type FormState } from '@/lib/forms';
import { getLang } from '@/lib/i18n-server';
import { localize, pick } from '@/lib/i18n';
import { formsMsg } from '@/lib/messages/forms';
import { BUDGETS, STARTS, ALLOWED_FILES, MAX_FILE_MB } from './options';

export async function sendQuote(_: FormState, fd: FormData): Promise<FormState> {
  const lang = await getLang();
  const m = pick(lang, formsMsg);
  const { str, email, phone, consent } = rules(lang);
  // Seçenek değerleri her dilde Türkçe kaydedilir; yalnızca görünen etiket çevrilir.
  const schema = z.object({
    name: str(120, m.name),
    company: str(160, m.company, false),
    email,
    phone: phone(false),
    services: z.array(z.string()).min(1, m.pickService),
    package: z.string().max(80),
    message: str(6000, m.projectDesc),
    budget: z.string().refine((v) => !v || BUDGETS.includes(v), m.badBudget),
    startTime: z.string().refine((v) => !v || STARTS.includes(v), m.badStart),
    kvkk: consent,
  });
  const values = Object.fromEntries(['name', 'company', 'email', 'phone', 'package', 'message', 'budget', 'startTime'].map((k) => [k, String(fd.get(k) ?? '')]));
  const services = fd.getAll('services').map(String);
  const keep = { ...values, services: services.join(',') };
  const blocked = await guard(fd, 'quote');
  if (blocked) return { ok: false, message: blocked, values: keep };

  const parsed = schema.safeParse({ ...values, services, kvkk: fd.get('kvkk') });
  if (!parsed.success) return { ok: false, message: m.checkFields, errors: fieldErrors(parsed.error), values: keep };
  const d = parsed.data;
  const label = new Map(listServices().map((s) => [s.title, localize(s, lang).title]));
  const chosen = d.services.filter((s) => label.has(s));
  if (!chosen.length) return { ok: false, message: m.pickServiceList, errors: { services: m.pickService }, values: keep };

  let fileName: string | null = null, filePath: string | null = null;
  const file = fd.get('file');
  if (file instanceof File && file.size > 0) {
    const r = await saveUpload(file, UPLOAD_DIR, ALLOWED_FILES, MAX_FILE_MB * 1024 * 1024, lang);
    if ('error' in r) return { ok: false, message: r.error, errors: { file: r.error }, values: keep };
    fileName = r.original; filePath = r.stored;
  }

  try {
    createLead({
      type: 'quote', name: d.name, company: d.company, email: d.email, phone: d.phone, services: chosen,
      message: d.package ? `Paket: ${d.package}\n\n${d.message}` : d.message,
      budget: d.budget, startTime: d.startTime, fileName, filePath,
    });
  } catch {
    return { ok: false, message: m.quoteSaveFailed, values: keep };
  }
  return { ok: true, message: m.quoteOk, values: { name: d.name, services: chosen.map((s) => label.get(s)).join(', '), file: fileName ?? '' } };
}
