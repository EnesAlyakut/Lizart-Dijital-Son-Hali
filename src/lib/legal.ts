/** Eksik şirket bilgileri içeren başlangıç taslaklarını yayımlanmış metinlerden ayırır (Türkçe ve İngilizce taslaklar). */
export function isLegalDraft(body: string): boolean {
  const text = body.trim().toLocaleLowerCase('tr');
  if (!text) return true;
  const en = body.trim().toLowerCase();

  return /bu sayfa düzenlenebilir bir taslaktır/.test(text)
    || /\[\s*(?:şirket unvanı|firma unvanı|adres|e[-\s]?posta)\s*\]/.test(text)
    || /this page is an editable draft/.test(en)
    || /\[\s*(?:company name|address|e[-\s]?mail)\s*\]/.test(en);
}

// Kendi kendini doğrulama: İngilizce taslak da taslak sayılmalı.
console.assert(isLegalDraft('This page is an editable draft.') && isLegalDraft('[Company name], [address]') && !isLegalDraft('Final text.'), 'isLegalDraft');
