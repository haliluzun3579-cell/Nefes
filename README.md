# NEFES — Göl ve Barajlarda Çözünmüş Oksijen Erken Uyarı Sistemi

**FUB3V Ekibi · Millî Teknoloji Atölyesi**

**NEFES**, göl ve barajlarda sudaki **çözünmüş oksijenin (DO)** önümüzdeki **3–7 gün içinde** kritik seviyeye düşme riskini tahmin eden ve riskli bölgeleri harita üzerinde gösteren bir **erken uyarı sistemi prototipidir**.

---

## Hangi Soruna Çözüm Buluyor?

Göl ve barajlarda sudaki çözünmüş oksijen miktarı kritik düzeyin altına düştüğünde (örnek tasarım eşiği: **`< 5 mg/L`**) balık ölümleri, su kalitesinde bozulma ve ekosistem kayıpları yaşanabilir. Mevcut saha ölçümleri çoğu zaman pahalı, seyrek ve **olay gerçekleştikten sonra** fark edilir.

NEFES, bu soruna **erken uyarı** yaklaşımıyla çözüm sunar: saha ekiplerine *nerede ve ne zaman* ölçüm yapmaları gerektiğini günler öncesinden bildirerek kaynakların doğru bölgeye yönlendirilmesine yardımcı olur.

---

## Projenin Amacı

* Geçmiş su kalitesi ölçümleri, sıcaklık, hava durumu ve hazır uydu göstergelerini bir araya getirerek **3 ve 7 günlük düşük DO riskini** tahmin etmek.
* Riskli bölgeleri, gerekçesini ve **veri yetersiz** olan alanları anlaşılır bir **interaktif harita** üzerinde sunmak.
* Ham tahmin çıktısını saha ekiplerinin uygulayabileceği **somut ve anlaşılır aksiyon önerilerine** dönüştürmek.

> **Önemli Kapsam Sınırı:**  
> Uydu görüntüleri çözünmüş oksijeni **doğrudan ölçmez**; alg/klorofil-a (**NDCI**) ve bulanıklık (**NDTI**) için dolaylı gösterge sunar. Fiziksel saha sensör kiti (**ESP32, sıcaklık sensörü ve DO probu**) bu 5 günlük prototip kapsamına dahil değildir; **gelecek aşama** olarak planlanmaktadır.

---

## Sistem Nasıl Çalışır?

```mermaid
flowchart LR
    A["Veri Kaynakları<br/>(DO, Sıcaklık, Hava, Uydu CSV)"] --> B["Ön İşleme & Özellik Üretimi<br/>(Temizleme, NDCI/NDTI, %90 Sınırı)"]
    B --> C["Random Forest Modeli<br/>(Kronolojik %70 / %15 / %15)"]
    C --> D["FastAPI Servisi<br/>(+ JSON Yedek Modu)"]
    D --> E["İnteraktif Web Arayüzü<br/>(Harita, Grafik & Saha Önerileri)"]
```

### 1. Veri Toplama ve Özellik Üretimi
* Model, açık kaynaklı ve zaman damgalı gerçek su kalitesi veri setleriyle beslenir (bkz. `NEFES_Veri_Kaynaklari.pdf`).
* Uydu tarafında iki temel indeks kullanılır:
  * **NDCI** `= (B5 − B4) / (B5 + B4)` → Klorofil / alg yoğunluğu göstergesi
  * **NDTI** `= (B4 − B3) / (B4 + B3)` → Bulanıklık göstergesi
* Her bölge **kendi geçmiş aynı mevsim değerleriyle** karşılaştırılır. Değer geçmişin **%90 sınırını** aşıyorsa inceleme için işaretlenir; yeterli geçmiş veri yoksa **`veri yetersiz`** yazılır.

### 2. Tahmin Modeli ve Doğrulama
* **Algoritma:** `RandomForestClassifier` (3 günlük ve 7 günlük risk tahmini ayrı değerlendirilir).
* **Hedef:** Önümüzdeki 3 veya 7 gün içinde ölçülen en düşük çözünmüş oksijenin örnek eşik olan **`5 mg/L`** altına düşüp düşmeyeceği (`1 = Riskli`, `0 = Normal`).
* **Veri sızıntısını önleme:** Rastgele bölme yapılmaz. Veriler tarihe göre sıralanarak **ilk %70 eğitim, sonraki %15 ayar (validation), son %15 test** olarak ayrılır.
* **Başarı ölçütü:** F1 skoru (uzun vadeli proje hedefi **`≥ %80`**; gerçek elde edilen test sonuçları ayrıca raporlanır), Precision, Recall ve Confusion Matrix.

