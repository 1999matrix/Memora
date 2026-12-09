import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'

import { TopBar } from '../components/shell'
import { Alert, Button, EmptyState, Field, Input, PageHeader, Skeleton, Surface } from '../components/ui'
import { adminApi, workspacesApi } from '../lib/api'
import { useAuth } from '../lib/auth'
import { errorMessage } from '../lib/client'
import { formatDateTime, usd } from '../lib/format'
import type { EvalMetrics, EvaluationRun } from '../types'

function metricsBlock(metrics: EvalMetrics | Record<string, unknown>) {
  const m = metrics as EvalMetrics
  if (typeof m.recallAtK !== 'number') return null
  return (
    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-ink/60 dark:text-white/55">
    <div className="flex justify-between gap-2">
      <dt>Recall@K</dt>
      <dd className="font-mono">{m.recallAtK.toFixed(3)}</dd>
    </div>
    <div className="flex justify-between gap-2">
      <dt>Precision@K</dt>
      <dd className="font-mono">{m.precisionAtK.toFixed(3)}</dd>
    </div>
    <div className="flex justify-between gap-2">
      <dt>MRR</dt>
      <dd className="font-mono">{m.mrr.toFixed(3)}</dd>
    </div>
    <div className="flex justify-between gap-2">
      <dt>Citation acc.</dt>
      <dd className="font-mono">{m.citationAccuracy.toFixed(3)}</dd>
    </div>
    <div className="flex justify-between gap-2">
      <dt>Relevance</dt>
      <dd className="font-mono">{m.answerRelevance.toFixed(3)}</dd>
    </div>
    <div className="flex justify-between gap-2">
      <dt>Faithfulness</dt>
      <dd className="font-mono">{m.faithfulness.toFixed(3)}</dd>
    </div>
    <div className="flex justify-between gap-2">
      <dt>Latency</dt>
      <dd className="font-mono">{Math.round(m.averageLatencyMs)} ms</dd>
    </div>
    <div className="flex justify-between gap-2">
      <dt>Est. cost</dt>
      <dd className="font-mono">{usd(m.tokenCost)}</dd>
    </div>
    </dl>
  )
}

function RunCard({ run }: { run: EvaluationRun }) {
  return (
    <Surface>
      <div className="px-5 py-4">
        <p className="font-medium">{run.name}</p>
        <p className="mt-1 text-xs text-ink/45 dark:text-white/40">
          {run.datasetVersion} · {formatDateTime(run.createdAt)}
        </p>
        <p className="mt-1 font-mono text-[11px] text-ink/40 dark:text-white/35">{run.id}</p>
        {metricsBlock(run.metrics)}
      </div>
    </Surface>
  )
}

export function EvaluationPage() {
  const { user } = useAuth()
  const [evalWorkspace, setEvalWorkspace] = useState('')
  const [topK, setTopK] = useState('5')
  const [error, setError] = useState('')
  const [evalNote, setEvalNote] = useState('')

  const runs = useQuery({
    queryKey: ['eval-runs'],
    queryFn: () => adminApi.evalRuns(),
    retry: false,
  })

  const workspaces = useQuery({
    queryKey: ['workspaces'],
    queryFn: () => workspacesApi.list(1, 100),
    enabled: user?.role === 'SUPER_ADMIN',
  })

  const runEval = useMutation({
    mutationFn: () => {
      const k = topK.trim() ? Number(topK) : undefined
      return adminApi.runEval(evalWorkspace, k)
    },
    onSuccess: (res) => {
      setEvalNote(`Run ${res.runId} completed against the golden dataset.`)
      void runs.refetch()
    },
    onError: (err) => setError(errorMessage(err)),
  })

  if (user && user.role !== 'SUPER_ADMIN') return <Navigate to="/orgs" replace />

  const listError = runs.isError ? errorMessage(runs.error) : ''

  return (
    <div className="min-h-[100dvh] bg-paper dark:bg-[#0e1116]">
      <TopBar title="Evaluation" />
      <div className="mx-auto max-w-3xl px-6 py-10">
        <PageHeader
          title="Retrieval evaluation"
          description="Runs the backend golden dataset against a workspace via POST /evaluation/runs. Requires SUPER_ADMIN."
          actions={
            <Link
              to="/admin"
              className="text-sm text-accent hover:underline"
            >
              Platform overview
            </Link>
          }
        />
        {error ? (
          <div className="mb-4">
            <Alert>{error}</Alert>
          </div>
        ) : null}
        {listError ? (
          <div className="mb-4">
            <Alert>{listError}</Alert>
          </div>
        ) : null}
        {evalNote ? <p className="mb-4 text-sm text-accent">{evalNote}</p> : null}
        <Surface>
          <form
            className="flex flex-col gap-4 p-5 sm:flex-row sm:flex-wrap sm:items-end"
            onSubmit={(e) => {
              e.preventDefault()
              setError('')
              setEvalNote('')
              runEval.mutate()
            }}
          >
            <Field label="Workspace ID" hint="Workspace to search during each golden question.">
              <Input
                list="eval-ws"
                value={evalWorkspace}
                onChange={(e) => setEvalWorkspace(e.target.value)}
                required
                aria-required
              />
              <datalist id="eval-ws">
                {workspaces.data?.items.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </datalist>
            </Field>
            <Field label="Top K" hint="Retrieval depth (default 5).">
              <Input
                type="number"
                min={1}
                max={20}
                value={topK}
                onChange={(e) => setTopK(e.target.value)}
                aria-label="Top K"
              />
            </Field>
            <Button type="submit" disabled={runEval.isPending || !evalWorkspace.trim()}>
              {runEval.isPending ? 'Running…' : 'Start run'}
            </Button>
          </form>
        </Surface>
        <h2 className="mt-10 mb-4 text-lg font-semibold">Past runs</h2>
        {runs.isLoading ? <Skeleton className="h-28" /> : null}
        {!runs.isLoading && !runs.data?.length && !listError ? (
          <EmptyState title="No runs yet" body="Start a run to record metrics on the golden dataset." />
        ) : null}
        <div className="space-y-2">
          {runs.data?.map((run) => (
            <RunCard key={run.id} run={run} />
          ))}
        </div>
      </div>
    </div>
  )
}