import { RISK } from '../lib/risk'
import { longDate } from '../lib/snapshots'

// Tarihsel gün seçici. Seçim haritayı, kartları ve grafiği birlikte değiştirir.
export default function DatePicker({ dates, value, onChange }) {
  if (dates.length < 2) return null
  return (
    <div role="group" aria-label="Tarihsel gün seçin" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {dates.map((d) => {
        const active = d.date === value
        return (
          <button key={d.date} type="button" aria-pressed={active} onClick={() => onChange(d.date)}
            className={`rounded-xl border px-4 py-3 text-left transition-colors ${
              active ? 'border-cyan bg-cyan/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'}`}>
            <span className="flex items-center gap-2 font-medium">
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: RISK[d.risk_level]?.color }} />
              {longDate(d.date)}
            </span>
            <span className="mt-0.5 block text-sm text-muted">{d.label}</span>
          </button>
        )
      })}
    </div>
  )
}
