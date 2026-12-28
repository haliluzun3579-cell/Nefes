import { predictScenario } from '../services/api'

// ---------------------------------------------------------------
// Kurumların eklediği yerel ölçümler: okuma, kontrol, saklama, değerlendirme.
// Ölçümler yalnızca bu tarayıcıda (localStorage) durur; sunucuya gitmez.
// Model bu verilerle EĞİTİLMEZ, yalnızca hazır model çalıştırılır.
// ---------------------------------------------------------------
export const DAYS_NEEDED = 4 // model bugünü ve önceki 3 günü birlikte istiyor
const STORE_KEY = 'nefes-kurum-verisi'

// Hem Türkçe şablon başlıkları hem de Nisa'nın dosyalarındaki adlar kabul edilir
const COLUMNS = {
  date: ['tarih', 'date'],
  do_mg_l: ['ortalama_oksijen', 'do_mg_l'],
  do_min_mg_l: ['en_dusuk_oksijen', 'do_min_mg_l'],
  water_temp_c: ['su_sicakligi', 'water_temp_c'],
}
const LABELS = { date: 'tarih', do_mg_l: 'ortalama_oksijen', do_min_mg_l: 'en_dusuk_oksijen', water_temp_c: 'su_sicakligi' }
export const TEMPLATE = Object.values(LABELS).join(';') + '\n'

// --- Küçük yardımcılar ---
function dayBefore(iso, n = 1) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - n)
  return d.toISOString().slice(0, 10)
}

export function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// "2026-07-05", "05.07.2026" ve "05/07/2026" yazımlarını kabul eder
function toIso(text) {
  const t = text.trim()
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  let parts = m && [m[1], m[2], m[3]]
  if (!parts) {
    m = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/)
    parts = m && [m[3], m[2], m[1]]
  }
  if (!parts) return null
  const iso = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
  const d = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : null
}

function toNumber(text) {
  const t = String(text ?? '').trim().replace(',', '.')
  if (t === '') return null
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN
}

function splitLine(line, sep) {
  const cells = ['']
  let quoted = false
  for (const ch of line) {
    if (ch === '"') quoted = !quoted
    else if (ch === sep && !quoted) cells.push('')
    else cells[cells.length - 1] += ch
  }
  return cells.map((c) => c.trim())
}

