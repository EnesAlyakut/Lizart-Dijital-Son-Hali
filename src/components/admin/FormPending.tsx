'use client';
import { useFormStatus } from 'react-dom';

/** Kaydetme çubuğunun içi: gönderilirken düğmeler kilitlenir (çift kayıt olmaz), ilerleme çizgisi ve "Kaydediliyor…" görünür. */
export function FormPending({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <>
      <span className={`adm-progress ${pending ? 'is-on' : ''}`} aria-hidden="true" />
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      <span role="status" aria-live="polite" className="self-center text-sm font-semibold text-[#3F6B22]">{pending ? 'Kaydediliyor…' : ''}</span>
    </>
  );
}
