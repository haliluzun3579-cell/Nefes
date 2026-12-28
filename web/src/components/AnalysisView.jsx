import { motion } from 'framer-motion'
import { RISK, riskKey, fmt } from '../lib/risk'
import NoData from './NoData'
import FieldStatus from './FieldStatus'
import OxygenChart from './OxygenChart'
import { longDate } from '../lib/snapshots'
import { ProbabilityBar, IndexBadge, RiskBadge } from './Indicators'

// Modelin basit kurallarla karşılaştırması. Yalnızca iyi çıkan sonucu değil, hepsini gösterir.
function ModelCard({ metrics }) {
  const rows = metrics?.comparison_3d
  return (
    <div className="mt-5 border-t border-white/10 px-2 pt-4 text-sm">
      <p className="font-medium">Model ne kadar iyi?</p>
      {!rows ? (
        <p className="mt-1 text-muted">
          {metrics?.status === 'model_egitildi'
            ? `F1: 3 gün ${fmt(metrics.f1_3day, 2)}, 7 gün ${fmt(metrics.f1_7day, 2)}`
            : 'Model henüz eğitilmedi, değerler demo.'}
        </p>
      ) : (
        <>
          <p className="mt-1 text-muted">{metrics.test_days} test günü, {metrics.risky_days_3d} tanesi riskli</p>
          <table className="mt-3 w-full">
            <thead>
              <tr className="text-xs text-muted">
                <th className="pb-1.5 text-left font-normal">3 günlük tahmin</th>
                <th className="pb-1.5 pl-2 text-right font-normal">Yakalanan</th>
                <th className="pb-1.5 pl-2 text-right font-normal">Yanlış alarm</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.yontem} className={`border-t border-white/10 align-top ${i === 0 ? 'font-semibold text-cyan' : ''}`}>
                  <td className="py-2 leading-snug">{r.yontem}</td>
                  <td className="py-2 pl-2 text-right">{r.yakalanan}</td>
                  <td className="py-2 pl-2 text-right">{r.yanlis_alarm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}

// Analiz sekmesi: solda istasyon listesi, sağda seçili istasyonun büyük grafiği.
export default function AnalysisView({ regions, selected, onSelect, threshold, metrics, onAdd, onRemove }) {
  const key = selected ? riskKey(selected) : null

  return (
    <div className="grid gap-4 lg:grid-cols-[330px_1fr]">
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
                <span className="shrink-0 text-xs text-muted">{fmt(r.latest_do_min_mg_l ?? r.latest_do_mg_l, 1)}</span>
              </motion.button>
            )
          })}
          {!regions.length && <p className="px-2 py-4 text-sm text-muted">Bu filtrede istasyon yok.</p>}
        </div>

        <ModelCard metrics={metrics} />
      </div>

      {/* Seçili istasyon detayı */}
      <div className="glass p-5">
        {selected ? (
          <motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">{selected.name}</h3>
                {selected.measurement_date && <p className="text-sm text-muted">{longDate(selected.measurement_date)}</p>}
              </div>
              <RiskBadge riskInfo={RISK[key]} pulse={key === 'yuksek'} />
            </div>
            {key === 'bilinmiyor' ? <NoData region={selected} onAdd={onAdd} /> : (
              <>
                {selected.history?.length !== 1 && <div className="mt-4">
                  <p className="mb-2 text-sm font-medium">Önceki 30 günün oksijeni (mg/L)</p>
                  <OxygenChart key={`${selected.id}-${selected.measurement_date}`} region={selected} threshold={threshold} height={300} />
                </div>}
                {selected.field && <FieldStatus region={selected} onAdd={onAdd} onRemove={onRemove} />}
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {selected.risk_probability_3d != null && <div className="space-y-3">
                    <ProbabilityBar label="3 günlük risk olasılığı" value={selected.risk_probability_3d} />
                    <ProbabilityBar label="7 günlük risk olasılığı" value={selected.risk_probability_7d} />
                  </div>}
                  {!selected.field && <div className="grid grid-cols-2 gap-3">
                    <IndexBadge name="NDCI" hint="Klorofil (alg)" status={selected.ndci_status} />
                    <IndexBadge name="NDTI" hint="Bulanıklık" status={selected.ndti_status} />
                  </div>}
                </div>
              </>
            )}
            {selected.field && <p className="mt-4">{selected.interpretation}</p>}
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