// --- 1) Okuma: CSV metni -> ham satırlar ---
export function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).map((t, i) => ({ t, no: i + 1 }))
  const sample = lines.some(({ t }) => /^"?#\s*ORNEK VERI/i.test(t))
  const body = lines.filter(({ t }) => t.replace(/[;,\t\s"]/g, '') !== '' && !/^"?#/.test(t))
  if (!body.length) return { error: 'Dosya boş görünüyor.' }

  const sep = [';', '\t', ','].find((s) => body[0].t.includes(s)) ?? ','
  const header = splitLine(body[0].t, sep).map((h) => h.toLowerCase())
  const index = {}
  for (const [key, names] of Object.entries(COLUMNS)) index[key] = header.findIndex((h) => names.includes(h))
  const missing = Object.keys(index).filter((k) => index[k] === -1).map((k) => LABELS[k])
  if (missing.length) return { error: `Bu sütunlar bulunamadı: ${missing.join(', ')}. Şablondaki başlıkları kullanın.` }

  const rows = body.slice(1).map(({ t, no }) => {
    const cells = splitLine(t, sep)
    return { no, ...Object.fromEntries(Object.keys(COLUMNS).map((k) => [k, cells[index[k]] ?? ''])) }
  })
  return rows.length ? { rows, sample } : { error: 'Dosyada başlık var ama ölçüm satırı yok.' }
}

// --- 2) Kontrol: uygun satırlar ve ayıklananların nedeni ---
export function validateRows(raw, today = todayIso()) {
  const good = []
  const issues = []
  for (const r of raw) {
    const date = toIso(r.date)
    const [avg, min, temp] = [r.do_mg_l, r.do_min_mg_l, r.water_temp_c].map(toNumber)
    let reason = null
    if (!date) reason = `Tarih okunamadı: “${r.date}”`
    else if (date > today) reason = 'Tarih gelecekte'
    else if (avg === null || min === null) reason = 'Oksijen değeri eksik'
    else if (temp === null) reason = 'Su sıcaklığı eksik'
    else if ([avg, min, temp].some(Number.isNaN)) reason = 'Sayı olmayan bir değer var'
    else if ([avg, min].some((v) => v < 0 || v > 20)) reason = `Oksijen 0–20 mg/L dışında: ${String(avg < 0 || avg > 20 ? avg : min).replace('.', ',')}`
    else if (temp < 0 || temp > 40) reason = `Su sıcaklığı 0–40 °C dışında: ${String(temp).replace('.', ',')}`
    else if (min > avg) reason = 'Günün en düşüğü ortalamadan büyük'
    if (reason) issues.push({ no: r.no, date, reason })
    else good.push({ no: r.no, date, do_mg_l: avg, do_min_mg_l: min, water_temp_c: temp })
  }
  // Aynı gün iki kez yazılmışsa hangisinin doğru olduğu bilinemez; ikisi de alınmaz
  const count = {}
  good.forEach((r) => { count[r.date] = (count[r.date] ?? 0) + 1 })
  good.filter((r) => count[r.date] > 1).forEach((r) => issues.push({ no: r.no, date: r.date, reason: 'Aynı tarih birden çok kez yazılmış' }))
  const rows = good.filter((r) => count[r.date] === 1).map(({ no, ...r }) => r).sort((a, b) => a.date.localeCompare(b.date))
  return { rows, issues: issues.sort((a, b) => a.no - b.no), total: raw.length }
}

// --- 3) Saklama ---
export function loadStored() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) ?? {} } catch { return {} }
}
export function saveStored(all) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(all)) } catch { /* kayıt kapalıysa veri sayfa açıkken durur */ }
}

// Yeni ölçümleri eskilerle birleştirir; aynı günün yeni değeri geçerli olur.
// Örnek veri ile gerçek ölçüm hiçbir zaman karıştırılmaz.
export function mergeEntry(old, batch) {
  if (!old || old.sample !== batch.sample) {
    return { sample: batch.sample, sources: [batch.source], rows: batch.rows }
  }
  const byDate = new Map([...old.rows, ...batch.rows].map((r) => [r.date, r]))
  return {
    sample: old.sample,
    sources: [...new Set([...old.sources, batch.source])],
    rows: [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)),
  }
}

// --- 4) Değerlendirme ---
// Son ölçümden geriye doğru kaç gün ARALIKSIZ ölçüm var? (en çok 4 sayılır)
export function readyDays(rows) {
  const byDate = new Set(rows.map((r) => r.date))
  let n = 0
  for (let d = rows.at(-1)?.date; d && byDate.has(d) && n < DAYS_NEEDED; d = dayBefore(d)) n++
  return n
}

// Modelin istediği 8 girdi (Nisa'nın defterindeki hesapla aynı)
export function modelInputs(rows) {
  if (readyDays(rows) < DAYS_NEEDED) return null
  const [d3, d2, d1, now] = rows.slice(-DAYS_NEEDED)
  const mean = (k) => (d1[k] + d2[k] + d3[k]) / 3
  const angle = (2 * Math.PI * (Number(now.date.slice(5, 7)) - 1)) / 12
  return {
    do_mg_l: now.do_mg_l, do_min_mg_l: now.do_min_mg_l, water_temp_c: now.water_temp_c,
    do_yesterday_mean: d1.do_mg_l, do_prev3_mean: mean('do_mg_l'), water_temp_prev3_mean: mean('water_temp_c'),
    month_sin: Math.sin(angle), month_cos: Math.cos(angle),
  }
}

