import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pick, type Lang } from './i18n';
import { formsMsg } from './messages/forms';

// Yüklenen dosya kontrolü: uzantı, boyut ve dosyanın gerçek imzası (ilk baytlar) birlikte doğrulanır.
type Kind = { ext: string[]; sig: (b: Buffer) => boolean; mime: string };
const zip = (b: Buffer) => b.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
export const KINDS: Record<string, Kind> = {
  pdf: { ext: ['pdf'], sig: (b) => b.subarray(0, 4).toString() === '%PDF', mime: 'application/pdf' },
  png: { ext: ['png'], sig: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), mime: 'image/png' },
  jpg: { ext: ['jpg', 'jpeg'], sig: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, mime: 'image/jpeg' },
  webp: { ext: ['webp'], sig: (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP', mime: 'image/webp' },
  docx: { ext: ['docx'], sig: zip, mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  xlsx: { ext: ['xlsx'], sig: zip, mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  pptx: { ext: ['pptx'], sig: zip, mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
  zip: { ext: ['zip'], sig: zip, mime: 'application/zip' },
};

export const mimeFor = (name: string) => Object.values(KINDS).find((k) => k.ext.includes(path.extname(name).slice(1).toLowerCase()))?.mime ?? 'application/octet-stream';

/** Dosyayı doğrulayıp rastgele adla kaydeder. Hata varsa kullanıcıya gösterilecek mesajı döndürür. */
export async function saveUpload(file: File, dir: string, allowed: string[], maxBytes: number, lang: Lang = 'tr'): Promise<{ stored: string; original: string } | { error: string }> {
  const m = pick(lang, formsMsg);
  if (file.size > maxBytes) return { error: m.fileTooBig(Math.round(maxBytes / 1024 / 1024)) };
  const ext = path.extname(file.name).slice(1).toLowerCase();
  const kind = allowed.map((k) => KINDS[k]).find((k) => k?.ext.includes(ext));
  if (!kind) return { error: m.fileType };
  const buf = Buffer.from(await file.arrayBuffer());
  if (!kind.sig(buf)) return { error: m.fileMismatch };
  const stored = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  await fs.mkdir(dir, { recursive: true });
  // dir çalışma anında belirlenir (DATA_DIR); izleyicinin tüm projeyi pakete katmaması için yok sayılır
  await fs.writeFile(path.join(/* turbopackIgnore: true */ dir, stored), buf);
  const original = path.basename(file.name).replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(0, 120);
  return { stored, original };
}
