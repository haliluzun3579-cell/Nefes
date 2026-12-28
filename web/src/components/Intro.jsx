import { useEffect, useRef, useState } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import Logo from './Logo'

// ---------------------------------------------------------------
// AÇILIŞ VİDEOSU (public/giris.mp4)
//   su damlası -> balık -> insan -> göl -> bulutlar -> Dünya
//   Dünya görüntüsü NASA Blue Marble dokusundan üretildi (telif kısıtı yok, kaynak: NASA)
// Sonra: 1) NEFES adı Dünya'nın üstünde belirir
//        2) video kaybolurken ad, üst bardaki yerine uçar ve oraya oturur
// "Geç" düğmesi, Esc tuşu veya ekrana tıklamak hepsini atlar.
// ---------------------------------------------------------------
const TITLE_AT = 7.8    // NEFES adı videonun kaçıncı saniyesinde belirsin
const TITLE_TIME = 1300 // ad yerine uçmadan önce kaç milisaniye kalsın
const FLY_TIME = 0.9    // uçuş kaç saniye sürsün

// onLand: uçuş başlıyor, site görünmeye başlasın / onDone: her şey bitti
export default function Intro({ onLand, onDone }) {
  const video = useRef(null)
  const logo = useRef(null)
  const calls = useRef({ onLand, onDone })
  const [step, setStep] = useState('video') // video -> ad -> ucus
  const brand = useAnimationControls()
  useEffect(() => { calls.current = { onLand, onDone } })

  useEffect(() => {
    const v = video.current
    const finish = () => calls.current.onDone()
    let frame
    const watch = () => {
      if (v.currentTime >= TITLE_AT || v.ended) setStep('ad')
      else frame = requestAnimationFrame(watch)
    }
    v.muted = true // tarayıcılar sesli videoyu kendiliğinden başlatmaz
    // Oynatmaya izin yoksa bekletmeden siteye geç
    v.play().catch((e) => { if (e.name !== 'AbortError') finish() })
    frame = requestAnimationFrame(watch)
    // Video yüklenemez veya takılırsa kimse bu ekranda kalmasın
    const guard = setTimeout(finish, 16000)
    const onKey = (e) => { if (e.key === 'Escape') finish() }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(guard)
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (step !== 'ad') return undefined
    brand.start({ opacity: 1, scale: 1, transition: { duration: 0.45, ease: 'easeOut' } })
    const t = setTimeout(async () => {
      // Büyük simge ile üst bardaki simgenin yerini ölç, aradaki farkı kapat
      const target = document.querySelector('[data-nefes-logo] svg')?.getBoundingClientRect()
      const from = logo.current?.querySelector('svg')?.getBoundingClientRect()
      if (!target || !from) { calls.current.onDone(); return }
      const box = logo.current.getBoundingClientRect()
      const scale = target.width / from.width
      setStep('ucus')
      calls.current.onLand()
      await brand.start({
        // Ölçek sol üst köşeye göre küçülür; simgenin kutu içindeki payı da hesaba katılır
        x: target.left - box.left - (from.left - box.left) * scale,
        y: target.top - box.top - (from.top - box.top) * scale,
        scale,
        transition: { duration: FLY_TIME, ease: [0.65, 0, 0.2, 1] },
      })
      calls.current.onDone()
    }, TITLE_TIME)
    return () => clearTimeout(t)
    // step 'ucus' olunca zamanlayıcı zaten çalışmıştır
  }, [step === 'video', brand]) // eslint-disable-line react-hooks/exhaustive-deps

  const flying = step === 'ucus'
  return (
    <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={flying ? undefined : onDone}
      className="fixed inset-0 z-[3000] overflow-hidden">
      <motion.div className="absolute inset-0 bg-deep" animate={{ opacity: flying ? 0 : 1 }} transition={{ delay: FLY_TIME * 0.5, duration: FLY_TIME * 0.5 }}>
        <video ref={video} src={`${import.meta.env.BASE_URL}giris.mp4`} muted playsInline preload="auto" aria-hidden="true"
          onError={onDone} className="h-full w-full object-cover" />
        {/* Ad okunsun diye Dünya hafifçe kararır */}
        <motion.div aria-hidden="true" className="absolute inset-0 bg-deep" initial={{ opacity: 0 }}
          animate={{ opacity: step === 'video' ? 0 : 0.28 }} transition={{ duration: 0.45 }} />
      </motion.div>

      {/* Üst bardaki adın aynısı, 4 kat büyüğü (mobilde 3): küçülünce tam yerine oturur */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <motion.div ref={logo} initial={{ opacity: 0, scale: 1.12 }} animate={brand} style={{ transformOrigin: '0 0' }}
          className="flex items-center gap-[0.555em] text-[54px] sm:text-[80px]">
          <span className="block h-[2em] w-[2em] [&>svg]:h-full [&>svg]:w-full"><Logo /></span>
          <span className="font-bold leading-[1.555] tracking-wide [text-shadow:0_0_0.4em_rgba(7,20,34,0.75)]">NEFES</span>
        </motion.div>
      </div>

      {!flying && (
        <button type="button" onClick={onDone}
          className="absolute bottom-6 right-6 rounded-xl border border-white/30 bg-deep/70 px-5 py-2.5 font-medium transition-colors hover:bg-deep">
          Geç
        </button>
      )}
    </motion.div>
  )
}
