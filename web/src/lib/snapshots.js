// ---------------------------------------------------------------
// Bir istasyonun birden çok TARİHSEL günü olabilir (JSON: region.snapshots).
// Seçilen günün değerlerini istasyonun üstüne yazar; böylece harita, kartlar
// ve grafik hep aynı güne bakar. snapshots yoksa istasyon olduğu gibi kalır.
// ---------------------------------------------------------------
export function getDates(regions) {
  const station = regions.find((r) => r.snapshots?.length)
  return station
    ? station.snapshots.map(({ measurement_date, label, risk_level }) => ({ date: measurement_date, label, risk_level }))
    : []
}

export function atDate(regions, date) {
  return regions.map((r) => {
    const snap = r.snapshots?.find((s) => s.measurement_date === date)
    return snap ? { ...r, ...snap } : r
  })
}

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
const AYLAR_UZUN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']

// "2023-07-03" -> "3 Tem" / "3 Temmuz 2023"
export function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${AYLAR[m - 1]}`
}
export function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${AYLAR_UZUN[m - 1]} ${y}`
}
