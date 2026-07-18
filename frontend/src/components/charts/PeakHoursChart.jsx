import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'

export default function PeakHoursChart({ data }) {
  if (!data?.length) {
    return (
      <div className="bg-surface border border-border-lane rounded p-4">
        <h3 className="text-sm font-medium text-text-muted mb-3">Peak Hours</h3>
        <div className="h-32 flex items-end gap-1">
          {[...Array(24)].map((_, i) => (
            <div key={i} className="flex-1 bg-surface-alt rounded-t animate-pulse" style={{ height: `${20 + Math.random() * 60}%` }} />
          ))}
        </div>
        <p className="text-xs text-text-muted mt-3">No data yet. Submit traffic analyses to populate.</p>
      </div>
    )
  }

  return (
    <div className="bg-surface border border-border-lane rounded p-4">
      <h3 className="text-sm font-medium text-text-muted mb-3">Peak Hours</h3>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={data} margin={{ left: -20, right: 0, top: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="peakGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4C8DFF" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#4C8DFF" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} tick={{ fill: '#7C8798', fontSize: 10 }} tickLine={false} axisLine={false} interval={3} />
          <YAxis hide />
          <Tooltip
            contentStyle={{ background: '#141A22', border: '1px solid #2A323D', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#E8ECF1' }}
            formatter={(val) => [val, 'Reports']}
            labelFormatter={(h) => `${h}:00`}
          />
          <Area type="monotone" dataKey="count" stroke="#4C8DFF" strokeWidth={2} fill="url(#peakGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
