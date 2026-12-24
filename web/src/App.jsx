import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { fetchRegions } from './services/api'
import { applyFilter } from './lib/risk'
import TopBar from './components/TopBar'
import Hero from './components/Hero'
import KpiCards from './components/KpiCards'
import Tabs from './components/Tabs'
import RiskFilter from './components/RiskFilter'
import MapView from './components/MapView'
import RegionDrawer from './components/RegionDrawer'
import AnalysisView from './components/AnalysisView'
import ScenarioView from './components/ScenarioView'

// ---------------------------------------------------------------
// Uygulamanın ana bileşeni. Görevi:
//  1) Veriyi servisten bir kez çekmek (fetchRegions)
//  2) Sayfanın "durumunu" tutmak: hangi sekme, hangi filtre, hangi istasyon seçili
//  3) Bu bilgileri alt bileşenlere dağıtmak
// Alt bileşenler veriyi kendileri çekmez; hepsi buradan alır.
// ---------------------------------------------------------------
export default function App() {
  const [data, setData] = useState(null)
  const [source, setSource] = useState('fallback')
  const [tab, setTab] = useState('harita')
  const [filter, setFilter] = useState('tumu')
  const [selectedId, setSelectedId] = useState(null)
  const [analysisId, setAnalysisId] = useState(null)

  useEffect(() => {
    fetchRegions().then(({ source, data }) => {
      setSource(source)
      setData(data)
    })
  }, [])

  const regions = useMemo(() => data?.regions ?? [], [data])
  const filtered = useMemo(() => applyFilter(regions, filter), [regions, filter])
  const threshold = data?.threshold_mg_l ?? 5

  const selected = regions.find((r) => r.id === selectedId) ?? null
  const analysisSelected =
    filtered.find((r) => r.id === analysisId) ?? filtered[0] ?? null

  if (!data) {
    return <div className="grid h-full place-items-center text-muted">Veri yükleniyor…</div>
  }

  return (
    <div className="min-h-full pb-12">
      <TopBar source={source} />
      <Hero meta={data} />
      <KpiCards regions={regions} />
      <Tabs active={tab} onChange={setTab} />

      <main className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
        {tab !== 'senaryo' && (
          <div className="mb-4">
            <RiskFilter regions={regions} value={filter} onChange={setFilter} />
          </div>
        )}

        {/* Sekme geçiş animasyonu: eski içerik solarak çıkar, yenisi kayarak gelir */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {tab === 'harita' && (
              <div className="glass relative h-[560px] overflow-hidden p-1.5">
                <MapView
                  regions={filtered}
                  allRegions={regions}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
                <AnimatePresence>
                  {selected && (
                    <RegionDrawer
                      region={selected}
                      threshold={threshold}
                      onClose={() => setSelectedId(null)}
                    />
                  )}
                </AnimatePresence>
                {!selected && (
                  <div className="pointer-events-none absolute bottom-4 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-deep/80 px-3 py-1.5 text-xs text-muted">
                    Ayrıntı için bir istasyona tıklayın
                  </div>
                )}
              </div>
            )}

            {tab === 'analiz' && (
              <AnalysisView
                regions={filtered}
                selected={analysisSelected}
                onSelect={setAnalysisId}
                threshold={threshold}
                metrics={data.model_metrics}
              />
            )}

            {tab === 'senaryo' && <ScenarioView />}
          </motion.div>
        </AnimatePresence>

        <p className="mt-6 text-xs text-muted">
          {data.turkey_adaptation_note} · Veri tarihi: {new Date(data.generated_at).toLocaleString('tr-TR')}
        </p>
      </main>
    </div>
  )
}
