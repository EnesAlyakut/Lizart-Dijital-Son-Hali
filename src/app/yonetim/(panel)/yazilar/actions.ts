'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/auth';
import { listUiTexts, saveUiText } from '@/lib/ui-texts';

async function must() { if (!(await isAdmin())) redirect('/yonetim/giris'); }
const done = (to: string, msg: string): never => { revalidatePath('/', 'layout'); redirect(`${to}&ok=${encodeURIComponent(msg)}`); };
const fail = (to: string, msg: string): never => redirect(`${to}&hata=${encodeURIComponent(msg)}`);
const MAX = 2000;

/** Bir grubun yazılarını kaydeder. Yalnızca değişen satırlar yazılır; önce hepsi doğrulanır, sonra kaydedilir. */
export async function saveUiTextsAction(fd: FormData) {
  await must();
  const back = `/yonetim/yazilar?grup=${encodeURIComponent(String(fd.get('group') ?? '').slice(0, 40))}`;
  const current = new Map(listUiTexts().flatMap((g) => g.items).map((i) => [i.key, i]));
  const changes: [string, string, string][] = [];
  for (const [name, v] of fd.entries()) {
    if (!name.startsWith('tr:')) continue;
    const key = name.slice(3);
    const cur = current.get(key);
    if (!cur) fail(back, 'Bilinmeyen yazı anahtarı. Sayfayı yenileyip tekrar deneyin.');
    const tr = String(v).trim(), en = String(fd.get(`en:${key}`) ?? '').trim();
    if (tr.length > MAX || en.length > MAX) fail(back, `Bir yazı en fazla ${MAX} karakter olabilir (${key}).`);
    // Boş alan varsayılana döner; kayıtlı hâliyle aynıysa yazılmaz.
    if ((tr || cur!.defTr) === cur!.tr && (en || cur!.defEn) === cur!.en) continue;
    changes.push([key, tr, en]);
  }
  if (!changes.length) redirect(`${back}&ok=${encodeURIComponent('Değişiklik yoktu; bir şey kaydedilmedi.')}`);
  for (const [key, tr, en] of changes) saveUiText(key, tr, en);
  done(back, `${changes.length} yazı kaydedildi.`);
}
