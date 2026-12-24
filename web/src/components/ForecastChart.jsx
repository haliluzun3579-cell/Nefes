import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceLine, CartesianGrid,
} from 'recharts'

// 3–7 günlük DO tahmin grafiği.
// Kesikli kırmızı çizgi: 5 mg/L eşiği (balıklar için stres sınırı).
// Eşik değeri JSON'daki "threshold_mg_l" alanından gelir.
export default function ForecastChart({ series, threshold = 5, height = 260 }) {
  if (!series?.length) {
    return (
      <div className="grid place-items-center rounded-xl border border-dashed border-white/15 text-sm text-muted" style={{ height }}>
        Tahmin serisi yok (veri yetersiz)
      </div>
    )
  }

  const values = series.map((p) => p.do_mg_l)
  const min = Math.floor(Math.min(...values, threshold) - 1)
  const max = Math.ceil(Math.max(...values, threshold) + 1)

  // Eşiğin altına inen noktalar kırmızı, üstündekiler camgöbeği
  const Dot = ({ cx, cy, payload }) => (
    <circle
      cx={cx} cy={cy} r={4.5}
      fill={payload.do_mg_l < threshold ? '#EF4444' : '#17BEBB'}
      stroke="#071422" strokeWidth={2}
    />
  )

  return (
    <div>
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
          <defs>
            <linearGradient id="doFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#17BEBB" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#17BEBB" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="day" stroke="#8FA6B6" tickLine={false} axisLine={false} fontSize={12} tickMargin={8} />
          <YAxis domain={[min, max]} stroke="#8FA6B6" tickLine={false} axisLine={false} fontSize={12} unit="" />
          <Tooltip
            contentStyle={{ background: '#0B1D30', border: '1px solid rgba(23,190,187,0.4)', borderRadius: 8 }}
            labelStyle={{ color: '#8FA6B6' }}
            formatter={(v) => [`${String(v).replace('.', ',')} mg/L`, 'DO tahmini']}
          />
          <ReferenceLine
            y={threshold}
            stroke="#EF4444"
            strokeDasharray="6 5"
          />
          <Area
            type="monotone"
            dataKey="do_mg_l"
            stroke="#17BEBB"
            strokeWidth={2.5}
            fill="url(#doFill)"
            dot={<Dot />}
            activeDot={{ r: 6 }}
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
      {/* Açıklama grafiğin altında: dar alanlarda noktaların üstüne binmesin diye */}
      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-5 border-t-2 border-dashed border-risk-high" />
          {String(threshold).replace('.', ',')} mg/L eşik (altı balıklar için stresli)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-risk-high" /> eşik altı tahmin
        </span>
      </div>
    </div>
  )
}
