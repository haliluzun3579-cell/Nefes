# Veri seti uygunluk testi — 25.12.2026

## Aday 1: Mendeley IoT Aquaculture
Islam, Sheikh Torikul; Majadi, Nazia; Islam, Md. Rakeb-Ul; Paul, Shyamal Kumar (2026), IoT-Enabled Multivariate Water Quality Dataset for Aquaculture Monitoring and Prediction, Mendeley Data V2, DOI https://doi.org/10.17632/66gw2vjr7n.2, CC BY 4.0.
- 34940 satır, 7 sütun. Üç yetiştiricilik havuzu, 31 Mayıs – 3 Aralık 2025.
- Sütunlar: Timestamp, DO, NH3, TDS, Temperature, pH, Pond_ID.
- DO eksik: 7966; ölçülen DO < 5: 22760; DO aralığı: 0.0–16.0.
- Her havuz için günde en az 18 ayrı saat içinde DO ve sıcaklığın birlikte gözlendiği günler, ardışık 3 geçmiş ve 7 gelecek gün ile değerlendirilince 222 aday günün 3 ve 7 günlük etiketleri tamamen riskli çıktı. İki sınıflı model için tercih edilmedi.
- Kaynak açıklamasında havuzların tam koordinatları yok.
- Ham dosya SHA-256: 8b1fdc1c86def145c422aa41756e041a71f23626cb9f91a9311e3aa0aab82703 (doğrulandı).

İlk 5 satır (NaN = boş):
    
         Timestamp  DO  NH3   TDS  Temperature   pH Pond_ID
5/31/2025 20:38:19 NaN  NaN   NaN          NaN 6.76  Pond 1
5/31/2025 20:38:48 1.0  NaN   NaN          NaN 6.76  Pond 1
5/31/2025 20:39:18 1.0  NaN   NaN         32.5 6.76  Pond 1
5/31/2025 20:39:48 1.0  NaN   NaN         32.5 6.76  Pond 1
5/31/2025 20:40:18 1.0  NaN 201.0         32.5 6.76  Pond 1

## Aday 2: Mendeley Tilapia
Baena-Navarro, Rubén; Carriazo-Regino, Yulieth; Torres-Hoyos, Francisco (2024), IoT Monitoring Dataset of Water Quality and Tilapia Health in Aquaculture Ponds in Montería, Colombia (2024), Mendeley Data V1, DOI https://doi.org/10.17632/3g2b4sh65m.1, CC BY 4.0.
- 4383 satır, 28 sütun. Kaynak açıklaması saatlik Ocak–Haziran 2024, dosya son tarihi 1 Temmuz 2024.
- Ölçülen DO aralığı 6.34–7.89 mg/L; DO < 5 satır sayısı 0. Riskli sınıf yok. Kaynakta interpolasyon belirtilmiş; tercih edilmedi.
- Kesin havuz koordinatları yok; Montería, Kolombiya bölgesi biliniyor.
- Sütunlar: Datetime, Month, Average Fish Weight (g), Survival Rate (%), Disease Occurrence (Cases), Temperature (°C), Dissolved Oxygen (mg/L), pH, Turbidity (NTU), Month_Num, month_x, Oxygenation Interventions, Corrective Interventions, Average Temperature (°C), High Temperature (°C), Low Temperature (°C), Precipitation (inches), month_y, day, hour, oxigeno_scaled, ph, turbidez, Oxygenation Automatic, Corrective Measures, Thermal Risk Index, Low Oxygen Alert, Health Status.
- Ham SHA-256: 5c7fba481c91d4f227450044d8f620af157406061b360c0f2c669c0b041a9bfe (doğrulandı).

İlk 5 satır (ilgili sütunlar):
    
           Datetime  Temperature (°C)  Dissolved Oxygen (mg/L)   pH  Turbidity (NTU)
2024-01-01 00:00:00             27.47                     6.34 7.98              3.3
2024-01-01 01:00:00             27.47                     6.34 7.98              3.3
2024-01-01 02:00:00             27.47                     6.34 7.98              3.3
2024-01-01 03:00:00             27.47                     6.34 7.98              3.3
2024-01-01 04:00:00             27.47                     6.34 7.98              3.3

