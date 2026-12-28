import { useEffect, useMemo } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { ArrowDown, BellRing } from 'lucide-react'
import { fmt, pct } from '../lib/risk'
import { shortDate, longDate } from '../lib/snapshots'

// ---------------------------------------------------------------
// GİRİŞ EKRANI
// Süs değil, projenin hikâyesi: JSON'daki ilk tarihsel gün (3 Temmuz 2023)
// adım adım çizilir:
//   1) Oksijen çizgisi çizilir   2) NEFES uyarısı belirir
//   3) Çizgi yavaşça ertesi günün değerine iner; su da aynı anda renk değiştirir
// Çizgi ve su aynı "fall" değerinden beslenir (0 = henüz düşmedi, 1 = düştü),
// bu yüzden hep birlikte hareket ederler. Sayıların hepsi veriden gelir.
// ---------------------------------------------------------------
const W = 520
const H = 215
const Y_MIN = 3
const Y_MAX = 7.4
// Hız ayarı buradan: düşüş kaçıncı saniyede başlasın, kaç saniye sürsün
const FALL_START = 2.2
const FALL_TIME = 5
// Renklerin sırası: turkuaz -> sarı -> turuncu -> kırmızı
const STEPS = [0, 0.35, 0.68, 1]
const LINE_COLORS = ['#17BEBB', '#EAB308', '#F97316', '#EF4444']
const WATER_COLORS = {
  back: ['#0D3B4F', '#3B3A22', '#46291F', '#3A1C2B'],
  mid: ['#0F5663', '#5C5322', '#6B3A20', '#57202D'],
  front: ['#127A7E', '#85701F', '#94491F', '#7A2A33'],
}
const y = (v) => H - 34 - ((v - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 60)

function Bubbles() {
  // Kabarcıkların yeri sabit bir hesapla belirlenir; her açılışta aynı görünür
  const list = useMemo(
    () => Array.from({ length: 16 }, (_, i) => ({
      left: (i * 61) % 100, size: 5 + ((i * 7) % 13), delay: -((i * 1.7) % 12), time: 11 + ((i * 3) % 8),
    })), [],
  )
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {list.map((b, i) => (
        <span key={i} className="nefes-bubble"
          style={{ left: `${b.left}%`, width: b.size, height: b.size, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s` }} />
      ))}
    </div>
  )
}

// Ekranın altındaki su: üç kat dalga farklı hızlarda kayar, rengi "fall" değerine göre değişir.
const WAVE = 'M0,60 C200,20 400,20 600,60 S1000,100 1200,60 S1600,20 1800,60 S2200,100 2400,60 L2400,220 L0,220 Z'
function WaveLayer({ fall, colors, className }) {
  const fill = useTransform(fall, STEPS, colors)
  return (
    <svg className={`nefes-wave ${className}`} viewBox="0 0 2400 220" preserveAspectRatio="none">
      <motion.path d={WAVE} style={{ fill }} />
    </svg>
  )
}
function Water({ fall }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[34%] overflow-hidden">
      <WaveLayer fall={fall} colors={WATER_COLORS.back} className="nefes-wave-back" />
      <WaveLayer fall={fall} colors={WATER_COLORS.mid} className="nefes-wave-mid" />
      <WaveLayer fall={fall} colors={WATER_COLORS.front} className="nefes-wave-front" />
    </div>
  )
}

function StoryCard({ story, threshold, still, fall }) {
  const before = story.history.slice(-6).filter((d) => d.do_min_mg_l !== null)
  const next = story.actual_after[0]
  const step = (W - 80) / before.length
  const x = (i) => 40 + i * step
  const last = before.length - 1
  const from = before[last].do_min_mg_l
  const to = next.do_min_mg_l
  // Düşen noktanın yeri, rengi ve üstündeki sayı
  const dropX = useTransform(fall, [0, 1], [x(last), x(last + 1)])
  const dropY = useTransform(fall, [0, 1], [y(from), y(to)])
  const labelY = useTransform(dropY, (v) => v - 14)
  const color = useTransform(fall, STEPS, LINE_COLORS)
  const value = useTransform(fall, (v) => fmt(from + (to - from) * v))
  const label = useTransform(fall, [0, 0.12], [0, 1])
  const ending = useTransform(fall, [0.9, 1], [0, 1])
  const path = before.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.do_min_mg_l)}`).join(' ')
  // "still": hareketi azalt ayarı açıksa bekleme yok, her şey hemen görünür
  const at = (delay) => (still ? { duration: 0 } : { delay, duration: 0.45 })

  return (
    <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-deep-2/90 p-5 shadow-2xl shadow-black/30 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <p className="font-medium">Cheney Barajı, ABD</p>
        <p className="text-muted">Günün en düşük oksijeni, mg/L</p>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img"
        aria-label={`${longDate(story.measurement_date)} günü oksijen ${fmt(story.latest_do_min_mg_l)}, ertesi gün ${fmt(next.do_min_mg_l)} mg/L`}>
        <rect x="0" y={y(threshold)} width={W} height={H - 34 - y(threshold) + 12} fill="#EF4444" opacity="0.08" />
        <line x1="0" x2={W} y1={y(threshold)} y2={y(threshold)} stroke="#EF4444" strokeWidth="1.5" strokeDasharray="6 5" />
        <text x="2" y={y(threshold) + 18} fill="#F87171" fontSize="13">Kritik sınır: {threshold}</text>

        <motion.path d={path} fill="none" stroke="#17BEBB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: still ? 1 : 0 }} animate={{ pathLength: 1 }}
          transition={still ? { duration: 0 } : { delay: 0.3, duration: 1.2, ease: 'easeInOut' }} />
        {before.map((d, i) => (
          <g key={d.date}>
            <motion.circle cx={x(i)} cy={y(d.do_min_mg_l)} r={i === last ? 6 : 3.5} fill="#17BEBB"
              initial={{ opacity: still ? 1 : 0 }} animate={{ opacity: 1 }} transition={at(0.3 + (i / before.length) * 1.2)} />
            <text x={x(i)} y={H - 6} fill="#8FA6B6" fontSize="13" textAnchor="middle">{shortDate(d.date)}</text>
          </g>
        ))}
        <text x={x(last)} y={y(before[last].do_min_mg_l) - 14} fill="#E6F1F5" fontSize="16" fontWeight="600" textAnchor="middle">
          {fmt(before[last].do_min_mg_l)}
        </text>

        {/* Ertesi gün gerçekte ölçülen değere yavaşça iniş */}
        <motion.line x1={x(last)} y1={y(from)} x2={dropX} y2={dropY} strokeWidth="3" strokeLinecap="round" style={{ stroke: color, opacity: label }} />
        <motion.circle cx={dropX} cy={dropY} r="7" style={{ fill: color, opacity: label }} />
        <motion.text x={dropX} y={labelY} fontSize="16" fontWeight="600" textAnchor="middle" style={{ fill: color, opacity: ending }}>
          {value}
        </motion.text>
        <motion.text x={x(last + 1)} y={H - 6} fill="#FCA5A5" fontSize="13" textAnchor="middle" style={{ opacity: ending }}>{shortDate(next.date)}</motion.text>
      </svg>

      <motion.div initial={{ opacity: still ? 1 : 0, y: still ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={at(1.6)}
        className="mt-3 flex items-center gap-3 rounded-xl border border-risk-high/40 bg-risk-high/10 p-3">
        <BellRing size={20} className="shrink-0 text-risk-high" />
        <p className="text-sm leading-snug">
          <b>{longDate(story.measurement_date)}:</b> oksijen hâlâ sınırın üstünde, NEFES {pct(story.risk_probability_3d)} risk
          hesaplıyor. <motion.span style={{ opacity: ending }}>Ertesi gün oksijen {fmt(to)} mg/L’ye iniyor.</motion.span>
        </p>
      </motion.div>
    </div>
  )
}

export default function Hero({ meta, story }) {
  const still = useReducedMotion()
  const fall = useMotionValue(0)
  const hasStory = story?.actual_after?.length > 0
  useEffect(() => {
    if (!hasStory) return undefined
    if (still) { fall.set(1); return undefined }
    const run = animate(fall, 1, { delay: FALL_START, duration: FALL_TIME, ease: [0.35, 0, 0.45, 1] })
    return () => run.stop()
  }, [fall, still, hasStory])
  const fade = (delay) => ({
    initial: { opacity: still ? 1 : 0, y: still ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    transition: still ? { duration: 0 } : { duration: 0.6, delay },
  })

  return (
    <section id="giris" className="relative isolate overflow-hidden border-b border-white/10">
      <Water fall={fall} />
      <Bubbles />

      <div className="mx-auto grid min-h-[calc(100svh-65px)] max-w-7xl items-center gap-10 px-4 pb-32 pt-12 sm:px-6 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <motion.h1 {...fade(0.05)} className="text-4xl font-bold leading-[1.1] sm:text-5xl xl:text-6xl">
            Oksijen düşmeden <span className="text-cyan">önce</span> haber verin.
          </motion.h1>
          <motion.p {...fade(0.15)} className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            NEFES, bir barajın günlük oksijen ve sıcaklık ölçümlerine bakar; oksijenin
            3 veya 7 gün içinde balıklar için kritik sınırın altına inme riskini hesaplar.
          </motion.p>
          <motion.div {...fade(0.25)} className="mt-8 flex flex-wrap items-center gap-5">
            <a href="#pano" className="inline-flex items-center gap-2 rounded-xl bg-cyan px-5 py-3 font-semibold text-deep transition-transform hover:-translate-y-0.5">
              Haritayı aç <ArrowDown size={18} />
            </a>
            <a href="#nasil" className="text-ink underline decoration-white/30 underline-offset-4 hover:decoration-cyan">Nasıl çalışır?</a>
          </motion.div>
          <motion.p {...fade(0.35)} className="mt-8 max-w-md text-sm text-muted">
            {meta?.is_sample_template
              ? 'Demo veri: gösterilen değerler örnek şablondur, gerçek ölçüm değildir.'
              : 'Geçmişe ait gerçek ölçümlerle çalışan bir prototiptir, canlı saha alarmı değildir.'}
          </motion.p>
        </div>
        {hasStory && (
          <motion.div {...fade(0.2)} className="flex justify-center lg:justify-end">
            <StoryCard story={story} threshold={meta.threshold_mg_l ?? 5} still={still} fall={fall} />
          </motion.div>
        )}
      </div>
    </section>
  )
}
