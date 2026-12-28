import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Info } from 'lucide-react'
import { predictScenario } from '../services/api'
import { evaluateWaterCondition } from '../data/rules'
import { RISK, fmt, pct } from '../lib/risk'
import { shortDate } from '../lib/snapshots'
import { RiskBadge } from './Indicators'

// ---------------------------------------------------------------
// "Senaryo Dene" formu. GÖRÜNÜM Merve'nin, HESAP Zeynep'in (services/api.js)
// ve Elif'in (POST /predict). Alanlar, modelin istediği 8 değerle aynıdır;
// month_sin / month_cos seçilen aydan hesaplanır.
// ---------------------------------------------------------------
const TODAY = [
  { key: 'do_min_mg_l', label: 'En düşük oksijen', unit: 'mg/L', max: 14, step: 0.1 },
  { key: 'do_mg_l', label: 'Ortalama oksijen', unit: 'mg/L', max: 14, step: 0.1 },
  { key: 'water_temp_c', label: 'Su sıcaklığı', unit: '°C', max: 35, step: 0.5 },
]
const BEFORE = [
  { key: 'do_yesterday_mean', label: 'Dünkü ortalama oksijen', unit: 'mg/L', max: 14, step: 0.1 },
  { key: 'do_prev3_mean', label: 'Önceki 3 günün oksijeni', unit: 'mg/L', max: 14, step: 0.1 },
  { key: 'water_temp_prev3_mean', label: 'Önceki 3 günün sıcaklığı', unit: '°C', max: 35, step: 0.5 },
]
const SATELLITE = [
  { key: 'ndci_status', label: 'NDCI (alg)' },
  { key: 'ndti_status', label: 'NDTI (bulanıklık)' },
]
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const DEFAULTS = {
  do_min_mg_l: 6, do_mg_l: 7, water_temp_c: 25,
  do_yesterday_mean: 7, do_prev3_mean: 7, water_temp_prev3_mean: 25,
  month: 7, ndci_status: 'normal', ndti_status: 'normal',
}

const ORTA_RISK = {
  interpretation: 'Oksijen sınıra yaklaşabilir.',
  recommendation: 'Bölgeyi daha sık izleyin, ölçüm aralığını kısaltın.',
}

// Nisa'nın veri hazırlama defterindeki formülle aynı
function toPayload({ month, ...form }) {
  const angle = (2 * Math.PI * (month - 1)) / 12
  return { ...form, latest_do_mg_l: form.do_mg_l, month_sin: Math.sin(angle), month_cos: Math.cos(angle) }
}

function fromSnapshot(s) {
  const pick = Object.fromEntries([...TODAY, ...BEFORE].map((f) => [f.key, s.model_inputs[f.key]]))
  return { ...DEFAULTS, ...pick, month: Number(s.measurement_date.slice(5, 7)) }
}

function Slider({ field, value, onChange }) {
  return (
    <label className="block">
      <span className="flex justify-between gap-3 text-sm">
        <span>{field.label}</span>
        <span className="font-medium text-cyan">{fmt(value)} {field.unit}</span>
      </span>
      <input type="range" min={0} max={field.max} step={field.step} value={value}
        onChange={(e) => onChange(field.key, Number(e.target.value))} className="mt-2 w-full accent-[#17BEBB]" />
    </label>
  )
}