const ORDER = ['dusuk', 'orta', 'yuksek']
const RULE = {
  yuksek: { interpretation: 'Son ölçümde oksijen kritik sınırın altında.', recommendation: '24 saatte yerinde oksijen ölçümü planlayın.' },
  orta: { interpretation: 'Son ölçümde oksijen kritik sınıra yakın.', recommendation: 'Bölgeyi daha sık izleyin, ölçüm aralığını kısaltın.' },
  dusuk: { interpretation: 'Son ölçümde oksijen kritik sınırın üstünde.', recommendation: 'Her gün ölçmeye devam edin.' },
}
const MODEL = {
  yuksek: { interpretation: 'Model 3–7 gün içinde kritik düşüş bekliyor.', recommendation: '24 saatte yerinde oksijen ölçümü planlayın.' },
  orta: { interpretation: 'Oksijen önümüzdeki günlerde sınıra yaklaşabilir.', recommendation: 'Bölgeyi daha sık izleyin, ölçüm aralığını kısaltın.' },
  dusuk: { interpretation: 'Model yakın bir düşüş beklemiyor.', recommendation: 'Her gün ölçmeye devam edin.' },
}

export function ruleResult(rows, threshold = 5) {
  const min = rows.at(-1).do_min_mg_l
  const level = min < threshold ? 'yuksek' : min < threshold + 1 ? 'orta' : 'dusuk'
  return { from: 'rules', risk_level: level, risk_probability_3d: null, risk_probability_7d: null, ...RULE[level] }
}

export async function evaluateEntry(rows, threshold) {
  const rule = ruleResult(rows, threshold)
  const inputs = modelInputs(rows)
  if (!inputs) return rule
  const res = await predictScenario({ ...inputs, latest_do_mg_l: inputs.do_mg_l, ndci_status: 'normal', ndti_status: 'normal' })
  // "live" değilse cevap Elif'in modelinden gelmemiştir: yüzde göstermeyiz
  if (res?.source !== 'live' || res.risk_probability_3d == null || !MODEL[res.risk_level]) return rule
  const model = { from: 'model', risk_level: res.risk_level, risk_probability_3d: res.risk_probability_3d, risk_probability_7d: res.risk_probability_7d, ...MODEL[res.risk_level] }
  // Oksijen zaten sınırın altındaysa model düşük dese bile uyarı düşürülmez
  return ORDER.indexOf(rule.risk_level) > ORDER.indexOf(model.risk_level)
    ? { ...model, risk_level: rule.risk_level, ...RULE[rule.risk_level] }
    : model
}

// Grafik için: aradaki eksik günler boş bırakılır, çizgi atlanan günü birleştirmesin
export function toHistory(rows, limit = 30) {
  const byDate = new Map(rows.map((r) => [r.date, r]))
  const last = rows.at(-1).date
  const out = []
  for (let i = limit - 1; i >= 0; i--) {
    const date = dayBefore(last, i)
    const r = byDate.get(date)
    if (r || out.length) out.push({ date, do_mg_l: r?.do_mg_l ?? null, do_min_mg_l: r?.do_min_mg_l ?? null })
  }
  return out
}

// Eklenen ölçümleri "veri yetersiz" istasyonun üstüne yazar
export function withFieldData(region, entry, result, threshold) {
  if (region.data_status !== 'veri_yetersiz' || !entry?.rows?.length) return region
  const last = entry.rows.at(-1)
  const { from, ...values } = result ?? ruleResult(entry.rows, threshold)
  return {
    ...region, ...values,
    data_status: 'ok',
    measurement_date: last.date,
    latest_do_mg_l: last.do_mg_l,
    latest_do_min_mg_l: last.do_min_mg_l,
    water_temp_c: last.water_temp_c,
    history: toHistory(entry.rows),
    field: { from: from ?? 'rules', sample: entry.sample, sources: entry.sources, days: readyDays(entry.rows), total: entry.rows.length },
  }
}
