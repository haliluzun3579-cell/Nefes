import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Info } from 'lucide-react'
import { predictScenario } from '../services/api'
import { RISK, pct } from '../lib/risk'
import { RiskBadge } from './Indicators'

// "Senaryo Dene" formu.
// GÖRÜNÜM Merve'nin, TAHMİN MANTIĞI Zeynep'in (services/api.js -> predictScenario).
// Zeynep'in fonksiyonu hazır olana kadar sonuç alanı "henüz bağlı değil" der.
const FIELDS = [
  { key: 'water_temp_c', label: 'Su sıcaklığı', unit: '°C', min: 0, max: 35, step: 0.5, def: 22 },
  { key: 'latest_do_mg_l', label: 'Çözünmüş oksijen', unit: 'mg/L', min: 0, max: 14, step: 0.1, def: 6 },
]

// NDCI ve NDTI sayı değil DURUM olarak gönderilir; Elif'in /predict adresi böyle bekliyor.
const STATUS_FIELDS = [
  { key: 'ndci_status', label: 'NDCI (klorofil)' },
  { key: 'ndti_status', label: 'NDTI (bulanıklık)' },
]
const STATUS_OPTIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'yuksek', label: 'Yüksek' },
]

export default function ScenarioView() {
  const [form, setForm] = useState({
    ...Object.fromEntries(FIELDS.map((f) => [f.key, f.def])),
    ndci_status: 'normal',
    ndti_status: 'normal',
  })
  const [result, setResult] = useState(undefined) // undefined: henüz denenmedi
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    const res = await predictScenario(form)
    setResult(res)
    setLoading(false)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <form onSubmit={submit} className="glass space-y-5 p-5">
        <div>
          <h3 className="text-lg font-semibold">Senaryo dene</h3>
          <p className="text-sm text-muted">Değerleri değiştirip sistemin nasıl bir risk ve öneri ürettiğini görün.</p>
        </div>

        {FIELDS.map((f) => (
          <label key={f.key} className="block">
            <div className="flex justify-between text-sm">
              <span>{f.label}</span>
              <span className="font-medium text-cyan">
                {String(form[f.key]).replace('.', ',')} {f.unit}
              </span>
            </div>
            <input
              type="range"
              min={f.min} max={f.max} step={f.step}
              value={form[f.key]}
              onChange={(e) => setForm({ ...form, [f.key]: Number(e.target.value) })}
              className="mt-2 w-full accent-[#17BEBB]"
            />
          </label>
        ))}

        {STATUS_FIELDS.map((f) => (
          <div key={f.key} role="group" aria-label={f.label}>
            <p className="text-sm">{f.label}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {STATUS_OPTIONS.map((o) => {
                const active = form[f.key] === o.value
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setForm({ ...form, [f.key]: o.value })}
                    className={`rounded-xl border px-3 py-2 text-sm transition-colors ${
                      active ? 'border-cyan bg-cyan/15 text-ink' : 'border-white/10 text-muted hover:bg-white/5'
                    }`}
                  >
                    {o.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

        <motion.button
          whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan px-4 py-2.5 font-semibold text-deep disabled:opacity-60"
        >
          <Play size={16} /> {loading ? 'Hesaplanıyor…' : 'Tahmin et'}
        </motion.button>
      </form>

      <div className="glass p-5">
        <p className="text-sm text-muted">Sonuç</p>
        <AnimatePresence mode="wait">
          {result === undefined && (
            <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 text-muted">
              Soldaki değerleri ayarlayıp <b>Tahmin et</b>'e basın.
            </motion.p>
          )}
          {result === null && (
            <motion.div key="pending" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-4 flex gap-2 rounded-xl border border-risk-mid/30 bg-risk-mid/10 p-3 text-sm text-amber-200">
              <Info size={16} className="mt-0.5 shrink-0" />
              Tahmin servisi henüz bağlı değil. (Zeynep: services/api.js → predictScenario)
            </motion.div>
          )}
          {result && (
            <motion.div key="res" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 space-y-4">
              <RiskBadge riskInfo={RISK[result.risk_level] ?? RISK.bilinmiyor} pulse={result.risk_level === 'yuksek'} />
              {result.risk_probability_3d != null && (
                <p className="text-3xl font-semibold">{pct(result.risk_probability_3d)} <span className="text-base text-muted">3 günlük risk</span></p>
              )}
              <p className="text-sm"><span className="text-muted">Yorum: </span>{result.interpretation}</p>
              <p className="rounded-xl border border-cyan/30 bg-cyan/10 p-3 text-sm"><b>Öneri: </b>{result.recommendation}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