export default function ScenarioView({ snapshots }) {
  const [form, setForm] = useState(snapshots[0]?.model_inputs ? fromSnapshot(snapshots[0]) : DEFAULTS)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  function change(key, value) {
    const next = { ...form, [key]: value }
    // Günün en düşüğü ortalamadan büyük olamaz; diğer kaydırıcıyı da birlikte taşı
    if (key === 'do_min_mg_l' && value > next.do_mg_l) next.do_mg_l = value
    if (key === 'do_mg_l' && value < next.do_min_mg_l) next.do_min_mg_l = value
    setForm(next)
    setResult(null)
  }

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    const payload = toPayload(form)
    const res = await predictScenario(payload)
    // Elif'in API'si "source: live" döndürür. API kapalıysa Zeynep'in kuralları devreye girer;
    // o durumda gösterilecek bir MODEL yüzdesi yoktur, bu yüzden yüzdeyi yazmıyoruz.
    const live = res?.source === 'live'
    let advice = res
    if (live && res.risk_level !== 'bilinmiyor') {
      advice = evaluateWaterCondition({ ...payload, ...res, ndci_status: form.ndci_status, ndti_status: form.ndti_status })
      // Kurallar tablosunda "orta oksijen riski" satırı yok; "rutin izleyin" demek çelişki olurdu
      if (res.risk_level === 'orta' && advice.risk_level === 'dusuk') advice = ORTA_RISK
    }
    setResult({ ...res, live, interpretation: advice?.interpretation, recommendation: advice?.recommendation })
    setLoading(false)
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={submit} className="glass p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Kendi senaryonu dene</h3>
        <p className="mt-1 text-sm text-muted">Gerçek bir günden başla, değerleri değiştir, riskin nasıl değiştiğini gör.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {snapshots.filter((s) => s.model_inputs).map((s) => (
            <button key={s.measurement_date} type="button" onClick={() => { setForm(fromSnapshot(s)); setResult(null) }}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-sm transition-colors hover:border-cyan hover:bg-cyan/10">
              {shortDate(s.measurement_date)} {s.measurement_date.slice(0, 4)}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">
          <fieldset className="space-y-5">
            <legend className="mb-3 font-medium">Bugün</legend>
            {TODAY.map((f) => <Slider key={f.key} field={f} value={form[f.key]} onChange={change} />)}
          </fieldset>
          <fieldset className="space-y-5">
            <legend className="mb-3 font-medium">Önceki günler</legend>
            {BEFORE.map((f) => <Slider key={f.key} field={f} value={form[f.key]} onChange={change} />)}
          </fieldset>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
          <label className="text-sm">Ay
            <select value={form.month} onChange={(e) => change('month', Number(e.target.value))}
              className="mt-1.5 block w-full rounded-lg border border-white/15 bg-deep-2 px-3 py-2">
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </label>
          {SATELLITE.map((f) => (
            <label key={f.key} className="text-sm">{f.label}
              <select value={form[f.key]} onChange={(e) => change(f.key, e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-white/15 bg-deep-2 px-3 py-2">
                <option value="normal">Normal</option>
                <option value="yuksek">Yüksek</option>
              </select>
            </label>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Uydu göstergeleri model yüzdesini değiştirmez, yalnızca saha önerisini etkiler.</p>

        <button disabled={loading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan px-4 py-3 font-semibold text-deep transition-opacity hover:opacity-90 disabled:opacity-60">
          <Play size={16} /> {loading ? 'Hesaplanıyor…' : 'Riski hesapla'}
        </button>
      </form>

      <div className="glass p-5 sm:p-6 lg:sticky lg:top-24" aria-live="polite">
        <h3 className="text-lg font-semibold">Sonuç</h3>
        {!result ? (
          <p className="mt-3 text-muted">Değerleri ayarlayıp “Riski hesapla” düğmesine basın.</p>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-4">
            <RiskBadge riskInfo={RISK[result.risk_level] ?? RISK.bilinmiyor} pulse={result.risk_level === 'yuksek'} />
            {result.live && result.risk_probability_3d != null && (
              <dl className="grid grid-cols-2 gap-4">
                <div><dt className="text-sm text-muted">3 gün içinde</dt><dd className="text-4xl font-semibold">{pct(result.risk_probability_3d)}</dd></div>
                <div><dt className="text-sm text-muted">7 gün içinde</dt><dd className="text-4xl font-semibold">{pct(result.risk_probability_7d)}</dd></div>
              </dl>
            )}
            {!result.live && (
              <p className="flex gap-2 rounded-xl border border-risk-mid/40 bg-risk-mid/10 p-3 text-sm text-amber-200">
                <Info size={16} className="mt-0.5 shrink-0" />
                Tahmin servisi kapalı. Bu sonuç modelden değil, basit karar kurallarından geliyor.
              </p>
            )}
            <p>{result.interpretation}</p>
            <p className="rounded-xl border border-cyan/30 bg-cyan/10 p-3"><b>Saha önerisi:</b> {result.recommendation}</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}
