// ZEYNEP SERVİSİ — BU DOSYANIN SAHİBİ ZEYNEP
// ZEYNEP SERVİSİ — BU DOSYANIN SAHİBİ ZEYNEP
import demo from '../data/demo_predictions.json';
import { evaluateWaterCondition } from '../data/rules';

const API_BASE_URL = 'http://localhost:8000';
const TIMEOUT_MS = 2000;

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    if (!response.ok) throw new Error('API yanıt vermedi');
    return await response.json();
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

export async function fetchRegions() {
  try {
    const liveData = await fetchWithTimeout(`${API_BASE_URL}/regions`);
    return { source: 'live', data: liveData };
  } catch (error) {
    return { source: 'fallback', data: demo };
  }
}

export async function predictScenario(payload) {
  try {
    const livePrediction = await fetchWithTimeout(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return livePrediction;
  } catch (error) {
    const doVal = payload.latest_do_mg_l;
    const isDataMissing = doVal === null || doVal === undefined || Number.isNaN(doVal);

    const evaluated = evaluateWaterCondition({
      ...payload,
      data_status: isDataMissing ? 'veri_yetersiz' : 'ok',
      risk_probability_3d: null,
      risk_probability_7d: null
    });

    return {
      risk_level: evaluated.risk_level,
      // Model çalışmadığı için yüzde yok; sonuç yalnızca karar kurallarından gelir
      risk_probability_3d: null,
      risk_probability_7d: null,
      source: 'rules',
      interpretation: evaluated.interpretation,
      recommendation: evaluated.recommendation
    };
  }
}
