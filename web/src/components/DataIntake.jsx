import { useEffect, useRef, useState } from 'react'
import { X, FileUp, Download, FlaskConical, CheckCircle2, AlertTriangle } from 'lucide-react'
import { parseCsv, validateRows, mergeEntry, readyDays, toHistory, todayIso, TEMPLATE, DAYS_NEEDED } from '../lib/fieldData'
import { longDate } from '../lib/snapshots'
import OxygenChart from './OxygenChart'
import { Readiness } from './FieldStatus'

// ---------------------------------------------------------------
// "Kurum verisi ekle" penceresi: 1) yükle  2) kontrol et  3) onayla
// Hiçbir ölçüm kontrol edilmeden haritaya eklenmez.
// ---------------------------------------------------------------
const STEPS = ['Yükle', 'Kontrol et', 'Onayla']
const EMPTY_DAY = { date: '', do_mg_l: '', do_min_mg_l: '', water_temp_c: '' }
const DAY_FIELDS = [
  { key: 'do_mg_l', label: 'Ortalama oksijen (mg/L)' },
  { key: 'do_min_mg_l', label: 'En düşük oksijen (mg/L)' },
  { key: 'water_temp_c', label: 'Su sıcaklığı (°C)' },
]
const SAMPLE_URL = `${import.meta.env.BASE_URL}ornek_kurum_verisi.csv`
const input = 'mt-1.5 block w-full rounded-lg border border-white/15 bg-deep px-3 py-2 text-ink placeholder:text-muted/70'
const primary = 'rounded-xl bg-cyan px-5 py-2.5 font-semibold text-deep transition-opacity hover:opacity-90 disabled:opacity-40'
const secondary = 'rounded-xl border border-white/15 px-5 py-2.5 transition-colors hover:bg-white/5'

// Excel'in Türkçe kaydettiği eski kodlamayı da okuyabilmek için
async function readText(file) {
  const bytes = await file.arrayBuffer()
  const text = new TextDecoder('utf-8').decode(bytes)
  return text.includes('\uFFFD') ? new TextDecoder('windows-1254').decode(bytes) : text
}

