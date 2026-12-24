import { motion } from 'framer-motion'
import { X, Thermometer, Droplets, Lightbulb, MessageSquareText } from 'lucide-react'
import { RISK, riskKey, fmt } from '../lib/risk'
import ForecastChart from './ForecastChart'
import { ProbabilityBar, IndexBadge, RiskBadge } from './Indicators'

// Haritada bir noktaya tıklayınca sağdan kayarak açılan detay çekmecesi.
// "Veri yetersiz" istasyonda grafik ve olasılık yerine açık bir uyarı gösterir.
export default function RegionDrawer({ region, threshold, onClose }) {
  const key = riskKey(region)
  const info = RISK[key]
  const noData = key === 'bilinmiyor'

  return (
    <motion.aside
      key={region.id}
      initial={{ x: '105%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '105%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="absolute inset-y-3 right-3 z-[1100] flex w-[calc(100%-1.5rem)] flex-col overflow-y-auto rounded-2xl border border-white/10 p-5 shadow-2xl shadow-black/40 sm:w-[380px]"
      style={{ background: 'rgba(11, 29, 48, 0.94)', backdropFilter: 'blur(14px)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted">İstasyon</p>
          <h3 className="mt-0.5 text-lg font-semibold leading-snug">{region.name}</h3>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink" aria-label="Kapat">
          <X size={18} />
        </button>
      </div>

      <div className="mt-3">
        <RiskBadge riskInfo={info} pulse={key === 'yuksek'} />
      </div>

      {noData ? (
        <div className="mt-5 rounded-xl border border-risk-none/40 bg-risk-none/10 p-4 text-sm">
          <p className="font-medium">Veri yetersiz — uyarı üretilmez.</p>
          <p className="mt-1 text-muted">
            Bu istasyonda tahmin için yeterli geçmiş ölçüm yok. Sistem burada risk tahmini yapmaz.
          </p>
        </div>
      ) : (
        <>
          {/* Son ölçüm değerleri */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="flex items-center gap-1.5 text-xs text-muted"><Droplets size={14} /> Son DO</p>
              <p className="mt-1 text-xl font-semibold">{fmt(region.latest_do_mg_l, 1)} <span className="text-sm text-muted">mg/L</span></p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="flex items-center gap-1.5 text-xs text-muted"><Thermometer size={14} /> Su sıcaklığı</p>
              <p className="mt-1 text-xl font-semibold">{fmt(region.water_temp_c, 1)} <span className="text-sm text-muted">°C</span></p>
            </div>
          </div>

          {/* 3 ve 7 günlük risk olasılıkları */}
          <div className="mt-5 space-y-3">
            <ProbabilityBar label="3 gün içinde kritik düşüş riski" value={region.risk_probability_3d} />
            <ProbabilityBar label="7 gün içinde kritik düşüş riski" value={region.risk_probability_7d} />
          </div>

          {/* Tahmin grafiği */}
          <div className="mt-5">
            <p className="mb-1 text-sm font-medium">DO tahmini</p>
            <ForecastChart series={region.forecast_series} threshold={threshold} height={190} />
          </div>
        </>
      )}

      {/* Uydu göstergeleri */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <IndexBadge name="NDCI" hint="Klorofil (alg) göstergesi" status={region.ndci_status} />
        <IndexBadge name="NDTI" hint="Bulanıklık göstergesi" status={region.ndti_status} />
      </div>

      {/* Yorum ve saha önerisi (JSON'dan geliyor) */}
      <div className="mt-5 space-y-3 text-sm">
        <div className="flex gap-2">
          <MessageSquareText size={16} className="mt-0.5 shrink-0 text-cyan" />
          <p><span className="text-muted">Yorum: </span>{region.interpretation}</p>
        </div>
        <div className="flex gap-2 rounded-xl border border-cyan/30 bg-cyan/10 p-3">
          <Lightbulb size={16} className="mt-0.5 shrink-0 text-cyan" />
          <p><span className="font-medium">Saha önerisi: </span>{region.recommendation}</p>
        </div>
      </div>
    </motion.aside>
  )
}
