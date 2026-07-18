import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#FF5A4E', '#FFB020', '#34D399', '#4C8DFF', '#7C8798']

export default function IncidentTypesChart({ data }) {
  if (!data?.length) {
    return (
      <div className="bg-surface border border-border-lane rounded p-4">
        <h3 className="text-sm font-medium text-text-muted mb-3">Common Incident Types</h3>
        <div className="flex justify-center gap-4 py-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="w-16 h-16 rounded-full bg-surface-alt animate-pulse" />
          ))}
        </div>
        <p className="text-xs text-text-muted text-center">No data yet. Report incidents to populate.</p>
      </div>
    )
  }

  return (
    <div className="bg-surface border border-border-lane rounded p-4">
      <h3 className="text-sm font-medium text-text-muted mb-3">Common Incident Types</h3>
      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="incident_type" cx="50%" cy="50%" innerRadius={48} outerRadius={68} paddingAngle={3}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#141A22', border: '1px solid #2A323D', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#E8ECF1' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap justify-center gap-3 mt-2">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs text-text-muted">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
            {d.incident_type} ({d.count})
          </div>
        ))}
      </div>
    </div>
  )
}
