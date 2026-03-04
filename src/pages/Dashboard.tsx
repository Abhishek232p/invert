import { useEffect, useMemo, useState } from 'react'
import {
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

type TimeRange = '7d' | '30d' | '90d'

type ActivityItem = {
  id: number
  time: string
  user: string
  action: string
  type: 'system' | 'user' | 'ai'
}

type Insight = {
  id: number
  message: string
  confidence: number
}

type TrendPoint = {
  label: string
  stock: number
}

type DashboardResponse = {
  kpis: {
    totalItems: number
    totalItemsChange: number
    lowStock: number
    lowStockChange: number
    pendingOrders: number
    inFulfillment: number
    turnover: number
    turnoverChange: number
  }
  stockTrend: {
    range7d: TrendPoint[]
    range30d: TrendPoint[]
    range90d: TrendPoint[]
  }
  aiInsights: Insight[]
  activity: ActivityItem[]
}

export function Dashboard() {
  const [range, setRange] = useState<TimeRange>('7d')
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    fetch('/api/dashboard')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Failed to load dashboard data')
        }
        return response.json() as Promise<DashboardResponse>
      })
      .then((json) => {
        if (!isMounted) return
        setData(json)
        setError(null)
      })
      .catch(() => {
        if (!isMounted) return
        setError('Unable to load dashboard data. Try again in a moment.')
      })

    return () => {
      isMounted = false
    }
  }, [])

  const chartData = useMemo(() => {
    if (!data) {
      return []
    }
    if (range === '7d') return data.stockTrend.range7d
    if (range === '30d') return data.stockTrend.range30d
    return data.stockTrend.range90d
  }, [data, range])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Inventory Overview</h1>
          <p className="page-subtitle">
            Real-time AI powered visibility across items, orders, and suppliers.
          </p>
        </div>
        <button className="primary-button">Generate AI Forecast</button>
      </header>

      <section className="grid-kpis" aria-label="Inventory KPIs">
        <article className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Total Items</span>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">
              {data ? data.kpis.totalItems.toLocaleString() : '—'}
            </span>
            <span className="kpi-trend trend-up">
              <ArrowTrendingUpIcon className="icon-16" />
              <span>
                {data ? `+${data.kpis.totalItemsChange.toFixed(1)}%` : 'Loading…'}
              </span>
            </span>
          </div>
          <p className="kpi-meta">Across 42 active warehouses</p>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Low Stock Alerts</span>
            <span className="kpi-badge badge-warning">AI Prioritized</span>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">
              {data ? data.kpis.lowStock.toLocaleString() : '—'}
            </span>
            <span className="kpi-trend trend-down">
              <ArrowTrendingDownIcon className="icon-16" />
              <span>
                {data ? `${data.kpis.lowStockChange} this week` : 'Loading…'}
              </span>
            </span>
          </div>
          <p className="kpi-meta">12 high-risk items in next 7 days</p>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Pending Orders</span>
            <span className="kpi-badge badge-neutral">Realtime</span>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">
              {data ? data.kpis.pendingOrders.toLocaleString() : '—'}
            </span>
            <span className="kpi-trend trend-up">
              <ArrowPathIcon className="icon-16" />
              <span>
                {data ? `${data.kpis.inFulfillment} in fulfillment` : 'Loading…'}
              </span>
            </span>
          </div>
          <p className="kpi-meta">Average lead time 4.2 days</p>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Inventory Turnover</span>
            <span className="kpi-badge badge-success">Optimized</span>
          </div>
          <div className="kpi-value-row">
            <span className="kpi-value">
              {data ? `${data.kpis.turnover.toFixed(1)}x` : '—'}
            </span>
            <span className="kpi-trend trend-up">
              <ArrowTrendingUpIcon className="icon-16" />
              <span>
                {data
                  ? `+${data.kpis.turnoverChange.toFixed(1)} vs last quarter`
                  : 'Loading…'}
              </span>
            </span>
          </div>
          <p className="kpi-meta">Target 8.0x by end of quarter</p>
        </article>
      </section>

      <section className="grid-main" aria-label="Main analytics">
        <article className="card stock-chart">
          <header className="card-header">
            <div>
              <h2 className="card-title">Stock Level Trends</h2>
              <p className="card-subtitle">Aggregated across all active SKUs</p>
            </div>
            <div className="chip-group" role="tablist" aria-label="Time range">
              <button
                className={`chip ${range === '7d' ? 'chip-active' : ''}`}
                onClick={() => setRange('7d')}
                role="tab"
                aria-selected={range === '7d'}
              >
                7d
              </button>
              <button
                className={`chip ${range === '30d' ? 'chip-active' : ''}`}
                onClick={() => setRange('30d')}
                role="tab"
                aria-selected={range === '30d'}
              >
                30d
              </button>
              <button
                className={`chip ${range === '90d' ? 'chip-active' : ''}`}
                onClick={() => setRange('90d')}
                role="tab"
                aria-selected={range === '90d'}
              >
                90d
              </button>
            </div>
          </header>
          <div className="card-body chart-body">
            {error && (
              <div className="loading-state" role="alert">
                {error}
              </div>
            )}
            {!error && chartData.length === 0 && (
              <div className="loading-state" role="status">
                Loading stock level trends…
              </div>
            )}
            {!error && chartData.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, borderColor: '#E5E7EB', fontSize: 12 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="stock"
                    stroke="#2563EB"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="card ai-widget">
          <header className="card-header">
            <div>
              <h2 className="card-title">AI Insights</h2>
              <p className="card-subtitle">Predictions ranked by impact and confidence</p>
            </div>
          </header>
          <div className="card-body ai-body">
            <ul className="ai-insights-list">
              {(data?.aiInsights ?? []).map((insight) => (
                <li key={insight.id} className="ai-insight-item">
                  <div className="ai-insight-main">
                    <ExclamationTriangleIcon className="icon-20 icon-warning" />
                    <p>{insight.message}</p>
                  </div>
                  <div
                    className="ai-confidence"
                    aria-label={`Confidence ${insight.confidence} percent`}
                  >
                    <div className="ai-confidence-bar">
                      <div
                        className="ai-confidence-fill"
                        style={{ width: `${insight.confidence}%` }}
                      />
                    </div>
                    <span className="ai-confidence-value">{insight.confidence}%</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>

      <section className="card activity-log" aria-label="Recent activity log">
        <header className="card-header">
          <div>
            <h2 className="card-title">Recent Activity</h2>
            <p className="card-subtitle">Live stream of user actions and system events</p>
          </div>
        </header>
        <div className="card-body activity-body">
          <ul className="activity-list">
            {(data?.activity ?? []).map((item) => (
              <li key={item.id} className={`activity-item activity-${item.type}`}>
                <div className="activity-time">{item.time}</div>
                <div className="activity-content">
                  <div className="activity-title">{item.action}</div>
                  <div className="activity-meta">
                    <span>{item.user}</span>
                    <span className="activity-pill">
                      {item.type === 'ai'
                        ? 'AI'
                        : item.type === 'system'
                        ? 'System'
                        : 'User'}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
