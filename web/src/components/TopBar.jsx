import Logo from './Logo'

// Üst bar: logo, sayfa içi bağlantılar ve veri kaynağı rozeti.
// Rozet "source" bilgisini Zeynep'in api.js dosyasından alır (live / fallback).
const LINKS = [
  { href: '#pano', label: 'Pano' },
  { href: '#nasil', label: 'Nasıl çalışır?' },
]

// brandHidden: açılışta NEFES adı buraya uçarken yeri boş (görünmez) bekler.
export default function TopBar({ source, brandHidden }) {
  const live = source === 'live'
  const color = live ? '#22C55E' : '#F59E0B'

  return (
    <header className="sticky top-0 z-[1200] border-b border-white/10 bg-deep/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="#giris" data-nefes-logo className={`flex items-center gap-2.5 ${brandHidden ? 'opacity-0' : ''}`}>
          <Logo />
          <span className="text-lg font-bold tracking-wide">NEFES</span>
        </a>
        <nav className="hidden gap-6 text-sm text-muted sm:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-ink">{l.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs sm:text-sm">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          {live ? 'Canlı API bağlı' : 'Yedek veri modu'}
        </div>
      </div>
    </header>
  )
}
