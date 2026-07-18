import { MessageSquare, Camera, Navigation, AlertTriangle, BarChart3, LayoutDashboard } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'coordinator', label: 'Coordinator', icon: MessageSquare },
  { id: 'traffic', label: 'Traffic Analysis', icon: Camera },
  { id: 'route', label: 'Route', icon: Navigation },
  { id: 'incident', label: 'Incident Report', icon: AlertTriangle },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
]

export default function Sidebar({ activeTab, onTabChange }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-surface border-r border-border-lane shrink-0 h-screen sticky top-0">
        <div className="p-4 border-b border-border-lane">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-route-blue rounded flex items-center justify-center text-white font-display font-bold text-sm">T</div>
            <h1 className="font-display text-base font-semibold text-text-primary">TrafficMind</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-signal-green">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-signal-green opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-signal-green" />
            </span>
            System live
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                activeTab === id
                  ? 'bg-surface-alt text-route-blue'
                  : 'text-text-muted hover:text-text-primary hover:bg-surface-alt'
              }`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-surface border-t border-border-lane">
        <div className="flex items-center justify-around px-2 py-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded text-[10px] font-medium transition-colors ${
                activeTab === id
                  ? 'text-route-blue'
                  : 'text-text-muted'
              }`}
            >
              <Icon size={18} />
              <span className="truncate max-w-14">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}
