// Her panel sayfasında yeniden takılır; sayfa geçişinde yumuşak giriş animasyonu sağlar.
export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  return <div className="adm-page">{children}</div>;
}
