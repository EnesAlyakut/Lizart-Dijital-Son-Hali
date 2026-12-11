import fs from 'node:fs';
import { Readable } from 'node:stream';
import { isAdmin } from '@/lib/auth';
import { backupPath } from '@/lib/backup';

// Yedek dosyasını indirir. Yalnızca yönetici; ad backupPath ile doğrulanır (dizin dışına çıkılamaz).
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await isAdmin())) return new Response('Bulunamadı', { status: 404 });
  const { name } = await params;
  const file = backupPath(name);
  if (!file) return new Response('Bulunamadı', { status: 404 });
  const { size } = fs.statSync(file);
  return new Response(Readable.toWeb(fs.createReadStream(file)) as ReadableStream, {
    headers: {
      'Content-Type': 'application/vnd.sqlite3',
      'Content-Length': String(size),
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
