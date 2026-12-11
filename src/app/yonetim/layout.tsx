import type { Metadata } from 'next';
import './admin.css';

export const metadata: Metadata = { title: { default: 'Yönetim', template: '%s | Yönetim · Lizart Dijital' }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-bg">{children}</div>;
}
