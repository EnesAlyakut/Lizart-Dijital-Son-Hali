import 'server-only';
import { headers } from 'next/headers';
import { DEFAULT_LANG, isLang, type Lang } from './i18n';
import './ui-texts'; // sabit yazıları veritabanından pick()'e bağlar

// Geçerli isteğin dili. proxy.ts her site isteğine x-lang başlığını ekler; panel gibi diğer yerlerde Türkçe döner.
// Sunucu bileşenleri, sunucu eylemleri ve yardımcılar bunu çağırabilir; istemci bileşenleri useLang() kullanır.
export async function getLang(): Promise<Lang> {
  const v = (await headers()).get('x-lang');
  return isLang(v) ? v : DEFAULT_LANG;
}
