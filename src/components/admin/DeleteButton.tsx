'use client';

/** Silmeden önce onay soran düğme. Sunucu eylemine yalnızca onaylanırsa gönderilir. */
export function DeleteButton({ id, name, action }: { id: number; name: string; action: (fd: FormData) => Promise<void> }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(`“${name}” kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn btn-sm border-[#E8C2BE] text-[#8C1D18] hover:border-[#B3261E] hover:bg-[#FBE9E7]" aria-label={`${name} kaydını sil`}>Sil</button>
    </form>
  );
}
