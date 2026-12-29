# NEFES: Göl ve Barajlar İçin Çözünmüş Oksijen Erken Uyarı Prototipi

**FUB3V Ekibi · Millî Teknoloji Atölyesi**

NEFES, günlük oksijen ve su sıcaklığı ölçümlerine bakarak sudaki çözünmüş oksijenin **3 ve 7 gün içinde 5 mg/L'nin altına düşme riskini** hesaplar. Sonucu harita üzerinde gösterir ve sahada ne yapılacağını önerir.

> Bu bir öğrenci prototipidir, canlı bir uyarı sistemi değildir. Saha kararları için yerinde ölçüm yapılmalıdır.

## Sorun

Oksijen kritik düzeyin altına inince balıklar ve diğer canlılar tehlikeye girer. Ölçüm bugünkü durumu gösterir, yaklaşan düşüşü göstermez. NEFES bu düşüşü önceden tahmin ederek önlem için zaman kazandırmayı amaçlar.

5 mg/L, projede kullandığımız örnek eşiktir. Kritik değer balık türüne ve koşullara göre değişebilir.

## Nasıl çalışır?

```mermaid
flowchart LR
    A["USGS günlük ölçümleri<br/>(oksijen, su sıcaklığı)"] --> B["Temizleme ve<br/>özellik üretimi"]
    B --> C["Random Forest<br/>(3 ve 7 gün)"]
    C --> D["FastAPI servisi"]
    D --> E["Web arayüzü<br/>(harita, grafik, öneri)"]
    F["Yedek JSON"] -. "API kapalıysa" .-> E
```

1. **Veri:** Günlük kayıtlar temizlenir. Eksik günler tahminle doldurulmaz.
2. **Model:** 3 ve 7 gün için iki ayrı `RandomForestClassifier` kullanılır. Girdiler şunlardır:
   - bugünün ortalama ve en düşük oksijeni, su sıcaklığı
   - dünün ortalama oksijeni
   - önceki 3 günün ortalama oksijeni ve sıcaklığı
   - yılın hangi ayında olduğu
3. **Risk düzeyi:** Olasılık %70 ve üzerindeyse yüksek, %40 ile %70 arasındaysa orta, altındaysa düşük.
4. **Öneri:** Risk yüksekse 24 saat içinde yerinde ölçüm, ortaysa daha sık izleme önerilir. Yeterli ölçüm yoksa tahmin üretilmez, "veri yetersiz" yazılır.

## Sonuçlar

Model, Cheney Barajı'nın 2014–2021 verisiyle eğitildi. Veriler rastgele değil, tarih sırasına göre ayrıldı. Test, modelin görmediği 23 Temmuz 2022 – 24 Aralık 2023 arasındaki 464 günde yapıldı.

| Tahmin | F1 | Kesinlik | Duyarlılık |
| :--- | ---: | ---: | ---: |
| 3 gün | 0,78 | 0,85 | 0,72 |
| 7 gün | 0,83 | 0,97 | 0,72 |

3 günlük tahminde 116 riskli günün 84'ü yakalandı, 32'si kaçırıldı, 15 kez yanlış alarm verildi.

### Başka bir barajda deneme

Aynı model, yeniden eğitilmeden Milford Barajı'nın 1.770 gününde denendi. Karşılaştırma için "oksijen bugün 5 mg/L'nin altındaysa riskli de" kuralı kullanıldı.

| Tahmin | Model, F1 | Basit kural, F1 |
| :--- | ---: | ---: |
| 3 gün | 0,70 | 0,70 |
| 7 gün | 0,80 | 0,66 |

Model 7 günlük tahminde basit kuralı geçti, 3 günlük tahminde aynı düzeyde kaldı. Ayrıntılar: [`data/milford_sonuclari.csv`](data/milford_sonuclari.csv).

## Çalıştırma

Gerekenler: **Python 3.11, 3.12 veya 3.13** ve **Node.js LTS**.

**1. API** (birinci terminal)

```bash
cd api
python -m pip install -r requirements.txt
python -m uvicorn app:app --port 8000
```

**2. Web arayüzü** (ikinci terminal)

```bash
cd web
npm install
npm run dev
```

Tarayıcıda http://localhost:5173 adresini açın. API çalışmıyorsa site yedek veriyle açılır ve model yüzdesi yerine basit karar kurallarını kullanır.

| API adresi | Ne yapar? |
| :--- | :--- |
| `GET /health` | Servisin çalıştığını bildirir |
| `GET /regions` | İstasyonları ve hazır tahminleri verir |
| `POST /predict` | Girilen değerler için 3 ve 7 günlük riski hesaplar |

## Sitede neler var?

- **Harita ve analiz:** İstasyonların risk durumu, önceki 30 günün grafiği ve sonrasında gerçekte ne olduğu
- **Senaryo deneme:** Değerleri değiştirip riski hesaplama
- **Kurum verisi ekleme:** CSV veya elle girilen ölçümlerin kontrol edilip haritaya eklenmesi. Ölçümler yalnızca o tarayıcıda saklanır. Gerçek sistemde bunu yalnızca yetkili kurumların yapması planlanıyor.

`web/public/ornek_kurum_verisi.csv` dosyasındaki değerler kurgudur, gerçek ölçüm değildir.

## Sınırlılıklar

- Türkiye'den günlük ölçüm verimiz yok. Keban Baraj Gölü yalnızca **Türkiye uyarlama senaryosu** olarak gösterilir. Ölçüm eklenmedikçe tahmin üretilmez; eklenirse sonuç "bu gölde henüz doğrulanmadı" notuyla verilir.
- Model tek bir barajın verisiyle eğitildi. Yeni bir barajda kullanılmadan önce oranın verisiyle ayarlanması gerekir.
- Oksijen henüz güvenliyken yaklaşan düşüşlerin yaklaşık yarısı yakalanabiliyor (3 günde 56 günün 29'u).
- Hava durumu ve uydu göstergeleri (NDCI, NDTI) **modelde kullanılmıyor**. Uydu, çözünmüş oksijeni doğrudan ölçmez.

## Sonraki adımlar

1. Keban için yerel ölçüm bulmak ve modeli bu veriyle yeniden eğitip sınamak
2. Hava durumu ve uydu göstergelerini eklemek
3. Kurum verileri için veritabanı ve yetkili kullanıcı girişi
4. Risk yükseldiğinde SMS uyarısı
5. Sahada sensörle sürekli ölçüm

## Ekip

| Kişi | Görev |
| :--- | :--- |
| Nisa | Veri hazırlama |
| Elif | Tahmin modeli ve API |
| Zeynep | Karar kuralları, site ile API bağlantısı |
| Mervegül | Web arayüzü |
| Halil | Sunum ve dokümantasyon |

## Klasörler

```text
├── api/            FastAPI servisi ve eğitilmiş modeller
├── data/           Ham, temiz ve işlenmiş veriler, Milford sonuçları
├── notebooks/      Veri hazırlama, model eğitimi ve Milford testi
├── web/            React arayüzü
├── presentation/   Grafikler
└── Team/           Ekip üyelerinin görev ve veri notları
```

## Kaynaklar

- **Ölçümler:** U.S. Geological Survey (USGS), [07144790 Cheney Barajı](https://waterdata.usgs.gov/monitoring-location/USGS-07144790/) ve [391259097001800 Milford Barajı](https://waterdata.usgs.gov/monitoring-location/USGS-391259097001800/), Kansas, ABD
- **Harita:** © OpenStreetMap katkıcıları
- **Açılıştaki Dünya görüntüsü:** NASA
