# NEFES - Modeli hic gormedigi bir barajda (Milford) deneme
# Model YENIDEN EGITILMEZ; Cheney ile egitilmis hali aynen kullanilir.
#
# Colab'da:
#   1) Ilk hucrede calistir:  !pip install -q scikit-learn==1.6.1
#   2) Soldaki klasore yukle: model_3day.joblib, model_7day.joblib,
#      processed_data.csv (Cheney), processed_data_milford.csv (Milford)
#   3) Bu kodun tamamini ikinci hucreye yapistirip calistir.
from pathlib import Path
import joblib
import pandas as pd
from sklearn.metrics import f1_score, precision_score, recall_score

ESIK = 5.0  # mg/L, etiketlerle ayni sinir


def bul(ad):
    """Dosyayi hem Colab klasorunde hem repo klasorlerinde arar."""
    for klasor in (".", "data", "api", "../data", "../api"):
        yol = Path(klasor) / ad
        if yol.exists():
            return yol
    return None


def oku(ad):
    yol = bul(ad)
    return None if yol is None else pd.read_csv(yol, parse_dates=["date"])


modeller = {g: joblib.load(bul(f"model_{g}day.joblib")) for g in (3, 7)}
ozellikler = modeller[3].feature_names_in_.tolist()

cheney = oku("processed_data.csv")
milford = oku("processed_data_milford.csv")

cheney_test = cheney[cheney["split"] == "test"]
kumeler = {"Cheney test (tum yil)": cheney_test}

if milford is None:
    print("UYARI: processed_data_milford.csv bulunamadi, yalnizca Cheney hesaplaniyor.\n")
else:
    eksik = [s for s in ozellikler + ["target_3d", "target_7d"] if s not in milford]
    if eksik:
        raise ValueError(f"Milford dosyasinda eksik sutunlar var: {eksik}")
    # Milford'da kis verisi yoksa adil karsilastirma icin Cheney'yi de ayni aylara indir
    aylar = sorted(milford["date"].dt.month.unique())
    ayni_ay = cheney_test[cheney_test["date"].dt.month.isin(aylar)]
    kumeler[f"Cheney test (ay: {aylar[0]}-{aylar[-1]})"] = ayni_ay
    kumeler["MILFORD (modelin gormedigi baraj)"] = milford

satirlar = []
for kume_adi, veri in kumeler.items():
    for gun, model in modeller.items():
        hedef = f"target_{gun}d"
        v = veri.dropna(subset=ozellikler + [hedef])
        y = v[hedef].astype(int)
        if y.nunique() < 2:
            print(f"UYARI: {kume_adi} / {gun} gun icinde tek sinif var, skor anlamsiz olur.")
        tahminler = {
            "Model": model.predict(v[ozellikler]),
            "Basit kural (bugun min DO < 5)": (v["do_min_mg_l"] < ESIK).astype(int),
            "Hep 'riskli' de": pd.Series(1, index=v.index),
        }
        for yontem, t in tahminler.items():
            satirlar.append({
                "Veri": kume_adi, "Gun": gun, "Yontem": yontem,
                "Kayit": len(v), "Riskli gun": int(y.sum()),
                "F1": f1_score(y, t, zero_division=0),
                "Precision": precision_score(y, t, zero_division=0),
                "Recall": recall_score(y, t, zero_division=0),
            })

sonuc = pd.DataFrame(satirlar).round(3)
sonuc.to_csv("milford_sonuclari.csv", index=False)
print(sonuc.to_string(index=False))
print("\nKaydedildi: milford_sonuclari.csv")
