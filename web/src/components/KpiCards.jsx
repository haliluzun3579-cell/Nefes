import { MapPin, AlertTriangle, Droplets, Target } from 'lucide-react'
import { RISK, riskKey, fmt, pct } from '../lib/risk'

// 4 özet kart. Değerler JSON'dan HESAPLANIR, elle yazılmaz;
// seçilen tarih değişince kartlar kendiliğinden güncellenir.
export default function KpiCards({ regions, metrics }) {
  const main = regions.find((r) => r.data_status === 'ok')
  const noData = regions.filter((r) => riskKey(r) === 'bilinmiyor').length
  const caught = metrics?.comparison_3d?.[0]?.yakalanan
  const key = main ? riskKey(main) : 'bilinmiyor'

  const cards = [
    { icon: AlertTriangle, label: '3 günlük risk', value: main ? pct(main.risk_probability_3d) : '—', note: `${RISK[key].label} risk (3–7 gün)`, color: RISK[key].color },
    { icon: Droplets, label: 'Günün en düşük oksijeni', value: fmt(main?.latest_do_min_mg_l ?? main?.latest_do_mg_l, 1, ' mg/L'), note: `Su sıcaklığı ${fmt(main?.water_temp_c, 1, ' °C')}`, color: '#38BDF8' },
    { icon: MapPin, label: 'İstasyon', value: regions.length, note: noData ? `${noData} tanesinde veri yetersiz` : 'Hepsinde veri var', color: '#17BEBB' },
    { icon: Target, label: 'Yakalanan riskli gün', value: caught ? `${caught} / ${metrics.risky_days_3d}` : '—', note: 'Modelin görmediği test döneminde', color: '#17BEBB' },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 pt-3 lg:grid-cols-4">
      {cards.map(({ icon: Icon, label, value, note, color }) => (
        <div key={label} className="glass p-4">
          <p className="flex items-center gap-2 text-sm text-muted"><Icon size={16} className="shrink-0" style={{ color }} /> {label}</p>
          <p className="mt-2 text-2xl font-semibold sm:text-3xl">{value}</p>
          <p className="mt-1 text-xs text-muted sm:text-sm">{note}</p>
        </div>
      ))}
    </div>
  )
}
