// web/src/data/rules.js
export const DECISION_RULES_TABLE = [
  { id: 'rule-1', condition: 'NDCI ↑, bulanıklık normal', interpretation: 'Alg artışı olasıdır.', recommendation: 'Klorofil-a ölçümü / hücre sayımı ile doğrulayın.' },
  { id: 'rule-2', condition: 'Yağış sonrası NDTI ↑, NDCI sabit', interpretation: 'Taşınan tortu olabilir.', recommendation: 'Yağış ve saha bulanıklık kaydını karşılaştırın.' },
  { id: 'rule-3', condition: 'İki gösterge birlikte ↑', interpretation: 'Neden belirsizdir.', recommendation: 'Öncelikli saha kontrolü için işaretleyin.' },
  { id: 'rule-4', condition: 'DO Riski Yüksek (≥ %70)', interpretation: '3–7 günde kritik düşüş riski.', recommendation: '24 saatte yerinde DO ölçümü planlayın.' },
  { id: 'rule-5', condition: 'Yeterli geçmiş veri yok', interpretation: 'veri yetersiz', recommendation: 'Uyarı üretmeyin; ek ölçüm biriktirin.' }
];

export function evaluateWaterCondition(data) {
  if (
    !data ||
    data.data_status === 'veri_yetersiz' ||
    data.latest_do_mg_l === null ||
    data.latest_do_mg_l === undefined ||
    data.ndci_status === 'veri_yetersiz' ||
    data.ndti_status === 'veri_yetersiz'
  ) {
    return {
      data_status: 'veri_yetersiz',
      risk_level: 'bilinmiyor',
      badge_text: 'Veri Yetersiz',
      interpretation: 'Yeterli geçmiş veri yok (veri yetersiz).',
      recommendation: 'Uyarı üretmeyin; bu bölgede ek ölçüm biriktirin.'
    };
  }

  const riskProb = Math.max(data.risk_probability_3d ?? 0, data.risk_probability_7d ?? 0);
  // Günün en düşük oksijeni verildiyse ona da bak; ortalama iyi görünürken en düşük kritik olabilir
  const lowestDo = Math.min(data.latest_do_mg_l, data.do_min_mg_l ?? data.latest_do_mg_l);
  const isNdciHigh = data.ndci_status === 'yuksek';
  const isNdtiHigh = data.ndti_status === 'yuksek';

  if (riskProb >= 0.7 || lowestDo < 5.0 || data.risk_level === 'yuksek') {
    let extraNote = '3–7 günde kritik düşüş riski.';
    if (isNdciHigh && !isNdtiHigh) extraNote = 'Alg artışı olasıdır ve 3–7 günde kritik düşüş riski var.';
    else if (isNdciHigh && isNdtiHigh) extraNote = 'Alg ve bulanıklık birlikte yüksek; kritik oksijen düşüş riski var.';
    return {
      data_status: 'ok',
      risk_level: 'yuksek',
      badge_text: 'Yüksek Risk',
      interpretation: extraNote,
      recommendation: '24 saatte yerinde DO ölçümü planlayın.'
    };
  }

  if (isNdciHigh && isNdtiHigh) {
    return {
      data_status: 'ok',
      risk_level: 'orta',
      badge_text: 'Orta Risk (Kontrol Gerekli)',
      interpretation: 'Neden belirsizdir (alg ve bulanıklık birlikte yüksek).',
      recommendation: 'Öncelikli saha kontrolü için işaretleyin.'
    };
  }

  if (isNdciHigh && !isNdtiHigh) {
    return {
      data_status: 'ok',
      risk_level: 'orta',
      badge_text: 'Orta Risk (Alg Şüphesi)',
      interpretation: 'Alg artışı olasıdır.',
      recommendation: 'Klorofil-a ölçümü / hücre sayımı ile doğrulayın.'
    };
  }

  if (!isNdciHigh && isNdtiHigh) {
    return {
      data_status: 'ok',
      risk_level: 'orta',
      badge_text: 'Orta Risk (Tortu Şüphesi)',
      interpretation: 'Taşınan tortu olabilir.',
      recommendation: 'Yağış ve saha bulanıklık kaydını karşılaştırın.'
    };
  }

  // Uydu göstergeleri normal ama oksijen riski orta (%40–70) veya değer sınıra yakın
  if (riskProb >= 0.4 || lowestDo < 6.0) {
    return {
      data_status: 'ok',
      risk_level: 'orta',
      badge_text: 'Orta Risk',
      interpretation: 'Oksijen sınıra yaklaşabilir.',
      recommendation: 'Bölgeyi daha sık izleyin, ölçüm aralığını kısaltın.'
    };
  }

  return {
    data_status: 'ok',
    risk_level: 'dusuk',
    badge_text: 'Düşük Risk',
    interpretation: 'Değerler olağan aralıkta.',
    recommendation: 'Rutin izlemeye devam edin.'
  };
}
