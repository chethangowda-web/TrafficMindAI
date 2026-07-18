import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'

export default function BusiestLocationsChart({ data }) {
  if (!data?.length) {
    return (
      <div className="bg-surface border border-border-lane rounded p-4">
        <h3 className="text-sm font-medium text-text-muted mb-3">Busiest Locations</h3>
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-5 bg-surface-alt rounded animate-pulse" style={{ width: `${60 + Math.random() * 35}%` }} />
          ))}
        </div>
        <p className="text-xs text-text-muted mt-3">No data yet. Submit traffic analyses to populate.</p>
      </div>
    )
  }

  const sorted = [...data].sort((a, b) => b.count - a.count)

  return (
    <div className="bg-surface border border-border-lane rounded p-4">
      <h3 className="text-sm font-medium text-text-muted mb-3">Busiest Locations</h3>
      <ResponsiveContainer width="100%" height={sorted.length * 36 + 20}>
        <BarChart data={sorted} layout="vertical" margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis dataKey="location" type="category" width={120} tick={{ fill: '#7C8798', fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ background: '#141A22', border: '1px solid #2A323D', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#E8ECF1' }}
          />
          <Bar dataKey="count" fill="#FF5A4E" radius={[0, 4, 4, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
