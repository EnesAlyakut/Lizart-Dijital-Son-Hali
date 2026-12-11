'use client';
import '@/lib/messages'; // sözlük kimliklerini istemcide de kaydeder
import { setTextOverrides, type TextOverrides as Map } from '@/lib/i18n';

// Veritabanındaki sabit yazı farklarını istemci bileşenlerine verir. Alt bileşenlerden önce çizildiği için
// pick() çağrıları sunucudakiyle aynı metni üretir (hidrasyon uyuşmazlığı olmaz).
export function TextOverrides({ map, version, children }: { map: Map; version: number; children: React.ReactNode }) {
  setTextOverrides(() => map, () => version);
  return <>{children}</>;
}
