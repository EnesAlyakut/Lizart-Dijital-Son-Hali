// Panel sayfaları arasında geçerken anında görünen iskelet.
export default function PanelLoading() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Sayfa yükleniyor…</span>
      <div aria-hidden="true">
        <div className="adm-skel mb-3 h-4 w-28" />
        <div className="adm-skel mb-10 h-9 w-64" />
        <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="adm-skel h-24" />)}</div>
        <div className="mt-8 grid gap-3">{[0, 1, 2, 3].map((i) => <div key={i} className="adm-skel h-16" />)}</div>
      </div>
    </div>
  );
}
