# NEFES — Milford ikinci istasyon veri teslimi
Nisa · FUB3V · 26 Aralık 2026

## Kaynak ve sensör kontrolü

USGS-391259097001800, Milford Lake Near Wakefield, Kansas, ABD.
WGS84: 39.2163638888889, -97.0049916666667. Tek istasyonun yüzeye yakın ölçümleri; tüm göle genellenmez.

- İstasyon: https://waterdata.usgs.gov/monitoring-location/USGS-391259097001800/
- Günlük seriler: https://api.waterdata.usgs.gov/ogcapi/v0/collections/daily/items?monitoring_location_id=USGS-391259097001800&parameter_code=00300&statistic_id=00002&time=2016-01-01/2026-12-26&limit=10000&f=json
- Seri metadatası: https://api.waterdata.usgs.gov/ogcapi/v0/collections/time-series-metadata/items?monitoring_location_id=USGS-391259097001800&limit=1000&f=json

Günlük özetlerin sublocation_identifier alanı boş olduğu için parent_time_series_id üzerinden anlık sensör kaydına bağlandık. Üçü de Shallow (yuzey) doğrulandı. Dip sensörü kullanılmadı.

| Özellik | Günlük seri | Ana sensör serisi | Durum |
|---|---|---|---|
| Minimum DO, mg/L | 2be1beb7ab8e483393fbd8bc664edde8 | ab995b586a1c4d63a69763e94118f0e8 | yuzey |
| Ortalama DO, mg/L | e1dd795943844d6583b5257eca2b05ab | ab995b586a1c4d63a69763e94118f0e8 | yuzey |
| Ortalama su sıcaklığı, °C | d2492874a06a463eab1d32f96cf70f86 | 18629e815a644f0b92fe816e9042be4e | yuzey |

## Sonuçlar

- Kaynaktan alınan onaylı istatistikler: 2.061 minimum DO, 2.060 ortalama DO, 2.105 sıcaklık; 1 geçici minimum DO kaydı çıkarıldı.
- İlk onaylı gün: 2016-05-26; son onaylı gün: 2026-11-29.
- Ham birleşim 2.111 gün; temiz 2.056 gün; 55 eksik/uygunsuz birleşim satırı çıkarıldı.
- İlk ve son temiz gün arasındaki 3.840 takvim gününün 1.784'ünde tam temiz satır yok; doldurulmadı.
- 3 geçmiş ve 7 gelecek günün tam olması koşuluyla etiketli aday 1.784, kronolojik sınır temizliği 14, nihai dosya 1.770 satır.
- 3g riskli: 847; 7g riskli: 1.072. Eksik/tekrar yok. Her üç bölümde iki sınıf var.

| Bölüm | Satır | Normal / risk 3g | Normal / risk 7g |
|---|---:|---:|---:|
| train | 1241 | 546 / 695 | 402 / 839 |
| validation | 261 | 165 / 96 | 114 / 147 |
| test | 268 | 212 / 56 | 182 / 86 |

İlk 70/15/15 aday kayıt, 7 günlük sınır temizliğiyle nihai sayılar yukarıdaki gibi. Validation başlangıcı 2024-06-22, test başlangıcı 2025-09-04.

## Elif'e teslim

data/processed_data_milford.csv, Cheney ile aynı 15 sütunu içerir. Model girdileri: do_mg_l, do_min_mg_l, water_temp_c, do_yesterday_mean, do_prev3_mean, water_temp_prev3_mean, month_sin, month_cos. Hedef: target_3d / target_7d ayrı. Diğer alanları (split dahil) girdi olarak verme.

Önemli: iki istasyonu tek bir modelle eğiteceksen hazır ayrı split sütunlarını doğrudan birleştirme. Ortak tarih kesimlerini iki istasyona uygula, 7 günlük hedef aralığının kesimi aşmadığını kontrol et. Milford'un hazır eğitim dönemi Cheney'nin test tarihleri ile örtüşür. Aksi halde zamansal veri sızıntısı riski oluşur. Her istasyonu ayrı eğitimde kullanıyorsan hazır split kullanılabilir.

Keban Türkiye uyarlama senaryosu olarak kalır. NDCI/NDTI, hava durumu ve model başarısı bu veri tesliminde yoktur. Risk etiketleri gerçek ölçümlere dayalı, F1 sonucu veya canlı tahmin değildir.

## GitHub
Mevcut Cheney dosyasının adı ve içeriği değişmedi. nisa/veri-hazirlik branch'ine yeni Milford dosyalarını ekle:
- data/processed_data_milford.csv
- data/clean_data_milford.csv
- data/raw_usgs_milford.csv
- data/milford_sensor_kontrol.json
- notebooks/nefes_veri_milford.ipynb
- gorevler/nisa/MILFORD_NOTLARI.md

Colab'da defter doğrudan USGS'den indirir. İndirilen kaynak JSON kayıtlarıyla defter yerelde uçtan uca çalıştırılarak test edilmiştir; Colab'da kaynak API erişimi gereklidir. USGS onay durumu sonradan güncellenirse yeniden çalıştırmada sayılar değişebilir.
