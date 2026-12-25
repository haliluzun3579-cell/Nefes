# NEFES — Nisa veri hazırlama teslimi

FUB3V · Millî Teknoloji Atölyesi

## Bölge kararı
- Türkiye uygulama pilotu: Keban Baraj Gölü, Elazığ ve çevresi. Yerel günlük DO serisi doğrulanamadığı için "Türkiye uyarlama senaryosu — açık yerel veri henüz yok" olarak gösterilecek.
- Prototip modelinin geliştirme / doğrulama verisi: Cheney Reservoir, Kansas, ABD; USGS-07144790. Gerçek ölçümler yalnızca kendi koordinatlarıyla sunulur. Keban'a kopyalanmaz.
- Keban'daki aylık saha çalışmaları bilimsel bağlamı destekler, ancak 3–7 günlük etiket üretmeye yetmez. Yerel ölçüm sağlanana kadar risk olasılığı ve DO değerleri null, veri durumu veri_yetersiz.
- Kaynak: https://search.trdizin.gov.tr/tr/yayin/detay/133384/ (2010–2011 aylık sıcaklık, DO ve diğer parametreler derinliğe göre).
- Kaynak: https://www.elazig.bel.tr/kent-rehberi/x/241/ (Keban gölünde balıkçılık ve yetiştiricilik).
- Pilot bölge yer işareti: 38.64929, 39.48811 (gölün coğrafi konumu; sensör noktası değildir); https://www.mindat.org/feature-308387.html.
- Cheney gerçek ölçüm noktası: 37.7261230534097, -97.7942177426252 (WGS84; USGS konum hassasiyeti yaklaşık ±1 dakika). https://waterdata.usgs.gov/monitoring-location/USGS-07144790/

## Colab'da kullanım
1. ZIP'i aç ve https://colab.research.google.com/ adresinden Dosya → Not defteri yükle seçeneğiyle notebooks/nefes_veri.ipynb dosyasını aç.
2. Sol klasör alanına data/raw_usgs_cheney.csv dosyasını yükle; istersen defter API'den yeniden indirir.
3. Çalışma zamanı → Tümünü çalıştır. Temiz veri, etiketler ve PNG grafikler otomatik oluşur. Paket aynı çıktıların yerelde doğrulanmış sürümlerini de içerir.
4. Elif'e data/processed_data.csv, Halil'e presentation/ içindeki iki PNG ve slayt metni, Merve'ye pilot_bolge.json dosyasını gönder.

## Teknik teslim
Ham 3.369 günlük kayıt, temiz 3.342, etiketli aday 3.088, sınırdaki 14 kayıt çıkarıldıktan sonra 3.074 teslim.
Her satır gün sonu itibarıyla hazırlanmıştır. Bugün hedefe dahil değildir. Gelecekteki 3/7 takvim gününün ölçülmüş günlük minimum DO değerlerinden en az biri 5 mg/L altındaysa 1, değilse 0. Eksik gelecek günler etiketlenmedi.

| Sütun | Anlam | Model girdisi |
|---|---|---|
| date | YYYY-MM-DD | Hayır |
| station_id | USGS istasyon kimliği | Hayır |
| lat, lng | Gerçek ölçüm istasyonu | Hayır |
| do_mg_l | Günlük ortalama DO, mg/L | Evet |
| do_min_mg_l | Günlük minimum DO, mg/L | Evet |
| water_temp_c | Günlük ortalama su sıcaklığı, °C | Evet |
| do_yesterday_mean | Dünkü ortalama DO | Evet |
| do_prev3_mean | Önceki 3 günün DO ortalaması | Evet |
| water_temp_prev3_mean | Önceki 3 günün sıcaklık ortalaması | Evet |
| month_sin, month_cos | Döngüsel ay bilgisi | Evet |
| target_3d, target_7d | Risk etiketleri | Hayır |
| split | train / validation / test | Hayır |

| Bölüm | Tarih | Satır | 3g normal/risk | 7g normal/risk |
|---|---|---:|---:|---:|
| train | 2014-10-04 – 2021-01-29 | 2154 | 1855 / 299 | 1724 / 430 |
| validation | 2021-02-06 – 2022-07-15 | 456 | 368 / 88 | 337 / 119 |
| test | 2022-07-23 – 2023-12-24 | 464 | 348 / 116 | 313 / 151 |

İlk %70 / %15 / %15 tarih sırası ile ayrıldı. 7 günlük hedef penceresi sonraki bölüme sarkan satırlar çıkarıldı. Model girdileri sadece Evet sütunlarıdır. Elif ayrı 3g ve 7g RandomForestClassifier eğitmeli; F1, Precision, Recall, Confusion Matrix ölçülmeli, çoğunluk sınıfı temel karşılaştırması yapılmalı. Model başarısı bu çalışmada ölçülmedi.

NDCI/NDTI: USGS uydu eşleşme kaynağı Oregon/Ohio/Florida bölgesinde; Cheney ile eşleşmiyor ve ham uydu dosyası indirilemedi (403). Türkiye pilotunda da eşleşen bant verisi yok. Defter B3/B4/B5 ile aynı istasyonun aynı mevsimdeki geçmiş %90 sınırını hesaplayan isteğe bağlı fonksiyonu barındırır. Renk değişimi tek başına alarm değildir; sahte indeks, yağış veya DO değeri eklenmedi.

## GitHub
Ana README.md ve data/demo_predictions.json değişmedi. ZIP'teki dosyaları aynı yollarla proje deposuna ekle. Kendi branch'inde çalış:
    
    git switch -c nisa/veri-hazirlik
    git status --short
    git add data/raw_usgs_cheney.csv data/clean_data.csv data/processed_data.csv notebooks/nefes_veri.ipynb presentation/do_zaman_grafigi.png presentation/sicaklik_do_grafigi.png presentation/nisa_slayt_icerigi.md gorevler/nisa/README.md gorevler/nisa/kaynak_uygunluk.md gorevler/nisa/pilot_bolge.json
    git commit -m "Nisa veri hazirlama tamamlandi"
    git push -u origin nisa/veri-hazirlik

Branch daha önce oluşturulduysa git switch nisa/veri-hazirlik yaz. Kaynak adayları gorevler/nisa/kaynaklar/ içinde inceleme amaçlı saklandı. Bunları repoya eklemek ekip kararıdır. Repo erişimine sahip olmadığımız için push yapılmadı; ekip provası ve dosya paylaşımı da ekip hesabında yapılmalıdır.
