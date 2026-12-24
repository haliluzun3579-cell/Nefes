import { motion } from 'framer-motion'
import { Cpu } from 'lucide-react'
import { RISK, riskKey, fmt } from '../lib/risk'
import ForecastChart from './ForecastChart'
import { ProbabilityBar, IndexBadge, RiskBadge } from './Indicators'

// Analiz sekmesi: solda istasyon listesi, sağda seçili istasyonun büyük grafiği.
export default function AnalysisView({ regions, selected, onSelect, threshold, metrics }) {
  const key = selected ? riskKey(selected) : null

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      {/* İstasyon listesi */}
      <div className="glass p-3">
        <p className="px-2 pb-2 text-sm text-muted">İstasyonlar</p>
        <div className="space-y-1.5">
          {regions.map((r, i) => {
            const k = riskKey(r)
            const active = selected?.id === r.id
            return (
              <motion.button
                key={r.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => onSelect(r.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  active ? 'bg-cyan/15 ring-1 ring-cyan/50' : 'hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: RISK[k].color }} />
                  <span className="line-clamp-1">{r.name}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">{fmt(r.latest_do_mg_l, 1)}</span>
              </motion.button>
            )
          })}
          {!regions.length && <p className="px-2 py-4 text-sm text-muted">Bu filtrede istasyon yok.</p>}
        </div>

        {/* Model durumu kartı: JSON'daki model_metrics alanından */}
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm">
          <p className="flex items-center gap-2 font-medium"><Cpu size={15} className="text-cyan" /> Model</p>
          <p className="mt-1 text-muted">{metrics?.algorithm ?? '—'}</p>
          <p className="mt-1 text-xs">
            {metrics?.status === 'model_henuz_egitilmedi'
              ? 'Model henüz eğitilmedi — değerler demo.'
              : `F1 (3 gün): ${fmt(metrics?.f1_3day, 2)} · F1 (7 gün): ${fmt(metrics?.f1_7day, 2)}`}
          </p>
        </div>
      </div>

      {/* Seçili istasyon detayı */}
      <div className="glass p-5">
        {selected ? (
          <motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">{selected.name}</h3>
              <RiskBadge riskInfo={RISK[key]} pulse={key === 'yuksek'} />
            </div>
            <div className="mt-4">
              <ForecastChart series={selected.forecast_series} threshold={threshold} height={280} />
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <ProbabilityBar label="3 günlük risk olasılığı" value={selected.risk_probability_3d} />
                <ProbabilityBar label="7 günlük risk olasılığı" value={selected.risk_probability_7d} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <IndexBadge name="NDCI" hint="Klorofil (alg)" status={selected.ndci_status} />
                <IndexBadge name="NDTI" hint="Bulanıklık" status={selected.ndti_status} />
              </div>
            </div>
            <p className="mt-4 rounded-xl border border-cyan/30 bg-cyan/10 p-3 text-sm">
              <span className="font-medium">Saha önerisi: </span>{selected.recommendation}
            </p>
          </motion.div>
        ) : (
          <p className="text-muted">Soldan bir istasyon seçin.</p>
        )}
      </div>
    </div>
  )
}