### 3. Karar Kuralları (Renk Değişimi Tek Başına Alarm Değildir)

| Gözlenen Değişim | Yorum | Önerilen Aksiyon |
| :--- | :--- | :--- |
| **NDCI ↑**, bulanıklık normal | Alg artışı olasıdır. | Aynı konumda klorofil-a ölçümü veya hücre sayımı ile doğrulayın. |
| Yağış sonrası **NDTI ↑**, NDCI sabit | Taşınan tortu etkili olabilir. | Yağış ve saha bulanıklık kayıtlarını karşılaştırın. |
| **İki gösterge birlikte ↑** | Neden belirsizdir. | Bölgeyi öncelikli saha kontrolü için işaretleyin. |
| **DO riski yüksek** | Kritik düşüş riski (`< 5 mg/L`). | 24 saat içinde yerinde DO ölçümü planlayın. |
| Yeterli geçmiş veri yok | `veri yetersiz` | Uyarı üretmeyin; bölgede ek ölçüm kaydı biriktirin. |

### 4. API ve Çökmez Demo Mimarisi
* **Backend (`api/`):** Tek dosyalı hafif **FastAPI** servisi (`/health`, `/regions`, `/predict`).
* **Yedek Modu (`data/demo_predictions.json`):** Canlı sunum sırasında API kapalı veya erişilemez olursa web arayüzü otomatik olarak yerel JSON çıktısını okuyarak kesintisiz çalışır.
* **Arayüz (`web/`):** **React (Vite) + Tailwind CSS + Framer Motion + Leaflet + Recharts** ile hazırlanmış, animasyonlu, haritalı ve grafikli web uygulaması.

---

## Pilot Bölge Yaklaşımı

Modelin güvenilir ve tutarlı olması için harita ve değerlendirme **seçilen açık veri setinin gerçek bölgesi ve koordinatları** üzerinden yürütülür. Türkiye'den bir göl/baraj (ör. Keban Baraj Gölü veya Hazar Gölü) gösterilecekse, açık ve sürekli yerel ölçüm verisi bulunmadığı sürece bu durum açıkça ***"Türkiye uyarlama senaryosu"*** olarak belirtilir.

---

## Klasör Yapısı

```text
nefes-fub3v/
├── README.md                    # Projenin ana tanıtım ve yöntem dokümanı
├── data/                        # Veri dosyaları ve demo_predictions.json
├── notebooks/                   # Google Colab (.ipynb) veri ve model defterleri
├── api/                         # Hafif FastAPI servisi ve eğitilmiş model
├── web/                         # React + Tailwind + Framer Motion web arayüzü
├── presentation/                # FUB3V sunumu ve PDF yedeği
└── gorevler/                    # Ekip üyelerinin kişiye özel PDF görev rehberleri
```

---

## Ekip ve Görev Rehberleri

| Üye | Rol | Görev Rehberi |
| :--- | :--- | :--- |
| **Nisa Çeker** | Veri Seçimi, Temizleme & Özellik Üretimi | [Nisa_Gorev_Rehberi.pdf](gorevler/nisa/Nisa_Gorev_Rehberi.pdf) |
| **Elif Ertan** | Yapay Zekâ Modeli & FastAPI Servisi | [Elif_Gorev_Rehberi.pdf](gorevler/elif/Elif_Gorev_Rehberi.pdf) |
| **Mervegül Saltık** | Web Arayüzü, Animasyonlar & İnteraktif Harita | [Merve_Gorev_Rehberi.pdf](gorevler/merve/Merve_Gorev_Rehberi.pdf) |
| **Zeynep Erdoğan** | API Entegrasyonu, Karar Kuralları & Saha Önerileri | [Zeynep_Gorev_Rehberi.pdf](gorevler/zeynep/Zeynep_Gorev_Rehberi.pdf) |
| **Halil Hadra Uzun** | Sunum Yönetimi & Koordinasyon | [Halil_Sunum_Rehberi.pdf](gorevler/halil/Halil_Sunum_Rehberi.pdf) |

> **Not:** Bu dosya projenin tek ana `README.md` dosyasıdır. Ekip üyeleri kendi çalışma notlarını yalnızca `gorevler/<isim>/README.md` altında tutar.
