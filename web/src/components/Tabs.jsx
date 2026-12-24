import { motion } from 'framer-motion'
import { Map, BarChart3, FlaskConical } from 'lucide-react'

export const TABS = [
  { key: 'harita', label: 'Harita', icon: Map },
  { key: 'analiz', label: 'Analiz', icon: BarChart3 },
  { key: 'senaryo', label: 'Senaryo Dene', icon: FlaskConical },
]

// Sekmeler. Seçili sekmenin arkasındaki vurgu kutusu "layoutId" sayesinde
// bir sekmeden diğerine kayarak geçer (Framer Motion'ın ortak düzen animasyonu).
export default function Tabs({ active, onChange }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <div className="glass inline-flex gap-1 p-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors sm:px-4 ${
              active === key ? 'text-deep' : 'text-muted hover:text-ink'
            }`}
          >
            {active === key && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-xl bg-cyan"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <Icon size={16} className="relative" />
            <span className="relative font-medium">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
