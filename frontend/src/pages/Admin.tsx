import { useQuery } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'

import { TopBar } from '../components/shell'
import { PageHeader, Skeleton, Surface } from '../components/ui'
import { adminApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { usd } from '../lib/format'

export function AdminPage() {
  const { user } = useAuth()

  const dash = useQuery({ queryKey: ['admin-dash'], queryFn: () => adminApi.dashboard() })

  if (user && user.role !== 'SUPER_ADMIN') return <Navigate to="/orgs" replace />

  const d = dash.data

  return (
    <div className="min-h-[100dvh] bg-paper dark:bg-[#0e1116]">
      <TopBar title="Platform" />
      <div className="mx-auto max-w-6xl px-6 py-10">
        <PageHeader
          title="Platform admin"
          description="Visible only to SUPER_ADMIN. Costs and eval runs reflect current backend instrumentation."
        />
        {dash.isLoading ? <Skeleton className="h-40" /> : null}
        {d ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Users', String(d.totalUsers)],
              ['Active 24h', String(d.activeUsers)],
              ['Organizations', String(d.organizations)],
              ['Workspaces', String(d.workspaces)],
              ['Documents', String(d.documents)],
              ['Chunks', String(d.indexedChunks)],
              ['Queries 24h', String(d.queries24h)],
              ['Avg latency', `${Math.round(d.averageLatencyMs)} ms`],
            ].map(([label, value]) => (
              <Surface key={label}>
                <div className="px-5 py-4">
                  <p className="text-xs text-ink/45">{label}</p>
                  <p className="mt-1 font-mono text-xl">{value}</p>
                </div>
              </Surface>
            ))}
          </div>
        ) : null}
        {d ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <Surface>
              <div className="p-5">
                <h2 className="font-semibold">Costs</h2>
                <p className="mt-2 text-sm text-ink/55">Monthly {usd(d.costs.monthlyCost)}</p>
                <p className="mt-1 font-mono text-xs text-ink/45">Tokens {d.costs.tokenUsage}</p>
                <p className="mt-3 text-sm">Redis {d.redisOk ? 'up' : 'down'}</p>
              </div>
            </Surface>
            <Surface>
              <div className="p-5">
                <h2 className="font-semibold">Connector health</h2>
                <ul className="mt-3 space-y-1 text-sm">
                  {Object.entries(d.connectorHealth.byStatus).map(([k, v]) => (
                    <li key={k} className="flex justify-between">
                      <span>{k}</span>
                      <span className="font-mono">{v}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink/45">Failed jobs {d.connectorHealth.failedJobs}</p>
              </div>
            </Surface>
          </div>
        ) : null}
        <Surface className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-semibold">Evaluation</h2>
              <p className="mt-1 text-sm text-ink/55 dark:text-white/50">
                Golden-dataset retrieval runs and stored metrics.
              </p>
            </div>
            <Link
              to="/admin/evaluation"
              className="text-sm font-medium text-accent hover:underline"
            >
              Open evaluation
            </Link>
          </div>
        </Surface>
      </div>
    </div>
  )
}
