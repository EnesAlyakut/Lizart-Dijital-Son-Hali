'use client';
import { useLayoutEffect, useRef } from 'react';

// İlk yüklemede hiçbir şey gizlenmez (LCP beklemez); yalnızca site içi gezinmede yeni sayfa içeriği kısa bir süzülmeyle gelir.
let firstPaintDone = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const ran = useRef(false); // StrictMode'da efekt iki kez çalışır; ilk sayfa yanlışlıkla canlandırılmasın
  useLayoutEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (firstPaintDone) el.current?.classList.add('route-in');
    firstPaintDone = true;
  }, []);
  return <div ref={el}>{children}</div>;
}
