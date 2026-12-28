// ---------------------------------------------------------------
// Risk seviyeleri ve gösterge durumları için TEK merkez.
// Renk ve etiketler burada tanımlı; bütün bileşenler buradan okur.
// Böylece bir rengi değiştirmek isterseniz tek yerden değişir.
// ---------------------------------------------------------------

// JSON'daki risk_level değerleri: "yuksek" | "orta" | "dusuk" | "bilinmiyor"
export const RISK = {
  yuksek:     { label: 'Yüksek',        color: '#EF4444', order: 0 },
  orta:       { label: 'Orta',          color: '#F59E0B', order: 1 },
  dusuk:      { label: 'Düşük',         color: '#22C55E', order: 2 },
  bilinmiyor: { label: 'Veri yetersiz', color: '#64748B', order: 3 },
}

// Bir bölgenin risk anahtarını bulur.
// Altın kural: veri yetersizse risk seviyesine BAKILMAZ, her zaman gri.
export function riskKey(region) {
  if (region.data_status === 'veri_yetersiz') return 'bilinmiyor'
  return RISK[region.risk_level] ? region.risk_level : 'bilinmiyor'
}

// NDCI / NDTI durumları (JSON'da sayı değil, durum olarak geliyor)
export const INDEX_STATUS = {
  yuksek:        { label: 'Yüksek',        color: '#F59E0B' },
  normal:        { label: 'Normal',        color: '#22C55E' },
  dusuk:         { label: 'Düşük',         color: '#38BDF8' },
  veri_yetersiz: { label: 'Veri yetersiz', color: '#64748B' },
}

export function indexStatus(value) {
  return INDEX_STATUS[value] ?? INDEX_STATUS.veri_yetersiz
}

// Filtre butonlarının sırası (rehberdeki: Tümü / Yüksek / Orta / Düşük / Veri Yetersiz)
export const FILTERS = [
  { key: 'tumu', label: 'Tümü' },
  { key: 'yuksek', label: 'Yüksek' },
  { key: 'orta', label: 'Orta' },
  { key: 'dusuk', label: 'Düşük' },
  { key: 'bilinmiyor', label: 'Veri yetersiz' },
]

export function applyFilter(regions, filter) {
  if (filter === 'tumu') return regions
  return regions.filter((r) => riskKey(r) === filter)
}

// Sayıları güvenli biçimde yazdırır: null gelirse "—" gösterir
export function fmt(value, digits = 1, unit = '') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return `${Number(value).toFixed(digits).replace('.', ',')}${unit}`
}

export function pct(p) {
  if (p === null || p === undefined) return '—'
  return `%${Math.round(p * 100)}`
}
