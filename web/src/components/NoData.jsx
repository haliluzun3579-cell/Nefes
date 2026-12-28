import { Readiness, AddButton } from './FieldStatus'

// Ölçümü olmayan istasyon için: neden boş olduğunu ve ne gerektiğini anlatır.
export default function NoData({ region, onAdd }) {
  return (
    <div className="mt-5 rounded-xl border border-risk-none/50 bg-risk-none/10 p-4 sm:p-5">
      <p className="font-semibold">Veri yetersizliğinden dolayı model tahminde bulunamamıştır.</p>
      <p className="mt-2 leading-relaxed text-muted">{region.interpretation}</p>
      <div className="mt-4"><Readiness days={0} /></div>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Her gün için ortalama oksijen, en düşük oksijen ve su sıcaklığı gerekir.
      </p>
      <div className="mt-4"><AddButton onAdd={onAdd} /></div>
      <p className="mt-3 text-xs leading-relaxed text-muted">Prototip: Gerçek sistemde yalnızca yetkili kurumlar veri ekleyebilecek.</p>
    </div>
  )
}
