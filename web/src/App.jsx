import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { fetchRegions } from './services/api'
import { applyFilter } from './lib/risk'
import { atDate, getDates } from './lib/snapshots'
import { evaluateEntry, loadStored, saveStored, withFieldData } from './lib/fieldData'
import TopBar from './components/TopBar'
import Intro from './components/Intro'
import Hero from './components/Hero'
import DatePicker from './components/DatePicker'
import KpiCards from './components/KpiCards'
import Tabs from './components/Tabs'
import RiskFilter from './components/RiskFilter'
import MapView from './components/MapView'
import RegionDrawer from './components/RegionDrawer'
import AnalysisView from './components/AnalysisView'
import ScenarioView from './components/ScenarioView'
import DataIntake from './components/DataIntake'
import HowItWorks from './components/HowItWorks'
import Footer from './components/Footer'

// ---------------------------------------------------------------
// Uygulamanın ana bileşeni. Görevi:
//  1) Veriyi servisten bir kez çekmek (fetchRegions)
//  2) Sayfanın "durumunu" tutmak: tarih, sekme, filtre, seçili istasyon
//  3) Kurumların eklediği ölçümleri (fieldData) gri istasyonların üstüne yazmak
//  4) Bu bilgileri alt bileşenlere dağıtmak
// Alt bileşenler veriyi kendileri çekmez; hepsi buradan alır.
// ---------------------------------------------------------------
function Page({ intro }) {
  const [data, setData] = useState(null)
  const [source, setSource] = useState('fallback')
  const [date, setDate] = useState(null)
  const [tab, setTab] = useState('harita')
  const [filter, setFilter] = useState('tumu')
  const [selectedId, setSelectedId] = useState(null)
  const [analysisId, setAnalysisId] = useState(null)
  const [fieldData, setFieldData] = useState(loadStored) // { istasyonId: { rows, sources, sample } }
  const [fieldResults, setFieldResults] = useState({})
  const [intakeId, setIntakeId] = useState(null)

  useEffect(() => {
    fetchRegions().then(({ source, data }) => {
      setSource(source)
      setData(data)
      setDate(getDates(data.regions)[0]?.date ?? null)
    })
  }, [])

  // Eklenen ölçümler değişince sakla ve (API açıksa) modele sor
  useEffect(() => {
    saveStored(fieldData)
    let current = true
    Promise.all(Object.entries(fieldData).map(async ([id, e]) => [id, await evaluateEntry(e.rows, data?.threshold_mg_l)]))
      .then((list) => { if (current) setFieldResults(Object.fromEntries(list)) })
    return () => { current = false }
  }, [fieldData, data])

  function changeField(id, entry) {
    setFieldResults(({ [id]: _, ...rest }) => rest)
    setFieldData(({ [id]: _, ...rest }) => (entry ? { ...rest, [id]: entry } : rest))
    setFilter('tumu') // rengi değişen istasyon filtre yüzünden kaybolmasın
  }

  const dates = useMemo(() => getDates(data?.regions ?? []), [data])
  const threshold = data?.threshold_mg_l ?? 5
  const regions = useMemo(
    () => atDate(data?.regions ?? [], date).map((r) => withFieldData(r, fieldData[r.id], fieldResults[r.id], threshold)),
    [data, date, fieldData, fieldResults, threshold],
  )
  const filtered = useMemo(() => applyFilter(regions, filter), [regions, filter])
  const snapshots = data?.regions.find((r) => r.snapshots?.length)?.snapshots ?? []

  const selected = filtered.find((r) => r.id === selectedId) ?? null
  const analysisSelected = filtered.find((r) => r.id === analysisId) ?? filtered[0] ?? null

  const intakeRegion = data?.regions.find((r) => r.id === intakeId)

  if (!data) {
    return <div className="grid min-h-screen place-items-center text-muted">Veri yükleniyor…</div>
  }

  return (
    <div className="min-h-full">
      <TopBar source={source} brandHidden={intro !== 'bitti'} />
      {/* key: açılış videosu bitince girişteki animasyon baştan başlasın */}
      <Hero key={intro === 'video' ? 'bekle' : 'basla'} meta={data} story={snapshots[0]} />

      <main>
        <section id="pano" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-14 sm:px-6">
          <h2 className="text-3xl font-bold">Risk panosu</h2>
          {dates.length > 1 && (
            <>
              <p className="mb-5 mt-2 max-w-2xl text-muted">
                Geçmişten bir gün seçin. Pano, o günün akşamında sistemin ne diyeceğini gösterir.
              </p>
              <DatePicker dates={dates} value={date} onChange={setDate} />
            </>
          )}
          <KpiCards regions={regions} metrics={data.model_metrics} />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Tabs active={tab} onChange={setTab} />
            {tab !== 'senaryo' && <RiskFilter regions={regions} value={filter} onChange={setFilter} />}
          </div>

          {/* Sekme geçiş animasyonu: eski içerik solarak çıkar, yenisi kayarak gelir */}
          <div className="mt-4">
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                {tab === 'harita' && (
                  <div className="glass relative h-[620px] overflow-hidden p-1.5">
                    <MapView regions={filtered} allRegions={data.regions} selectedId={selectedId} onSelect={setSelectedId} />
                    <AnimatePresence>
                      {selected && (
                        <RegionDrawer key={selected.id} region={selected} threshold={threshold} onClose={() => setSelectedId(null)}
                          onAdd={() => setIntakeId(selected.id)} onRemove={() => changeField(selected.id, null)} />
                      )}
                    </AnimatePresence>
                    {!selected && (
                      <div className="pointer-events-none absolute bottom-10 left-1/2 z-[500] -translate-x-1/2 whitespace-nowrap rounded-full bg-deep/90 px-4 py-2 text-sm">
                        Ayrıntı için bir istasyona tıklayın
                      </div>
                    )}
                  </div>
                )}
                {tab === 'analiz' && (
                  <AnalysisView regions={filtered} selected={analysisSelected} onSelect={setAnalysisId}
                    threshold={threshold} metrics={data.model_metrics}
                    onAdd={() => setIntakeId(analysisSelected.id)} onRemove={() => changeField(analysisSelected.id, null)} />
                )}
                {tab === 'senaryo' && <ScenarioView snapshots={snapshots} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
        <HowItWorks metrics={data.model_metrics} />
      </main>
      <Footer />
      {intakeRegion && (
        <DataIntake region={intakeRegion} entry={fieldData[intakeId]} threshold={threshold}
          onSave={(entry) => changeField(intakeId, entry)} onClose={() => setIntakeId(null)} />
      )}
    </div>
  )
}

// Sayfa her açıldığında önce tanıtım videosu oynar, bitince (veya geçilince) site görünür.
// Bilgisayarında "hareketi azalt" ayarı açık olanlara video gösterilmez.
export default function App() {
  const still = useReducedMotion()
  const [intro, setIntro] = useState(still ? 'bitti' : 'video') // video -> ucus -> bitti
  return (
    <>
      <div className="min-h-full" inert={intro !== 'bitti'}><Page intro={intro} /></div>
      <AnimatePresence>{intro !== 'bitti' && <Intro onLand={() => setIntro('ucus')} onDone={() => setIntro('bitti')} />}</AnimatePresence>
    </>
  )
}
