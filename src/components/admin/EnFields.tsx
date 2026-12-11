/* İngilizce alanların yardımcıları. Düzenleme arayüzü için bkz. LangTabs.tsx (LangTabs, EnField). */

/** Liste ve "Başlık | Metin" alanlarını forma yazılacak metne çevirir. */
export const joinLines = (v?: string[]) => (v ?? []).join('\n');
export const joinPairs = <T,>(v: T[] | undefined, f: (x: T) => [string, string]) => (v ?? []).map((x) => f(x).join(' | ')).join('\n');
