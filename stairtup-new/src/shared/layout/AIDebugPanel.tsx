import { useState, useRef, useEffect } from 'react'
import { useAIDebugStore } from '@/core/ai-engine/debugStore'
import type { AIDebugLog } from '@/core/ai-engine/debugStore'

export default function AIDebugPanel() {
  const { logs, clearLogs } = useAIDebugStore()
  const [isOpen, setIsOpen] = useState(false)
  const [expandedLog, setExpandedLog] = useState<string | null>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)

  // Handle drag
  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, dragOffset])

  const handleDragStart = (e: React.MouseEvent) => {
    if (!panelRef.current) return
    const rect = panelRef.current.getBoundingClientRect()
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
    setIsDragging(true)
  }

  // Calculate position (default: bottom-right)
  const getStyle = (): React.CSSProperties => {
    if (position.x === 0 && position.y === 0) {
      // Default position
      return {
        bottom: '1rem',
        right: '1rem',
      }
    }
    // Dragged position
    return {
      left: `${position.x}px`,
      top: `${position.y}px`,
    }
  }

  return (
    <div className="fixed z-50" style={getStyle()}>
      {/* Floating button (always visible) */}
      {!isOpen && (
        <div
          ref={panelRef}
          onMouseDown={handleDragStart}
          className="cursor-move"
        >
          <button
            onClick={() => setIsOpen(true)}
            className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg shadow-lg font-mono text-sm flex items-center gap-2 transition-all"
            title="Open AI Debug Console"
          >
            <span>🧠</span>
            <span>AI Debug{logs.length > 0 ? ` (${logs.length})` : ''}</span>
          </button>
        </div>
      )}

      {/* Debug panel */}
      {isOpen && (
        <div
          ref={panelRef}
          className="bg-[var(--color-dark-bg)] border border-gray-800 rounded-lg shadow-2xl w-[600px] max-h-[80vh] flex flex-col"
        >
          {/* Header (draggable) */}
          <div
            className="flex items-center justify-between p-3 border-b border-gray-800 cursor-move select-none"
            onMouseDown={handleDragStart}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🧠</span>
              <h3 className="font-mono text-sm font-bold text-gray-100">
                AI Debug Console
              </h3>
              <span className="text-xs text-gray-400">({logs.length} logs)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearLogs}
                className="text-xs text-gray-400 hover:text-gray-200 px-2 py-1 rounded"
              >
                Clear
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-200 text-lg leading-none"
              >
                ×
              </button>
            </div>
          </div>

          {/* Logs */}
          <div className="overflow-y-auto p-3 space-y-2 flex-1">
            {logs.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">
                No AI calls yet
              </div>
            ) : (
              logs.map((log) => <LogItem key={log.id} log={log} expandedLog={expandedLog} setExpandedLog={setExpandedLog} />)
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function LogItem({
  log,
  expandedLog,
  setExpandedLog,
}: {
  log: AIDebugLog
  expandedLog: string | null
  setExpandedLog: (id: string | null) => void
}) {
  const isExpanded = expandedLog === log.id

  return (
    <div className="border border-gray-800 rounded bg-gray-800/50">
      {/* Header */}
      <button
        onClick={() => setExpandedLog(isExpanded ? null : log.id)}
        className="w-full p-2 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
      >
        <div className="flex items-center gap-2 text-xs">
          <span className={log.success ? 'text-green-400' : 'text-red-400'}>
            {log.success ? '✓' : '✗'}
          </span>
          <span className="text-primary font-mono">{log.action}</span>
          <span className="text-gray-500">•</span>
          <span className="text-blue-400 font-mono">
            {log.moduleId}
            {log.subModule && (
              <span className="text-cyan-400">/{log.subModule}</span>
            )}
          </span>
          <span className="text-gray-500">•</span>
          <span className="text-gray-400">{log.duration}ms</span>
        </div>
        <div className="text-gray-500 text-xs">
          {log.timestamp.toLocaleTimeString()}
        </div>
      </button>

      {/* Expanded details */}
      {isExpanded && (
        <div className="border-t border-gray-800 p-3 space-y-3 text-xs">
          {/* Request */}
          <div>
            <div className="text-yellow-400 font-mono font-bold mb-1">
              REQUEST:
            </div>
            {log.request.systemPrompt && (
              <div className="mb-2">
                <div className="text-gray-400 text-[10px] uppercase mb-1">
                  System Prompt:
                </div>
                <pre className="bg-[var(--color-dark-bg)] p-2 rounded text-gray-300 overflow-x-auto whitespace-pre-wrap text-[11px] leading-relaxed">
                  {log.request.systemPrompt}
                </pre>
              </div>
            )}
            <div className="text-gray-400 text-[10px] uppercase mb-1">
              User Prompt:
            </div>
            <pre className="bg-[var(--color-dark-bg)] p-2 rounded text-gray-300 overflow-x-auto whitespace-pre-wrap text-[11px] leading-relaxed">
              {log.request.prompt}
            </pre>
            {log.request.context && Object.keys(log.request.context).length > 0 && (
              <div className="mt-2">
                <div className="text-gray-400 text-[10px] uppercase mb-1">
                  Context:
                </div>
                <pre className="bg-[var(--color-dark-bg)] p-2 rounded text-gray-300 overflow-x-auto text-[11px]">
                  {JSON.stringify(log.request.context, null, 2)}
                </pre>
              </div>
            )}
            {log.request.config && (
              <div className="mt-2 flex gap-3 text-[10px] text-gray-400">
                {log.request.config.model && <span>Model: {log.request.config.model}</span>}
                {log.request.config.temperature && <span>Temp: {log.request.config.temperature}</span>}
                {log.request.config.maxTokens && <span>Max: {log.request.config.maxTokens}</span>}
              </div>
            )}
          </div>

          {/* Response */}
          <div>
            <div className="text-green-400 font-mono font-bold mb-1">
              RESPONSE:
            </div>
            {log.success ? (
              <>
                <pre className="bg-[var(--color-dark-bg)] p-2 rounded text-gray-300 overflow-x-auto whitespace-pre-wrap text-[11px] leading-relaxed">
                  {log.response.content}
                </pre>
                {log.response.usage && (
                  <div className="mt-2 flex gap-3 text-[10px] text-gray-400">
                    <span>In: {log.response.usage.promptTokens}</span>
                    <span>Out: {log.response.usage.completionTokens}</span>
                    <span>Total: {log.response.usage.totalTokens} tokens</span>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-red-900/20 border border-red-800 p-2 rounded text-red-400 text-[11px]">
                Error: {log.error}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
