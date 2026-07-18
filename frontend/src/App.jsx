import { useState, useRef, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import LaneDivider from './components/LaneDivider'
import ChatInput from './components/ChatInput'
import ResultCard from './components/ResultCard'
import StatusPill from './components/StatusPill'
import DashboardOverview from './components/DashboardOverview'
import TrafficAnalysisPanel from './components/TrafficAnalysisPanel'
import RouteRecommendationPanel from './components/RouteRecommendationPanel'
import IncidentReportPanel from './components/IncidentReportPanel'
import InsightsPanel from './components/InsightsPanel'
import { sendCoordinatorMessage } from './api/client'
import { MessageSquare, Camera, Navigation, AlertTriangle } from 'lucide-react'

const RANDOM_QUERIES = [
  'How bad is traffic on MG Road right now?',
  'What is the fastest route from Indiranagar to KR Puram?',
  'Report a broken-down truck near Silk Board junction blocking the left lane',
  'Is there heavy congestion on the Outer Ring Road near Marathahalli?',
  'What are the current traffic conditions near Hebbal flyover?',
  'Suggest a route from Electronic City to Whitefield avoiding tolls',
  'Report an accident near Majestic bus stand — two cars collided',
  'What is the traffic status on Bannerghatta Road?',
  'How long will it take from Yeshwanthpur to Koramangala right now?',
  'Report debris on the road near Bellandur junction causing delays',
]

const agentIcons = {
  traffic_analysis: <Camera size={16} />,
  route_recommendation: <Navigation size={16} />,
  incident_report: <AlertTriangle size={16} />,
}

const agentColors = {
  traffic_analysis: 'text-route-blue bg-route-blue/10 border-route-blue/30',
  route_recommendation: 'text-signal-green bg-signal-green/10 border-signal-green/30',
  incident_report: 'text-signal-red bg-signal-red/10 border-signal-red/30',
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [coordMessages, setCoordMessages] = useState([])
  const [coordLoading, setCoordLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [coordMessages])

  const handleCoordinatorSubmit = async (text) => {
    setCoordLoading(true)
    setCoordMessages((prev) => [...prev, { role: 'user', text }])
    try {
      const data = await sendCoordinatorMessage(text)
      setCoordMessages((prev) => [...prev, { role: 'assistant', data }])
    } catch (e) {
      setCoordMessages((prev) => [...prev, { role: 'error', text: e.message }])
    } finally {
      setCoordLoading(false)
    }
  }

  const renderCoordinator = () => (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-semibold text-text-primary">Coordinator</h2>
        <p className="text-sm text-text-muted mt-0.5">Ask anything about traffic — it routes to the right agent</p>
      </div>
      <LaneDivider />

      <ChatInput onSubmit={handleCoordinatorSubmit} loading={coordLoading} placeholder="e.g. How bad is traffic on MG Road?" />

      <div className="flex items-center gap-2">
        <span className="text-[11px] text-text-muted font-medium uppercase tracking-wider">Try</span>
        <button
          onClick={() => handleCoordinatorSubmit(RANDOM_QUERIES[Math.floor(Math.random() * RANDOM_QUERIES.length)])}
          disabled={coordLoading}
          className="px-2.5 py-1 rounded text-xs font-medium bg-surface-alt border border-border-lane text-text-muted hover:text-route-blue hover:border-route-blue/30 transition-colors disabled:opacity-40"
        >
          Random query
        </button>
      </div>

      {coordMessages.length === 0 && (
        <div className="text-center py-12 text-text-muted">
          <MessageSquare size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Ask about traffic, get route suggestions, or report incidents.</p>
        </div>
      )}

      <div className="space-y-3 max-h-[480px] overflow-y-auto">
        {coordMessages.map((msg, i) => (
          <div key={i}>
            {msg.role === 'user' && (
              <div className="flex justify-end">
                <div className="bg-route-blue/10 border border-route-blue/20 rounded px-4 py-2.5 max-w-[80%]">
                  <p className="text-sm text-text-primary">{msg.text}</p>
                </div>
              </div>
            )}
            {msg.role === 'error' && (
              <div className="bg-signal-red/10 border border-signal-red/20 rounded px-4 py-2.5">
                <p className="text-sm text-signal-red">{msg.text}</p>
              </div>
            )}
            {msg.role === 'assistant' && msg.data && (
              <ResultCard
                icon={agentIcons[msg.data.handled_by] || <MessageSquare size={16} />}
                badge={msg.data.handled_by?.replace(/_/g, ' ')}
                badgeLevel={null}
                className="border-l-2"
                style={{ borderLeftColor: msg.data.handled_by === 'traffic_analysis' ? '#4C8DFF' : msg.data.handled_by === 'route_recommendation' ? '#34D399' : msg.data.handled_by === 'incident_report' ? '#FF5A4E' : '#7C8798' }}
              >
                {msg.data.response?.clarification_needed ? (
                  <p className="text-text-primary">{msg.data.response.message}</p>
                ) : msg.data.handled_by === 'traffic_analysis' ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-text-muted">Traffic:</span>
                      <StatusPill level={msg.data.response?.traffic_level} />
                      <span className="font-mono text-[11px] text-text-muted">({(msg.data.response?.confidence * 100).toFixed(0)}% confidence)</span>
                    </div>
                    <p className="text-sm text-text-primary">{msg.data.response?.summary}</p>
                  </div>
                ) : msg.data.handled_by === 'route_recommendation' ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-text-primary">{msg.data.response?.recommended_route}</p>
                      <span className="font-mono text-lg font-semibold text-signal-green">{msg.data.response?.estimated_time_minutes} min</span>
                    </div>
                    <p className="text-sm text-text-muted">{msg.data.response?.reasoning}</p>
                  </div>
                ) : msg.data.handled_by === 'incident_report' ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-text-primary">{msg.data.response?.incident_type}</span>
                      <StatusPill level={msg.data.response?.severity} />
                    </div>
                    <p className="text-sm text-text-primary">{msg.data.response?.summary}</p>
                    {msg.data.response?.severity_reasoning && (
                      <p className="text-xs italic text-text-muted">{msg.data.response?.severity_reasoning}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-text-muted">{JSON.stringify(msg.data.response)}</p>
                )}
              </ResultCard>
            )}
          </div>
        ))}

        {coordLoading && (
          <div className="flex items-center gap-2 text-sm text-route-blue px-1">
            <span className="flex gap-1">
              <span className="typing-dot w-2 h-2 bg-route-blue rounded-full inline-block" />
              <span className="typing-dot w-2 h-2 bg-route-blue rounded-full inline-block" />
              <span className="typing-dot w-2 h-2 bg-route-blue rounded-full inline-block" />
            </span>
            Thinking...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-base">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-4 md:p-6 pb-20 md:pb-6">
          {activeTab === 'dashboard' && <DashboardOverview />}
          {activeTab === 'coordinator' && renderCoordinator()}
          {activeTab === 'traffic' && <TrafficAnalysisPanel />}
          {activeTab === 'route' && <RouteRecommendationPanel />}
          {activeTab === 'incident' && <IncidentReportPanel />}
          {activeTab === 'insights' && <InsightsPanel />}
        </div>
      </main>
    </div>
  )
}
