import { motion } from 'framer-motion'
import { Info } from 'lucide-react'

// Sayfanın başlık bölümü + demo veri uyarısı.
// Pilot bölge kuralı gereği: veri şablonsa ya da Türkiye uyarlamasıysa
// bunu açıkça söylüyoruz; demo veriyi gerçek ölçüm gibi sunmuyoruz.
export default function Hero({ meta }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-3xl font-bold leading-tight sm:text-4xl"
      >
        Oksijen düşmeden <span className="text-cyan">önce</span> haber verin.
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-2 max-w-2xl text-muted"
      >
        Uydu göstergeleri, hava verisi ve saha ölçümleriyle göl ve barajlarda
        3–7 günlük çözünmüş oksijen riskini tahmin ediyoruz.
      </motion.p>

      {meta?.is_sample_template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-4 flex items-start gap-2 rounded-xl border border-risk-mid/30 bg-risk-mid/10 px-3 py-2 text-sm text-amber-200"
        >
          <Info size={16} className="mt-0.5 shrink-0" />
          <span>
            <b>Demo veri:</b> Gösterilen istasyonlar ve değerler örnek şablondur; gerçek
            ölçüm değildir. Gerçek veri setinin koordinatları eklenecek.
          </span>
        </motion.div>
      )}
    </section>
  )
}
