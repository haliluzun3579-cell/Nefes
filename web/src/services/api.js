// ---------------------------------------------------------------
// VERİ SERVİSİ — BU DOSYANIN SAHİBİ ZEYNEP
//
// Şu an GEÇİCİ sürüm: sadece demo_predictions.json dosyasını döndürür.
// Zeynep kendi görevinde bunu gerçek sürümle değiştirecek:
//   1) önce Elif'in API'sini dener (http://localhost:8000/regions)
//   2) API kapalıysa bu JSON'a düşer (fallback)
//
// ÖNEMLİ ANLAŞMA: Fonksiyonların DÖNÜŞ ŞEKLİ değişmemeli.
// Merve'nin bileşenleri sadece bu şekle güvenir:
//   fetchRegions()      -> { source: 'live' | 'fallback', data: <JSON> }
//   predictScenario(x)  -> { risk_level, risk_probability_3d, interpretation, recommendation, source }
//                          veya henüz hazır değilse null
// ---------------------------------------------------------------
import demo from '../data/demo_predictions.json'

export async function fetchRegions() {
  return { source: 'fallback', data: demo }
}

// payload (Elif'in POST /predict alanlarıyla aynı):
// { water_temp_c, latest_do_mg_l, ndci_status, ndti_status }
// ndci_status / ndti_status: 'normal' | 'yuksek'
export async function predictScenario(payload) {
  void payload
  return null // Zeynep: POST /predict veya yerel kural tahmini
}
