import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Tooltip, AttributionControl, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { RISK, riskKey } from '../lib/risk'

// Her istasyon için renkli nokta işareti üretir.
// Yüksek riskli noktalara nabız halkası eklenir.
// Kurumun eklediği veride kesik çizgili halka olur: model burada doğrulanmadı.
function makeIcon(color, pulse, selected, field) {
  return L.divIcon({
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: `
      <div class="nefes-marker" style="color:${color}">
        ${pulse ? '<span class="ring"></span>' : ''}
        ${field ? '<span class="field"></span>' : ''}
        <span class="dot" style="background:${color};${selected ? 'box-shadow:0 0 0 3px #17BEBB;' : ''}"></span>
      </div>`,
  })
}

// Haritanın bakış açısını yönetir:
//  - seçili istasyon yoksa bütün istasyonları kadraja sığdırır
//  - bir istasyon seçilince oraya uçar (sağdaki panel için biraz sola kaydırarak)
function Camera({ regions, selected }) {
  const map = useMap()
  useEffect(() => {
    if (selected) {
      const wide = map.getSize().x > 700
      const zoom = 10
      const point = map.project([selected.lat, selected.lng], zoom).add([wide ? 190 : 0, 0])
      map.flyTo(map.unproject(point, zoom), zoom, { duration: 1.2 })
    } else if (map.getSize().x < 700 && regions.length) {
      // Telefonda iki kıta birden sığmaz: ilk istasyonu (veri olanı) göster
      map.setView([regions[0].lat, regions[0].lng], 5)
    } else if (regions.length) {
      map.flyToBounds(L.latLngBounds(regions.map((r) => [r.lat, r.lng])), { padding: [70, 90], maxZoom: 11, duration: 0.8 })
    }
  }, [regions, selected, map])
  return null
}

export default function MapView({ regions, allRegions, selectedId, onSelect }) {
  // Kadraj, filtreden bağımsız olarak bütün istasyonlara göre ayarlanır
  const fitRegions = useMemo(() => allRegions.filter((r) => r.lat != null && r.lng != null), [allRegions])
  const target = useMemo(() => fitRegions.find((r) => r.id === selectedId) ?? null, [fitRegions, selectedId])

  return (
    <MapContainer
      center={[38, -29]}
      zoom={3}
      minZoom={2}
      scrollWheelZoom={false} // sayfa kaydırılırken harita yanlışlıkla uzaklaşmasın
      attributionControl={false}
      className="h-full w-full"
      style={{ borderRadius: '1rem' }}
    >
      {/* OpenStreetMap: API anahtarı istemez. Açık renkli gelir,
          index.css'teki .nefes-tiles kuralı koyu temaya çevirir. */}
      <TileLayer
        className="nefes-tiles"
        maxZoom={19}
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {/* Kaynak yazısı solda: sağda detay paneli üstünü kapatıyordu */}
      <AttributionControl position="bottomleft" />
      <Camera regions={fitRegions} selected={target} />

      {regions.map((r) => {
        const key = riskKey(r)
        return (
          <Marker
            key={r.id}
            position={[r.lat, r.lng]}
            icon={makeIcon(RISK[key].color, key === 'yuksek', r.id === selectedId, !!r.field)}
            eventHandlers={{ click: () => onSelect(r.id) }}
          >
            <Tooltip direction="top" offset={[0, -10]} className="nefes-tooltip">
              {r.name} · {RISK[key].label}{r.field ? (r.field.sample ? ' · örnek veri' : ' · kurum verisi') : ''}
            </Tooltip>
          </Marker>
        )
      })}
    </MapContainer>
  )
}