## Seçilen model geliştirme kaynağı
USGS Water Data for the Nation, station 07144790, https://waterdata.usgs.gov/monitoring-location/USGS-07144790/
- Cheney Reservoir, Kansas, ABD. WGS84: 37.7261230534097, -97.7942177426252; +/-1 yay dakikası hassasiyet.
- Ölçüm yöntemi: https://pubs.usgs.gov/publication/sir20235037/full ; su kalite sensörü su alma yapısına yakın, tipik derinlik yüzeyden 3–6 ft.
- 2014-10-01–2023-12-31, onaylı günlük YSI EXO döneminde 00300 DO mg/L, 00010 sıcaklık °C, 00002 minimum, 00003 ortalama. API: https://api.waterdata.usgs.gov/ogcapi/v0/collections/daily/items?monitoring_location_id=USGS-07144790&parameter_code=00300&statistic_id=00002&time=2014-01-01/2023-12-31&limit=10000&f=json
- 3369 ham gün; 3342 temiz gün; 360 günün minimum DO değeri 5 mg/L altında. Son 3074 veri kaydı, 3g riskli 503, 7g riskli 700.
- Her kronolojik bölümde iki sınıf bulundu. Model eğitilmedi. Ölçümler tek istasyona aittir; tüm baraja veya Türkiye'ye genellenemez.

İlk 5 satır:
    
      date    station_id       lat        lng  do_min_mg_l  do_mg_l  water_temp_c
2014-10-01 USGS-07144790 37.726123 -97.794218          7.2      7.6          21.2
2014-10-02 USGS-07144790 37.726123 -97.794218          6.9      8.1          21.4
2014-10-03 USGS-07144790 37.726123 -97.794218          7.8      8.2          20.3
2014-10-04 USGS-07144790 37.726123 -97.794218          8.1      8.5          19.5
2014-10-05 USGS-07144790 37.726123 -97.794218          7.8      8.4          19.4

## Keban: Türkiye uyarlama senaryosu
- https://search.trdizin.gov.tr/tr/yayin/detay/133384/ ; 2010–2011 arasında aylık derinliğe göre su sıcaklığı/DO çalışması.
- https://dergipark.org.tr/tr/pub/jesd/article/223929 ; Hazar Gölü eski ölçümlerine dair araştırma.
- https://www.elazig.bel.tr/kent-rehberi/x/241/ ; Keban'ın su ürünleri açısından önemi.
- Türkiye pilotu Keban, ancak uygun açık günlük/saatlik yerel DO zaman serisi doğrulanmadı. Kaynakta aylık veri günlük etiket oluşturmaz. DSİ, Fırat Üniversitesi veya Elazığ Su Ürünleri Araştırma Enstitüsünden istasyon, zaman, derinlik, sıcaklık, DO mg/L ve kalite bayrağı sütunlarını içeren zaman serisi istenebilir. Sonuç elde edilene dek Keban için veri_yetersiz.

## Uydu destek kaynağı
King, Tyler V.; Ducar, Scott D.; Meyer, Michael F. (2026), Aquatic reflectance data from Sentinel-2 satellite imagery paired with discrete chlorophyll-a measurements in Oregon, Ohio, and Florida, USGS, CC0 1.0, https://doi.org/10.5066/P15U9QPU
- CyAN_S2_Matched_WQ_S2.csv ve veri sözlüğü kaynak sayfasında listeleniyor. ScienceBase indirme denemesinde 403; ilk satırlar incelenemedi.
- Coğrafya Cheney/Keban ile örtüşmüyor; DO modeline eklenmedi. İndeks hesaplama fonksiyonu ayrı hazırlanmıştır.
- Mendeley ham dosyaları CC BY 4.0 altında, değiştirilmeden, yazar/DOI atfıyla kaynaklar klasöründe yer alır. USGS ham günlük istatistikleri dönüşümlerden önceki birleşik CSV olarak saklandı.
