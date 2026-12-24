import { motion } from 'framer-motion'
import { indexStatus, pct } from '../lib/risk'

// Küçük yardımcı bileşenler: detay panelinde ve analiz sekmesinde kullanılır.

// Risk olasılığı çubuğu (0–1 arası sayı -> dolan çubuk)
export function ProbabilityBar({ label, value }) {
  const width = value === null || value === undefined ? 0 : Math.round(value * 100)
  const color = value >= 0.7 ? '#EF4444' : value >= 0.4 ? '#F59E0B' : '#22C55E'
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-medium">{pct(value)}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${width}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

// NDCI / NDTI durum rozeti.
// JSON'da bu göstergeler sayı değil "yuksek/normal/veri_yetersiz" olarak geliyor.
// Elif sayısal değer eklerse burası ilerleme çubuğuna çevrilebilir.
export function IndexBadge({ name, hint, status }) {
  const s = indexStatus(status)
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">{name}</span>
        <span
          className="rounded-full px-2 py-0.5 text-xs font-medium"
          style={{ background: `${s.color}26`, color: s.color }}
        >
          {s.label}
        </span>
      </div>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  )
}

// Risk seviyesi rozeti (yüksek riskte nabız efekti)
export function RiskBadge({ riskInfo, pulse }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium"
      style={{ background: `${riskInfo.color}26`, color: riskInfo.color }}
    >
      <span className="relative flex h-2 w-2">
        {pulse && (
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full"
            style={{ background: riskInfo.color }}
            animate={{ scale: [1, 2.4], opacity: [0.8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
        <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: riskInfo.color }} />
      </span>
      {riskInfo.label} risk
    </span>
  )
}
