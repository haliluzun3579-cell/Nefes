// Alt bilgi: ekip, veri kaynağı ve prototip notu.
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-6 px-4 py-8 text-sm text-muted sm:px-6">
        <div>
          <p className="font-semibold text-ink">NEFES · FUB3V Ekibi</p>
          <p className="mt-1">Millî Teknoloji Atölyesi</p>
        </div>
        <div className="max-w-xl">
          <p>Ölçümler: <a className="text-cyan underline underline-offset-2" href="https://waterdata.usgs.gov/monitoring-location/USGS-07144790/" target="_blank" rel="noreferrer">USGS 07144790, Cheney Barajı</a>. Harita: OpenStreetMap. Dünya görüntüsü: NASA.</p>
          <p className="mt-1">Eğitim amaçlı prototiptir. Saha kararları için yerinde ölçüm yapılmalıdır.</p>
        </div>
      </div>
    </footer>
  )
}
