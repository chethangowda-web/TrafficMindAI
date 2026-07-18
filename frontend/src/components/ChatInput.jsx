import { useState } from 'react'
import { Send } from 'lucide-react'

export default function ChatInput({ onSubmit, placeholder, loading }) {
  const [text, setText] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim() || loading) return
    onSubmit(text.trim())
    setText('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder || 'Type your message...'}
        className="flex-1 px-4 py-2.5 rounded bg-surface border border-border-lane text-text-primary placeholder-text-muted/50 font-body text-sm focus:outline-none focus:ring-1 focus:ring-route-blue focus:border-route-blue transition-colors"
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || !text.trim()}
        className="px-4 py-2.5 bg-route-blue text-white rounded hover:bg-route-blue/80 disabled:opacity-40 disabled:cursor-not-allowed font-medium transition-colors flex items-center gap-2 text-sm"
      >
        <Send size={15} />
        {loading ? 'Sending...' : 'Send'}
      </button>
    </form>
  )
}
