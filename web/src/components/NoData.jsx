// Ölçümü olmayan istasyon için: neden boş olduğunu ve ne gerektiğini anlatır.
export default function NoData({ region }) {
  return (
    <div className="mt-5 rounded-xl border border-risk-none/50 bg-risk-none/10 p-4 sm:p-5">
      <p className="font-semibold">Veri yetersizliğinden dolayı model tahminde bulunamamıştır.</p>
      <p className="mt-2 leading-relaxed text-muted">{region.interpretation}</p>
      <p className="mt-4 font-medium">Tahmin için gereken veriler</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted">
        <li>Her gün ölçülen oksijen (günün en düşüğü ve ortalaması)</li>
        <li>Her gün ölçülen su sıcaklığı</li>
        <li>Modelin burada doğru çalıştığını sınayacak kadar geçmiş kayıt</li>
      </ul>
    </div>
  )
}
