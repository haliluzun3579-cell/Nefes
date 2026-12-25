
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import pandas as pd
import joblib
import json
import math

app = FastAPI(title="NEFES API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)

API_KLASORU = Path(__file__).resolve().parent
DATA_KLASORU = API_KLASORU.parent / "data"

model_3 = joblib.load(API_KLASORU / "model_3day.joblib")
model_7 = joblib.load(API_KLASORU / "model_7day.joblib")

ozellikler = model_3.feature_names_in_.tolist()

@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_ready": True
    }

@app.get("/regions")
def regions():
    dosya = DATA_KLASORU / "demo_predictions.json"

    if not dosya.exists():
        raise HTTPException(
            status_code=503,
            detail="Bolge verileri henuz hazir degil."
        )

    with open(dosya, encoding="utf-8") as f:
        return json.load(f)

@app.post("/predict")
def predict(girdi: dict):

    girdi = girdi.copy()

    if "do_mg_l" not in girdi:
        girdi["do_mg_l"] = girdi.get("latest_do_mg_l")

    eksikler = [
        alan for alan in ozellikler
        if girdi.get(alan) is None
    ]

    if eksikler:
        return {
            "data_status": "veri_yetersiz",
            "risk_level": "bilinmiyor",
            "risk_probability_3d": None,
            "risk_probability_7d": None,
            "missing_features": eksikler,
            "interpretation": "Model girdileri eksik.",
            "recommendation": "Gerekli olcumleri tamamlayin.",
            "source": "live"
        }

    degerler = {}

    for alan in ozellikler:
        try:
            deger = float(girdi[alan])
            if not math.isfinite(deger):
                raise ValueError()
            degerler[alan] = deger
        except (TypeError, ValueError):
            raise HTTPException(
                status_code=422,
                detail=f"Gecersiz deger: {alan}"
            )

    X = pd.DataFrame([degerler], columns=ozellikler)

    risk_3 = float(model_3.predict_proba(X)[0][1])
    risk_7 = float(model_7.predict_proba(X)[0][1])

    risk = max(risk_3, risk_7)

    if risk >= 0.70:
        seviye = "yuksek"
        oneri = "24 saat icinde saha DO olcumu planlayin."
    elif risk >= 0.40:
        seviye = "orta"
        oneri = "Bolgeyi daha sik izleyin."
    else:
        seviye = "dusuk"
        oneri = "Rutin izlemeye devam edin."

    return {
        "data_status": "ok",
        "risk_level": seviye,
        "risk_probability_3d": risk_3,
        "risk_probability_7d": risk_7,
        "ndci_status": "veri_yetersiz",
        "ndti_status": "veri_yetersiz",
        "interpretation": "Random Forest model risk tahmini.",
        "recommendation": oneri,
        "forecast_series": [],
        "source": "live"
    }
