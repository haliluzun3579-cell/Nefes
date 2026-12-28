import { motion } from 'framer-motion'
import { FILTERS, RISK, riskKey } from '../lib/risk'

// Risk filtre butonları. Her butonda o gruptaki istasyon sayısı da yazar.
export default function RiskFilter({ regions, value, onChange }) {
  const count = (key) =>
    key === 'tumu' ? regions.length : regions.filter((r) => riskKey(r) === key).length

  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map(({ key, label }) => {
        const active = value === key
        const color = RISK[key]?.color ?? '#17BEBB'
        return (
          <motion.button
            key={key}
            whileTap={{ scale: 0.95 }}
            onClick={() => onChange(key)}
            className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors"
            style={{
              borderColor: active ? color : 'rgba(255,255,255,0.12)',
              background: active ? `${color}26` : 'rgba(255,255,255,0.03)',
              color: active ? '#E6F1F5' : '#8FA6B6',
            }}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: color }} />
            {label}
            <span className="rounded-full bg-white/10 px-1.5 text-xs">{count(key)}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
