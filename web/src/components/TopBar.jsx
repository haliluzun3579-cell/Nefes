import { motion } from 'framer-motion'
import { Waves } from 'lucide-react'

// Üst bar: logo + veri kaynağı rozeti.
// Rozet, verinin Elif'in API'sinden mi (canlı) yoksa yedek JSON'dan mı
// geldiğini gösterir. Bilgiyi Zeynep'in api.js'indeki "source" alanından alır.
export default function TopBar({ source }) {
  const live = source === 'live'
  const color = live ? '#22C55E' : '#F59E0B'
  const text = live ? 'Canlı API bağlı' : 'Demo yedek veri modu'

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-[1000] border-b border-white/10 bg-deep/80 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-cyan/15 text-cyan">
            <Waves size={20} />
          </div>
          <div className="leading-tight">
            <p className="text-lg font-bold tracking-wide">NEFES</p>
            <p className="text-xs text-muted">Çözünmüş oksijen erken uyarı</p>
          </div>
        </div>

        {/* Nabız efektli durum rozeti */}
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs sm:text-sm">
          <span className="relative flex h-2.5 w-2.5">
            <motion.span
              className="absolute inline-flex h-full w-full rounded-full"
              style={{ background: color }}
              animate={{ scale: [1, 2.2], opacity: [0.7, 0] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          </span>
          {text}
        </div>
      </div>
    </motion.header>
  )
}
