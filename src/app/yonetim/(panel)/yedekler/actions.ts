'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { isAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { backupNow, restoreBackup } from '@/lib/backup';

const TO = '/yonetim/yedekler';
async function must() { if (!(await isAdmin())) redirect('/yonetim/giris'); }
const done = (msg: string): never => { revalidatePath('/', 'layout'); redirect(`${TO}?ok=${encodeURIComponent(msg)}`); };
const fail = (msg: string): never => redirect(`${TO}?hata=${encodeURIComponent(msg)}`);

export async function backupNowAction() {
  await must();
  let name: string;
  try { name = backupNow('elle'); } catch { return fail('Yedek alınamadı. Disk alanını kontrol edin.'); }
  done(`Yedek alındı: ${name}`);
}

export async function restoreBackupAction(fd: FormData) {
  await must();
  const name = String(fd.get('name') ?? '');
  if (fd.get('onay') !== 'on') fail('Geri yüklemek için onay kutusunu işaretleyin.');
  // Oturumlar da veritabanında; eski yedekte bu oturum olmayacağından geri yüklemeden sonra yeniden yazılır (çıkış yapılmasın).
  const sid = (await cookies()).get('lz_admin')?.value.split('.')[0];
  const session = sid ? db().prepare('SELECT id, created_at, expires_at FROM sessions WHERE id = ?').get(sid) as { id: string; created_at: string; expires_at: string } | undefined : undefined;
  const r = restoreBackup(name);
  if ('error' in r) return fail(r.error);
  if (session) db().prepare('INSERT OR REPLACE INTO sessions (id, created_at, expires_at) VALUES (?, ?, ?)').run(session.id, session.created_at, session.expires_at);
  done(`Yedek geri yüklendi. Önceki durumun yedeği: ${r.safety}`);
}
