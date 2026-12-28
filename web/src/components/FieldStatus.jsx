import { Upload, Trash2, Info } from 'lucide-react'
import { DAYS_NEEDED } from '../lib/fieldData'

// Tahmin için kaç gün ölçüm toplandığını gösteren dört parçalı çubuk
export function Readiness({ days }) {
  return (
    <div>
      <p className="flex justify-between text-sm">
        <span className="text-muted">Tahmin için art arda ölçüm</span>
        <span className="font-medium">{days} / {DAYS_NEEDED} gün</span>
      </p>
      <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {Array.from({ length: DAYS_NEEDED }, (_, i) => (
          <span key={i} className={`h-1.5 rounded-full ${i < days ? 'bg-cyan' : 'bg-white/10'}`} />
        ))}
      </div>
    </div>
  )
}

export function AddButton({ onAdd, children = 'Kurum verisi ekle' }) {
  return (
    <button type="button" onClick={onAdd}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan px-4 py-2.5 font-semibold text-deep transition-opacity hover:opacity-90">
      <Upload size={16} /> {children}
    </button>
  )
}

// Ölçümü kurumdan gelen istasyonda: kaynak, hazırlık durumu ve sonucun ne kadar güvenilir olduğu
export default function FieldStatus({ region, onAdd, onRemove }) {
  const { from, sample, sources, days, total } = region.field
  const left = DAYS_NEEDED - days
  const note = from === 'model'
    ? 'Bu yüzdeler modelden geliyor, ama model bu gölde henüz doğrulanmadı.'
    : left > 0
      ? `Bu sonuç son ölçümden, basit kurallarla çıkarıldı. Model tahmini için art arda ${left} gün daha gerekli.`
      : 'Bu sonuç son ölçümden, basit kurallarla çıkarıldı. Ölçümler yeterli, ama tahmin servisi şu an kapalı.'

  return (
    <div className="mt-5 space-y-4">
      {sample && (
        <p className="rounded-lg bg-risk-mid/15 px-3 py-2 text-sm font-medium text-amber-200">Örnek veri: gerçek ölçüm değildir.</p>
      )}
      <Readiness days={days} />
      <p className="flex gap-2 text-sm text-muted"><Info size={16} className="mt-0.5 shrink-0" /> {note}</p>
      <p className="text-sm text-muted">Kaynak: <span className="text-ink">{sources.join(', ')}</span>, {total} günlük ölçüm</p>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <button type="button" onClick={onAdd} className="flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 transition-colors hover:border-cyan hover:bg-cyan/10">
          <Upload size={15} /> Ölçüm ekle
        </button>
        <button type="button" onClick={onRemove} className="flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 transition-colors hover:border-risk-high hover:bg-risk-high/10">
          <Trash2 size={15} /> Verileri kaldır
        </button>
      </div>
    </div>
  )
}
