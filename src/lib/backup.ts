import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { db, closeDb, DATA_DIR } from './db';
import { backupWith, backupDir, maybeDailyBackup } from './db-migrate';

// Veritabanı yedekleri: data/backups/lizart-<tarih>-<neden>.db. Görseller ve yazılar da veritabanında olduğu için
// tek dosya sitenin tamamını kapsar (teklif ekleri hariç: data/uploads).
const DIR = backupDir(DATA_DIR);
const NAME = /^lizart-[\w-]+\.db$/;

export type BackupInfo = { name: string; size: number; createdAt: string; reason: string };

export function listBackups(): BackupInfo[] {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR).filter((f) => NAME.test(f)).map((name) => {
    const st = fs.statSync(path.join(DIR, name));
    const reason = name.replace(/^lizart-\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}-?/, '').replace(/\.db$/, '') || 'yedek';
    return { name, size: st.size, createdAt: st.mtime.toISOString(), reason };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const backupNow = (reason = 'elle') => backupWith(db(), DATA_DIR, reason);
export const dailyBackupIfDue = () => maybeDailyBackup(db(), DATA_DIR);

/** Yedek dosyasının yolu; ad doğrulanır (dizin dışına çıkılamaz). */
export function backupPath(name: string): string | null {
  if (!NAME.test(name)) return null;
  const p = path.join(DIR, name);
  return fs.existsSync(p) ? p : null;
}

/** Seçilen yedeğe geri döner. Önce şimdiki durumun yedeği alınır; yedek dosyası bütünlük denetiminden geçmezse işlem yapılmaz. */
export function restoreBackup(name: string): { ok: true; safety: string } | { error: string } {
  const src = backupPath(name);
  if (!src) return { error: 'Yedek bulunamadı.' };
  try {
    const t = new DatabaseSync(src, { readOnly: true });
    const ok = (t.prepare('PRAGMA integrity_check').get() as { integrity_check: string }).integrity_check === 'ok';
    const hasSettings = !!t.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='settings'").get();
    t.close();
    if (!ok || !hasSettings) return { error: 'Yedek dosyası bozuk görünüyor; geri yükleme yapılmadı.' };
  } catch { return { error: 'Yedek dosyası açılamadı; geri yükleme yapılmadı.' }; }
  const safety = backupNow('geri-yukleme-oncesi');
  closeDb();
  const main = path.join(DATA_DIR, 'lizart.db');
  for (const ext of ['-wal', '-shm']) fs.rmSync(main + ext, { force: true });
  fs.copyFileSync(src, main);
  db(); // yeniden açar, gerekirse şema geçişlerini uygular
  return { ok: true, safety };
}
