import { fmt } from '../lib/risk'

// "Nasıl çalışır?" bölümü: veri -> model -> karar. Sayılar JSON'daki model_metrics'ten gelir.
export default function HowItWorks({ metrics }) {
  const e = metrics?.early_warning_3d
  const steps = [
    { title: 'Ölçümleri toplar', text: 'ABD Jeoloji Araştırmaları Kurumu’nun (USGS) Cheney Barajı’nda 2014–2023 arasında kaydettiği günlük oksijen ve su sıcaklığını kullanır.' },
    { title: 'Riski hesaplar', text: `Random Forest modeli bugünün ve önceki günlerin değerlerine bakar. Eğitimde görmediği ${metrics?.test_days ?? '—'} günde F1 skoru 3 gün için ${fmt(metrics?.f1_3day, 2)}, 7 gün için ${fmt(metrics?.f1_7day, 2)}.` },
    { title: 'Ne yapılacağını söyler', text: 'Yüzdeyi saha ekibinin uygulayabileceği bir öneriye çevirir. Yeterli ölçüm yoksa tahmin üretmez, “veri yetersiz” der.' },
  ]
  return (
    <section id="nasil" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-20 sm:px-6">
      <h2 className="text-3xl font-bold">Nasıl çalışır?</h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="border-t-2 border-cyan/60 pt-4">
            <h3 className="text-xl font-semibold"><span className="text-cyan">{i + 1}.</span> {s.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="glass mt-10 p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Sınırlılıklar ve sonraki adımlar</h3>
        <ul className="mt-3 grid list-disc gap-x-10 gap-y-2 pl-5 text-muted md:grid-cols-2">
          <li>Model tek bir istasyonun verisiyle eğitildi. Sıradaki adım, başka bir barajda sınamak.</li>
          {e && <li>Oksijen hâlâ güvenliyken yaklaşan düşüşü {e.toplam} günün {e.yakalanan}’unda önceden yakaladı. Bu oranı artırmayı hedefliyoruz.</li>}
          <li>Uydu göstergeleri (NDCI, NDTI) henüz modelde yok, sonraki aşamada eklenecek.</li>
          <li>Keban için açık günlük ölçüm bulunmuyor. Yetkili kurumlar ölçüm ekledikçe veri birikecek; model yeterli kayıtla yeniden eğitilip orada sınanacak.</li>
        </ul>
      </div>
    </section>
  )
}
