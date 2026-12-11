import fs from 'node:fs/promises';
import path from 'node:path';
import { isAdmin } from '@/lib/auth';
import { getLead } from '@/lib/data';
import { UPLOAD_DIR } from '@/lib/db';
import { mimeFor } from '@/lib/upload';

// Teklif ekini yalnızca yönetici indirebilir.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new Response('Yetkisiz', { status: 401 });
  const lead = getLead(Number((await params).id));
  if (!lead?.filePath || !/^[a-f0-9]{32}\.\w+$/.test(lead.filePath)) return new Response('Bulunamadı', { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, lead.filePath));
    return new Response(new Uint8Array(buf), {
      headers: { 'Content-Type': mimeFor(lead.filePath), 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(lead.fileName || lead.filePath)}`, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return new Response('Bulunamadı', { status: 404 });
  }
}
