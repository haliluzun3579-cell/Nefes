import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Tooltip, AttributionControl, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { RISK, riskKey } from '../lib/risk'

// Her istasyon için renkli nokta işareti üretir.
// Yüksek riskli noktalara nabız halkası eklenir.
function makeIcon(color, pulse, selected) {
  return L.divIcon({
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: `
      <div class="nefes-marker" style="color:${color}">
        ${pulse ? '<span class="ring"></span>' : ''}
        <span class="dot" style="background:${color};${selected ? 'box-shadow:0 0 0 3px #17BEBB;' : ''}"></span>
      </div>`,
  })
}

// Harita ilk açıldığında bütün noktaları kadraja sığdırır.
// Gerçek veri setinin koordinatları gelince harita kendiliğinden oraya gider.
function FitToRegions({ regions }) {
  const map = useMap()
  useEffect(() => {
    if (!regions.length) return
    const bounds = L.latLngBounds(regions.map((r) => [r.lat, r.lng]))
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 12 })
  }, [regions, map])
  return null
}

export default function MapView({ regions, allRegions, selectedId, onSelect }) {
  // Kadraj, filtreden bağımsız olarak bütün istasyonlara göre ayarlanır
  const fitRegions = useMemo(() => allRegions.filter((r) => r.lat != null && r.lng != null), [allRegions])

  return (
    <MapContainer
      center={[39, 35]}
      zoom={6}
      scrollWheelZoom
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
      <FitToRegions regions={fitRegions} />

      {regions.map((r) => {
        const key = riskKey(r)
        return (
          <Marker
            key={r.id}
            position={[r.lat, r.lng]}
            icon={makeIcon(RISK[key].color, key === 'yuksek', r.id === selectedId)}
            eventHandlers={{ click: () => onSelect(r.id) }}
          >
            <Tooltip direction="top" offset={[0, -10]} className="nefes-tooltip">
              {r.name} · {RISK[key].label}
            </Tooltip>
          </Marker>
        )
      })}
    </MapContainer>
  )
}
