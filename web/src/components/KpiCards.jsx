import { motion } from 'framer-motion'
import { MapPin, AlertTriangle, Droplets, HelpCircle } from 'lucide-react'
import { riskKey, fmt } from '../lib/risk'

// 4 özet kart. Değerler JSON'dan HESAPLANIR, elle yazılmaz;
// böylece veri değişince kartlar kendiliğinden güncellenir.
export default function KpiCards({ regions }) {
  const withData = regions.filter((r) => r.latest_do_mg_l !== null)
  const avgDo = withData.length
    ? withData.reduce((s, r) => s + r.latest_do_mg_l, 0) / withData.length
    : null

  const cards = [
    { icon: MapPin, label: 'İzlenen istasyon', value: regions.length, color: '#17BEBB' },
    { icon: AlertTriangle, label: 'Yüksek riskli', value: regions.filter((r) => riskKey(r) === 'yuksek').length, color: '#EF4444' },
    { icon: Droplets, label: 'Ortalama son DO', value: fmt(avgDo, 1, ' mg/L'), color: '#38BDF8' },
    { icon: HelpCircle, label: 'Veri yetersiz', value: regions.filter((r) => riskKey(r) === 'bilinmiyor').length, color: '#64748B' },
  ]

  return (
    <motion.div
      className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 pt-6 sm:px-6 lg:grid-cols-4"
      initial="hidden"
      animate="show"
      // stagger: kartlar sırayla, 0,08 sn arayla gelir
      variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } } }}
    >
      {cards.map(({ icon: Icon, label, value, color }) => (
        <motion.div
          key={label}
          variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
          whileHover={{ y: -3 }}
          className="glass p-4"
        >
          <div className="flex items-center gap-2 text-sm text-muted">
            <Icon size={16} style={{ color }} />
            {label}
          </div>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
        </motion.div>
      ))}
    </motion.div>
  )
}
