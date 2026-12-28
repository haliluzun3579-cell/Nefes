// NEFES simgesi: su damlası + nefes/nabız çizgisi. Sekme ikonu (public/favicon.svg) ile aynı çizim.
export default function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="#0B1D30" />
      <path d="M32 9C24 21 15 29 15 39a17 17 0 0 0 34 0C49 29 40 21 32 9Z" fill="#17BEBB" />
      <path d="M20 40h7l4-8 5 14 3-6h6" fill="none" stroke="#071422" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
