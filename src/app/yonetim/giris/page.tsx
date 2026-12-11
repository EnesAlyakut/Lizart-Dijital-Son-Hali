import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { loginAction } from '../actions';
import { Logo } from '@/components/site/Logo';
import { Flash } from '@/components/admin/ui';
import { PasswordField } from './PasswordField';
import './login.css';

export const metadata = { title: 'Giriş' };

// Marka panelindeki soyut panel önizlemesi: gerçek veri yok, yalnızca çizgi ve şekillerle görünüm verir.
function PanelPreview() {
  return (
    <div className="lg-mock" aria-hidden="true">
      <div className="lg-card lg-card--main">
        <div className="lg-card__bar"><i /><i /><i /><span>Site düzenleyici</span></div>
        <div className="lg-card__body">
          <div className="lg-row"><b style={{ width: '46%' }} /><span className="lg-seg"><em>TR</em><em>EN</em></span></div>
          <b className="lg-line" style={{ width: '88%' }} />
          <b className="lg-line" style={{ width: '72%' }} />
          <div className="lg-thumbs"><span /><span /><span /></div>
          <div className="lg-row"><b style={{ width: '30%' }} /><span className="lg-btn">Yayınla</span></div>
        </div>
      </div>
      <div className="lg-card lg-card--msg">
        <span className="lg-ico"><svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4.5 7l7.5 6 7.5-6" /></svg></span>
        <div><strong>Yeni mesaj</strong><b className="lg-line" style={{ width: '120px' }} /></div>
      </div>
      <div className="lg-card lg-card--ok">
        <span className="lg-ico lg-ico--ok"><svg viewBox="0 0 20 20"><path d="M5 10.5l3.2 3.2L15 7" /></svg></span>
        <strong>Değişiklikler yayında</strong>
      </div>
    </div>
  );
}

export default async function Login({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  if (await isAdmin()) redirect('/yonetim');
  const { hata } = await searchParams;
  return (
    <main className="lg">
      {/* Marka paneli */}
      <aside className="lg-brand">
        <div className="lg-brand__top">
          <Logo light className="lg-brand__logo h-14 self-start" />
          <span className="lg-pill">Yönetim paneli</span>
        </div>
        <div className="lg-brand__copy">
          <p className="lg-brand__title">Sitenizi tek bir yerden, sakin ve hızlı yönetin.</p>
          <p className="lg-brand__lead">İçerikler, mesajlar ve siparişler; Türkçe ve İngilizce, tek panelde.</p>
        </div>
        <PanelPreview />
        <p className="lg-brand__foot">© {new Date().getFullYear()} Lizart Dijital<span aria-hidden="true">·</span><Link href="/">Siteyi görüntüle</Link></p>
      </aside>

      {/* Giriş formu */}
      <section className="lg-side">
        <form action={loginAction} className="lg-form">
          <div className="lg-head">
            <h1>Tekrar hoş geldiniz</h1>
            <p>Devam etmek için yönetici hesabınızla giriş yapın.</p>
          </div>
          <Flash hata={hata} />
          <div className="field">
            <label htmlFor="e">E-posta</label>
            <div className="lg-input">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4.5 7l7.5 6 7.5-6" /></svg>
              <input id="e" name="email" type="email" className="input" autoComplete="username" placeholder="ornek@lizartdijital.com" required />
            </div>
          </div>
          <PasswordField />
          <button className="btn btn-red lg-submit" type="submit">
            Giriş yap
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5" /></svg>
          </button>
          <p className="lg-note">Art arda çok sayıda hatalı denemeden sonra giriş 15 dakika kilitlenir.</p>
        </form>
        <Link href="/" className="lg-back">← Siteye dön</Link>
      </section>
    </main>
  );
}
