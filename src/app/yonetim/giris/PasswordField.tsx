'use client';
import { useState } from 'react';

// Şifre alanı: kilit simgesi ve göster/gizle düğmesi.
export function PasswordField() {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor="p">Şifre</label>
      <div className="lg-input">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>
        <input id="p" name="password" type={show ? 'text' : 'password'} className="input" autoComplete="current-password" required />
        <button type="button" className="lg-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Şifreyi gizle' : 'Şifreyi göster'} aria-pressed={show}>
          {show
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a16.6 16.6 0 0 1-2.9 3.4M6.2 7.8C4.2 9.4 3 12 3 12s4 6 9 6a8.6 8.6 0 0 0 4-1M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6z" /><circle cx="12" cy="12" r="3" /></svg>}
        </button>
      </div>
    </div>
  );
}
