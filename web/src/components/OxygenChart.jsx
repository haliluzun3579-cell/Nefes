import { useState } from 'react'
import { ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, ReferenceArea, CartesianGrid } from 'recharts'
import { Eye, EyeOff } from 'lucide-react'
import { fmt } from '../lib/risk'
import { shortDate, longDate } from '../lib/snapshots'

// ---------------------------------------------------------------
// Seçili günden önceki 30 günün GERÇEK oksijen ölçümleri.
// Model günlük mg/L değeri üretmez, yalnızca risk yüzdesi verir; bu yüzden
// geleceğe tahmin çizgisi çizmiyoruz. "Sonra ne oldu?" düğmesi, tahminden
// sonraki 7 günün gerçek ölçümlerini açar: tahmin doğru muydu, görülür.
// ---------------------------------------------------------------
export default function OxygenChart({ region, threshold = 5, height = 260 }) {
  const [reveal, setReveal] = useState(false)
  const past = region.history ?? []
  const after = region.actual_after ?? []

  if (!past.length) {
    return (
      <div className="grid place-items-center rounded-xl border border-dashed border-white/15 px-4 text-center text-sm text-muted" style={{ height }}>
        Bu istasyon için ölçüm serisi yok.
      </div>
    )
  }

  const today = past.at(-1)
  // Sonraki günler ayrı bir sütunda ("sonra"); çizgi bugünden başlasın diye bugünün değeri de eklenir
  const rows = [
    ...past.map((d) => ({ date: d.date, ort: d.do_mg_l, min: d.do_min_mg_l, sonra: reveal && d === today ? d.do_min_mg_l : null })),
    ...(reveal ? after.map((d) => ({ date: d.date, sonra: d.do_min_mg_l })) : []),
  ]
  const values = rows.flatMap((r) => [r.ort, r.min, r.sonra]).filter((v) => v != null)
  const low = Math.min(threshold - 1, Math.floor(Math.min(...values)))
  const high = Math.ceil(Math.max(...values))
  const firstDrop = after.find((d) => d.do_min_mg_l !== null && d.do_min_mg_l < threshold)

  return (
    <div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
            <ReferenceArea y1={low} y2={threshold} fill="#EF4444" fillOpacity={0.07} />
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="date" tickFormatter={shortDate} minTickGap={34} stroke="#8FA6B6" tickLine={false} axisLine={false} fontSize={12} tickMargin={8} />
            <YAxis domain={[low, high]} allowDecimals={false} stroke="#8FA6B6" tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip
              contentStyle={{ background: '#0B1D30', border: '1px solid rgba(23,190,187,0.4)', borderRadius: 8, fontSize: 13 }}
              labelStyle={{ color: '#8FA6B6' }}
              labelFormatter={(d) => (d ? longDate(d) : '')}
              formatter={(v, name) => [fmt(v, 1, ' mg/L'), name]}
            />
            <ReferenceLine y={threshold} stroke="#EF4444" strokeDasharray="6 5" />
            {reveal && <ReferenceLine x={today.date} stroke="#8FA6B6" strokeDasharray="2 4" />}
            <Line name="Günlük ortalama" dataKey="ort" stroke="#5F8CA3" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            <Line name="Günün en düşüğü" dataKey="min" stroke="#17BEBB" strokeWidth={2.5} dot={false} animationDuration={800} />
            <Line name="Sonra ölçülen en düşük" dataKey="sonra" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 3, fill: '#F59E0B', strokeWidth: 0 }} animationDuration={800} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5"><i className="h-0.5 w-4 bg-cyan" /> Günün en düşüğü</span>
        <span className="flex items-center gap-1.5"><i className="h-0.5 w-4 bg-[#5F8CA3]" /> Ortalama</span>
        <span className="flex items-center gap-1.5"><i className="w-4 border-t-2 border-dashed border-risk-high" /> Kritik sınır, {threshold} mg/L</span>
      </div>

      {after.length > 0 && (
        <div className="mt-3">
          <button type="button" onClick={() => setReveal(!reveal)} aria-expanded={reveal}
            className="inline-flex items-center gap-2 rounded-lg border border-risk-mid/50 px-3 py-2 text-sm text-amber-200 transition-colors hover:bg-risk-mid/10">
            {reveal ? <EyeOff size={16} /> : <Eye size={16} />}
            {reveal ? 'Sonraki günleri gizle' : 'Sonra gerçekte ne oldu?'}
          </button>
          {reveal && (
            <p className="mt-2 text-sm">
              {firstDrop
                ? `${longDate(firstDrop.date)} günü oksijen ${fmt(firstDrop.do_min_mg_l)} mg/L’ye indi.`
                : 'Sonraki 7 günde oksijen kritik sınırın altına inmedi.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
