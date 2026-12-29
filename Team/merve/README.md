# Merve — Web Arayüzü ve Harita

Bu klasör yalnızca Merve'nin notları içindir. Projenin ana README dosyası kök klasördedir.

## Çalıştırma (Windows PowerShell)

İlk kez bir kere:

```powershell
# npm komutları "running scripts is disabled" hatası verirse:
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned

cd web
npm install
```

Her seferinde:

```powershell
cd web
npm run dev
```

Terminalde çıkan adresi (genelde http://localhost:5173) tarayıcıda açın.
Kapatmak için terminalde `Ctrl + C`.

## Dosya sahipliği (çakışma olmasın diye)

| Dosya / klasör | Sahibi |
|---|---|
| `web/src/components/` | Merve |
| `web/src/lib/risk.js` | Merve |
| `web/src/index.css`, `web/src/App.jsx` | Merve |
| `web/src/services/api.js` | Zeynep |
| `web/src/data/rules.js` | Zeynep |
| `data/demo_predictions.json` (kök klasör) | Elif günceller |
| `web/src/data/demo_predictions.json` | Yukarıdakinin kopyası, elle düzenlenmez |

Bileşenler veriyi JSON'dan doğrudan okumaz, her zaman `services/api.js` içindeki
`fetchRegions()` fonksiyonundan alır.

## Elif veriyi güncelleyince

Site kök klasördeki dosyayı değil, `web/src/data/` içindeki kopyayı okur.
Kök klasörde şunu çalıştırıp kopyayı yenileyin:

```powershell
Copy-Item data/demo_predictions.json web/src/data/demo_predictions.json
```

## Açık konular

- NDCI ve NDTI durum rozeti olarak gösteriliyor ("Yüksek", "Normal"), çünkü
  hem JSON hem Elif'in API'si bu değerleri durum olarak kullanıyor.
- `forecast_series` (günlük mg/L tahmini) nasıl üretilecek? Elif'in modeli
  sınıflandırıcı; risk olasılığı verir, mg/L değeri vermez.
- Harita, JSON'daki koordinatlara göre kendiliğinden konumlanıyor.
  Nisa'nın gerçek veri seti koordinatları gelince ek iş gerekmez.
- "Senaryo Dene" sonucu, Zeynep `predictScenario()` fonksiyonunu doldurunca görünecek.

## Git

```powershell
git checkout -b merve/arayuz-harita
git add web gorevler/merve
git commit -m "Merve animasyonlu web arayuzu ve harita"
git push -u origin merve/arayuz-harita
```
