import type { FormEvent } from 'react'
import { useState } from 'react'
import {
  MagnifyingGlassIcon,
  DocumentArrowDownIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const defaultQuery = 'Show low stock items by warehouse for the last 30 days'

type ReportPoint = {
  label: string
  value: number
}

export function Reports() {
  const [query, setQuery] = useState(defaultQuery)
  const [error, setError] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [hasResult, setHasResult] = useState(true)
  const [data, setData] = useState<ReportPoint[]>([])
  const [summary, setSummary] = useState<string[]>([])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!query.trim()) {
      setError('Enter a question such as "Show low stock items by category".')
      return
    }
    setError(null)
    setIsRunning(true)

    fetch('/api/reports/nlq', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    })
      .then(async (response) => {
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null
          const message = payload?.error || 'Unable to generate report for this query.'
          throw new Error(message)
        }
        return response.json() as Promise<{
          chart: ReportPoint[]
          summary: string[]
        }>
      })
      .then((json) => {
        setData(json.chart)
        setSummary(json.summary)
        setHasResult(true)
      })
      .catch((cause: unknown) => {
        if (cause instanceof Error) {
          setError(cause.message)
        } else {
          setError('Unable to generate report for this query.')
        }
        setHasResult(false)
      })
      .finally(() => {
        setIsRunning(false)
      })
  }

  const download = (type: 'pdf' | 'csv') => {
    const blob = new Blob([`SmartStock IMS report (${type.toUpperCase()}) for query: ${query}`], {
      type: 'text/plain',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `smartstock-report.${type}`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">
            Ask questions in plain English and let AI build your visuals.
          </p>
        </div>
        <div className="page-actions">
          <button className="secondary-button" onClick={() => download('pdf')}>
            <DocumentArrowDownIcon className="icon-16" />
            Export PDF
          </button>
          <button className="secondary-button" onClick={() => download('csv')}>
            <DocumentArrowDownIcon className="icon-16" />
            Export CSV
          </button>
        </div>
      </header>

      <section className="card reports-card">
        <div className="card-body reports-body">
          <form className="nlq-form" onSubmit={onSubmit}>
            <label className="field-label" htmlFor="nlq-input">
              Natural language query
            </label>
            <div className="nlq-input-wrapper">
              <MagnifyingGlassIcon className="icon-20" />
              <input
                id="nlq-input"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder='Examples: "Compare stock levels by supplier"'
                aria-invalid={error ? 'true' : 'false'}
              />
              <button type="submit" className="primary-button" disabled={isRunning}>
                {isRunning ? 'Running…' : 'Run'}
              </button>
            </div>
            {error && (
              <p className="error-text" role="alert">
                {error}
              </p>
            )}
            <p className="nlq-helper">
              Try: "Forecast stock-outs for the next 14 days" or "Show top 10 SKUs by turnover".
            </p>
          </form>

          {hasResult && (
            <div className="reports-layout">
              <article className="card report-chart-card">
                <header className="card-header">
                  <h2 className="card-title">Generated chart</h2>
                  <p className="card-subtitle">
                    Visual representation of low stock items by warehouse.
                  </p>
                </header>
                <div className="card-body chart-body">
                  {data.length === 0 ? (
                    <div className="loading-state" role="status">
                      Run a query to generate a chart.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="label" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{ borderRadius: 8, borderColor: '#E5E7EB', fontSize: 12 }}
                        />
                        <Bar dataKey="value" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </article>

              <article className="card report-summary-card">
                <header className="card-header">
                  <div className="card-title-row">
                    <h2 className="card-title">Plain English summary</h2>
                    <SparklesIcon className="icon-16" />
                  </div>
                </header>
                <div className="card-body summary-body">
                  {summary.length === 0 ? (
                    <p className="ai-status">
                      Run a query to generate a plain English summary of the results.
                    </p>
                  ) : (
                    summary.map((paragraph, index) => <p key={index}>{paragraph}</p>)
                  )}
                </div>
              </article>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
