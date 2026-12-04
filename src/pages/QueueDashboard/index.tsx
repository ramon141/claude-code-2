import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Activity } from 'lucide-react'
import { useQueueStateControllerGetState } from '../../api/generated/api'
import type { QueueState } from '../../api/generated/models'
import StatsCards from './components/StatsCards'

const REFRESH_INTERVAL_MS = 10000

function formatLastProcessed(iso?: string): string {
  if (!iso) return 'Nunca'
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'Agora mesmo'
  if (minutes === 1) return '1 minuto atrás'
  if (minutes < 60) return `${minutes} minutos atrás`
  const hours = Math.floor(minutes / 60)
  return hours === 1 ? '1 hora atrás' : `${hours} horas atrás`
}

function DaemonStatus({ state }: { state: QueueState }) {
  return (
    <div className="bg-claude-surface rounded-xl border border-claude-border p-5">
      <div className="flex items-center gap-3 mb-4">
        <Activity className="w-5 h-5 text-claude-primary" />
        <h3 className="text-claude-text font-semibold">Status do Daemon</h3>
      </div>
      <div className="py-2 flex items-center justify-between">
        <span className="text-claude-muted text-sm">Último processado</span>
        <span className="text-claude-text text-sm">{formatLastProcessed(state.lastProcessed)}</span>
      </div>
    </div>
  )
}

function PageHeader() {
  const navigate = useNavigate()

  return (
    <div className="border-b border-claude-border px-6 py-4 flex items-center gap-4">
      <button type="button" onClick={() => navigate('/')} className="text-claude-muted hover:text-claude-text transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>
      <h1 className="text-claude-text font-semibold">Queue Monitor</h1>
    </div>
  )
}

function DashboardContent() {
  const { data: state, isLoading } = useQueueStateControllerGetState({
    query: { refetchInterval: REFRESH_INTERVAL_MS },
  })

  return (
    <div className="min-h-screen bg-claude-bg">
      <PageHeader />
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <span className="w-8 h-8 border-2 border-claude-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {state && (
          <>
            <StatsCards state={state} />
            <DaemonStatus state={state} />
          </>
        )}
        {!isLoading && !state && (
          <div className="text-center py-20">
            <p className="text-claude-muted text-sm">Não foi possível carregar os dados do daemon.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function QueueDashboard() {
  return <DashboardContent />
}