export default function DataIntake({ region, entry, threshold, onSave, onClose }) {
  const dialog = useRef(null)
  const [step, setStep] = useState(0)
  const [mode, setMode] = useState('dosya')
  const [source, setSource] = useState('')
  const [day, setDay] = useState(EMPTY_DAY)
  const [batch, setBatch] = useState(null) // { name, sample, rows, issues, total }
  const [error, setError] = useState(null)

  // Tarayıcının kendi penceresi: Esc ile kapanır, odak dışarı kaçmaz
  useEffect(() => { dialog.current?.showModal() }, [])

  function check(parsed, name) {
    if (parsed.error) return setError(parsed.error)
    setError(null)
    setBatch({ ...validateRows(parsed.rows), sample: !!parsed.sample, name })
    setStep(1)
  }

  function needSource() {
    if (source.trim()) return false
    setError('Önce ölçümü yapan kurumun adını yazın.')
    return true
  }

  async function pickFile(e) {
    const file = e.target.files[0]
    e.target.value = '' // aynı dosya düzeltilip yeniden seçilebilsin
    if (!file || needSource()) return
    if (file.size > 2_000_000) return setError('Dosya 2 MB’den büyük olmamalı.')
    if (/\.xlsx?$/i.test(file.name)) return setError('Excel dosyası okunamıyor. Excel’de “Farklı kaydet” ile CSV olarak kaydedin.')
    check(parseCsv(await readText(file)), file.name)
  }

  async function useSample() {
    try {
      const res = await fetch(SAMPLE_URL)
      if (!res.ok) throw new Error()
      const parsed = parseCsv(await res.text())
      setSource('Örnek kurum (kurgu)')
      check(parsed, 'ornek_kurum_verisi.csv')
    } catch {
      setError('Örnek dosya açılamadı.')
    }
  }

  function submitDay(e) {
    e.preventDefault()
    if (needSource()) return
    const { rows, issues } = validateRows([{ no: 1, ...day }])
    if (issues.length) return setError(`${issues[0].reason}.`)
    setError(null)
    setBatch({ rows, issues, total: 1, sample: false, name: 'Tek gün' })
    setStep(1)
  }

  function downloadTemplate() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + TEMPLATE], { type: 'text/csv' }))
    a.download = 'nefes_sablon.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const label = batch?.sample ? 'Örnek kurum (kurgu)' : source.trim()
  const merged = batch?.rows.length ? mergeEntry(entry, { rows: batch.rows, sample: batch.sample, source: label }) : null
  const replaces = entry && batch && entry.sample !== batch.sample
  const days = merged ? readyDays(merged.rows) : 0

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="veri-baslik"
      className="m-auto max-h-[92dvh] w-[min(640px,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl border border-white/10 bg-deep-2 p-5 text-ink shadow-2xl shadow-black/50 backdrop:bg-black/70 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="veri-baslik" className="text-xl font-semibold">Kurum verisi ekle</h2>
          <p className="mt-1 text-sm text-muted">{region.name}</p>
        </div>
        <button type="button" onClick={() => dialog.current.close()} aria-label="Kapat" className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-ink"><X size={18} /></button>
      </div>

      <ol className="mt-5 grid grid-cols-3 gap-2 text-sm">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined}
            className={`border-t-2 pt-2 ${i <= step ? 'border-cyan' : 'border-white/10 text-muted'} ${i === step ? 'font-semibold' : ''}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="mt-6">
          <label className="block text-sm">Ölçümü yapan kurum
            <input className={input} value={source} maxLength={80} onChange={(e) => { setSource(e.target.value); setError(null) }} placeholder="Kurumun tam adı" />
          </label>

          <div className="mt-5 inline-flex rounded-xl border border-white/10 p-1 text-sm">
            {[['dosya', 'CSV dosyası'], ['gun', 'Tek gün']].map(([k, t]) => (
              <button key={k} type="button" aria-pressed={mode === k} onClick={() => { setMode(k); setError(null) }}
                className={`rounded-lg px-4 py-1.5 transition-colors ${mode === k ? 'bg-cyan font-semibold text-deep' : 'text-muted hover:text-ink'}`}>{t}</button>
            ))}
          </div>

          {mode === 'dosya' ? (
            <div className="mt-4">
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-white/25 px-4 py-8 text-center transition-colors focus-within:border-cyan hover:border-cyan hover:bg-cyan/5">
                <FileUp size={26} className="text-cyan" />
                <span className="font-medium">CSV dosyası seçin</span>
                <span className="text-sm text-muted">Her satırda bir gün: tarih, ortalama oksijen, en düşük oksijen, su sıcaklığı</span>
                <input type="file" accept=".csv,text/csv" className="sr-only" onChange={pickFile} />
              </label>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <button type="button" onClick={downloadTemplate} className="flex items-center gap-1.5 text-cyan hover:underline"><Download size={15} /> Boş şablonu indir</button>
                <button type="button" onClick={useSample} className="flex items-center gap-1.5 text-cyan hover:underline"><FlaskConical size={15} /> Örnek veriyle dene</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submitDay} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm">Tarih
                <input type="date" max={todayIso()} className={`${input} [color-scheme:dark]`} value={day.date} onChange={(e) => setDay({ ...day, date: e.target.value })} />
              </label>
              {DAY_FIELDS.map((f) => (
                <label key={f.key} className="text-sm">{f.label}
                  <input inputMode="decimal" className={input} value={day[f.key]} onChange={(e) => setDay({ ...day, [f.key]: e.target.value })} />
                </label>
              ))}
              <div className="sm:col-span-2"><button className={primary}>Kontrol et</button></div>
            </form>
          )}
          {error && <p role="alert" className="mt-4 rounded-lg bg-risk-high/15 px-3 py-2 text-sm text-red-200">{error}</p>}
          <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-muted">
            Prototip: Ölçümler yalnızca bu tarayıcıda saklanır. Gerçek sistemde yalnızca yetkili kurumlar veri ekleyebilecek.
          </p>
        </div>
      )}

      {step === 1 && (
        <div className="mt-6">
          <p className="text-sm text-muted">{batch.name}</p>
          <dl className="mt-3 grid grid-cols-3 gap-4">
            <div><dt className="text-sm text-muted">Okunan</dt><dd className="text-3xl font-semibold">{batch.total}</dd></div>
            <div><dt className="flex items-center gap-1.5 text-sm text-muted"><CheckCircle2 size={14} className="text-risk-low" /> Uygun</dt><dd className="text-3xl font-semibold">{batch.rows.length}</dd></div>
            <div><dt className="flex items-center gap-1.5 text-sm text-muted"><AlertTriangle size={14} className="text-risk-mid" /> Ayıklanan</dt><dd className="text-3xl font-semibold">{batch.issues.length}</dd></div>
          </dl>
          {batch.issues.length > 0 ? (
            <>
              <p className="mt-6 font-medium">Bu satırlar eklenmeyecek</p>
              <ul className="mt-2 max-h-52 divide-y divide-white/10 overflow-y-auto border-y border-white/10 text-sm">
                {batch.issues.slice(0, 50).map((x, i) => (
                  <li key={i} className="flex flex-wrap justify-between gap-x-4 py-2 pr-2">
                    <span className="text-muted">Satır {x.no}{x.date ? `, ${longDate(x.date)}` : ''}</span>
                    <span>{x.reason}</span>
                  </li>
                ))}
              </ul>
              {batch.issues.length > 50 && <p className="mt-2 text-sm text-muted">ve {batch.issues.length - 50} satır daha</p>}
              <p className="mt-3 text-sm text-muted">Eksik günler tahminle doldurulmaz, boş bırakılır.</p>
            </>
          ) : <p className="mt-5 text-muted">Değerlerin hepsi beklenen aralıkta.</p>}
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className={secondary} onClick={() => setStep(0)}>Geri</button>
            <button type="button" className={primary} disabled={!batch.rows.length} onClick={() => setStep(2)}>Devam et</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6 space-y-5">
          {batch.sample && <p className="rounded-lg bg-risk-mid/15 px-3 py-2 text-sm font-medium text-amber-200">Örnek veri: gerçek ölçüm değildir.</p>}
          {replaces && <p className="rounded-lg bg-risk-mid/15 px-3 py-2 text-sm text-amber-200">Örnek veri ile gerçek ölçüm karıştırılmaz. Daha önce eklenen {entry.rows.length} günlük kayıt silinecek.</p>}
          <p>
            <span className="font-medium">{label}</span>
            <span className="block text-sm text-muted">
              {merged.rows.length === 1 ? longDate(merged.rows[0].date) : `${longDate(merged.rows[0].date)} – ${longDate(merged.rows.at(-1).date)}, toplam ${merged.rows.length} gün`}
            </span>
          </p>
          {merged.rows.length > 1 && <OxygenChart region={{ history: toHistory(merged.rows) }} threshold={threshold} height={200} />}
          <div>
            <Readiness days={days} />
            <p className="mt-2 text-sm text-muted">
              {days >= DAYS_NEEDED ? 'Ölçümler model tahmini için yeterli.' : 'Şimdilik yalnızca son ölçüme göre durum gösterilecek.'}
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" className={secondary} onClick={() => setStep(1)}>Geri</button>
            <button type="button" className={primary} onClick={() => { onSave(merged); dialog.current.close() }}>Haritaya ekle</button>
          </div>
        </div>
      )}
    </dialog>
  )
}
