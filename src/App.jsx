import { useState, useEffect } from 'react'
import { kpis, dailyData, companies, responseData, fmt } from './data/data.js'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts'

// ── Custom Tooltip for Daily Chart ──────────────────────────────
function DailyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const day = dailyData.find(d => d.date === payload[0]?.payload?.date)
  if (!day) return null
  return (
    <div className="custom-tooltip">
      <div className="tooltip-day">{day.dateLabel}</div>
      <div className="tooltip-total">{fmt(day.total)} tokens · {day.companies.length} empresas</div>
      {day.companies.map(c => (
        <div className="tooltip-row" key={c.name}>
          <span className="tooltip-name">{c.name}</span>
          <span className="tooltip-val">{fmt(c.tokens)}</span>
        </div>
      ))}
    </div>
  )
}

// ── KPI Section ──────────────────────────────────────────────────
function KPISection() {
  return (
    <div className="kpi-grid">
      <div className="kpi-card">
        <div className="kpi-label">Total de tokens</div>
        <div className="kpi-value accent">{fmt(kpis.totalTokens)}</div>
        <div className="kpi-sub">Dezembro/2026</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-label">Empresas ativas</div>
        <div className="kpi-value">{kpis.companies}</div>
        <div className="kpi-sub">clientes externos</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-label">Taxa de resposta</div>
        <div className="kpi-value">{kpis.fullResponseRate}%</div>
        <div className="kpi-sub">plena · {kpis.partialRate}% parcial</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-label">Período</div>
        <div className="kpi-value" style={{ fontSize: 20 }}>{kpis.period}</div>
        <div className="kpi-sub">{kpis.daysWithUsage} dias com uso</div>
      </div>
    </div>
  )
}

// ── Daily Usage Chart ────────────────────────────────────────────
function DailyChart() {
  const chartData = dailyData.map(d => ({ date: d.date, tokens: d.total, isLaunch: d.isLaunch }))
  return (
    <div className="card">
      <div className="card-title">
        Uso por Dia
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>Passe o mouse para ver por empresa</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} barSize={48}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
          <Tooltip content={<DailyTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="tokens" radius={[4, 4, 0, 0]}>
            {chartData.map((entry) => (
              <Cell key={entry.date} fill={entry.isLaunch ? '#3b82f6' : '#374151'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ── Response Rate Chart ──────────────────────────────────────────
function ResponseRateChart() {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-title">Taxa de Resposta</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, flex: 1 }}>
        <ResponsiveContainer width={140} height={140}>
          <PieChart>
            <Pie
              data={responseData}
              cx="50%" cy="50%"
              innerRadius={42} outerRadius={64}
              dataKey="value" startAngle={90} endAngle={-270}
            >
              {responseData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} opacity={0.85} />
              ))}
            </Pie>
            <text x="50%" y="45%" textAnchor="middle" fill="#f5f5f5" fontSize={18} fontWeight={700}>{kpis.fullResponseRate}%</text>
            <text x="50%" y="62%" textAnchor="middle" fill="#6b7280" fontSize={10}>plena</text>
          </PieChart>
        </ResponsiveContainer>
        <div className="response-legend">
          {responseData.map(r => (
            <div className="legend-item" key={r.name}>
              <div className="legend-dot" style={{ background: r.color }} />
              <span className="legend-text">{r.name}</span>
              <span className="legend-count">{r.value}</span>
              <span className="legend-pct">{r.pct}%</span>
            </div>
          ))}
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>16 emp. avaliadas · 1 nova sem dados</div>
        </div>
      </div>
    </div>
  )
}

// ── Token Ranking ────────────────────────────────────────────────
function TokenRanking() {
  const maxTokens = companies[0].tokens
  return (
    <div className="card">
      <div className="card-title">Tokens por Empresa — Dez/2026</div>
      <div>
        {companies.map((c, i) => (
          <div className="ranking-row" key={c.name}>
            <div className={`ranking-name${i === 0 ? ' top' : ''}`} title={c.name}>{c.shortName}</div>
            <div className="bar-track">
              <div
                className={`bar-fill${i === 0 ? ' top' : ''}`}
                style={{ width: `${(c.tokens / maxTokens) * 100}%` }}
              />
            </div>
            <div className="ranking-tokens">{fmt(c.tokens)}</div>
            <div className="ranking-pct">{c.pct}%</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Day Breakdown ────────────────────────────────────────────────
function DayBreakdown() {
  const [open, setOpen] = useState({ '10/12': true })
  const toggle = (date) => setOpen(prev => ({ ...prev, [date]: !prev[date] }))

  return (
    <div>
      {dailyData.map(day => {
        const isOpen = !!open[day.date]
        const maxComp = day.companies[0]?.tokens || 1
        return (
          <div className="day-card" key={day.date}>
            <div className="day-card-header" onClick={() => toggle(day.date)}>
              <div className="day-info">
                <span className="day-name">{day.dateLabel}</span>
                {day.isLaunch && <span className="day-pill">lançamento</span>}
                {day.isPartial && <span className="day-pill partial">parcial</span>}
              </div>
              <div className="day-stats">
                <div className="day-stat">
                  <div className="day-stat-val">{fmt(day.total)}</div>
                  <div className="day-stat-label">tokens</div>
                </div>
                <div className="day-stat">
                  <div className="day-stat-val">{day.companies.length}</div>
                  <div className="day-stat-label">empresas</div>
                </div>
                <span className={`chevron${isOpen ? ' open' : ''}`}>▼</span>
              </div>
            </div>
            {isOpen && (
              <div className="day-companies">
                {day.companies.map((c, i) => (
                  <div className="company-bar-row" key={c.name}>
                    <div className={`company-bar-name${i === 0 ? ' lead' : ''}`}>
                      {c.name}
                      {c.isNew && <span className="new-badge">nova</span>}
                    </div>
                    <div className="bar-track" style={{ height: 6 }}>
                      <div
                        className={`bar-fill${i === 0 ? ' top' : ''}`}
                        style={{ width: `${(c.tokens / maxComp) * 100}%` }}
                      />
                    </div>
                    <div className="company-bar-tokens">{fmt(c.tokens)}</div>
                    <div className="company-bar-pct">{((c.tokens / day.total) * 100).toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Company Table ────────────────────────────────────────────────
function CompanyTable() {
  const statusLabel = { responded: '✅ Respondido', partial: '⚠️ Parcial', none: '❌ Sem resposta', unknown: '— Nova' }
  return (
    <div className="card">
      <div className="card-title">Resumo por Empresa</div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Empresa</th>
              <th>Origem</th>
              <th>Tokens</th>
              <th>% Total</th>
              <th>Primeira sessão</th>
              <th>Resultado</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c, i) => (
              <tr key={c.name}>
                <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                <td className="name-cell">{c.name}</td>
                <td>{c.origin}</td>
                <td style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{fmt(c.tokens)}</td>
                <td>{c.pct}%</td>
                <td>{c.firstSession}</td>
                <td>
                  <span className={`status-badge ${c.response}`}>
                    {statusLabel[c.response]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Prompts Section ──────────────────────────────────────────────
function PromptsSection() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('todos')
  const [lastUpdate, setLastUpdate] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/prompts')
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setData(json)
      setLastUpdate(new Date())
    } catch (e) {
      setError('Erro ao carregar dados. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 15 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  if (loading) return (
    <div className="card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
      Carregando prompts reais...
    </div>
  )
  if (error) return (
    <div className="card" style={{ padding: 24, color: 'var(--danger)' }}>{error}</div>
  )
  if (!data) return null

  const filtered = filter === 'atendidos'
    ? data.prompts.filter(p => p.atendido)
    : filter === 'limitacoes'
    ? data.prompts.filter(p => !p.atendido)
    : data.prompts

  return (
    <div>
      <div className="prompts-toolbar">
        <div className="prompts-filters">
          <button className={`filter-btn${filter === 'todos' ? ' active' : ''}`} onClick={() => setFilter('todos')}>
            Todos <span className="filter-count">{data.stats.total}</span>
          </button>
          <button className={`filter-btn success${filter === 'atendidos' ? ' active' : ''}`} onClick={() => setFilter('atendidos')}>
            ✓ Atendidos <span className="filter-count">{data.stats.atendidos}</span>
          </button>
          <button className={`filter-btn danger${filter === 'limitacoes' ? ' active' : ''}`} onClick={() => setFilter('limitacoes')}>
            ✗ Limitações <span className="filter-count">{data.stats.limitacoes}</span>
          </button>
        </div>
        <div className="prompts-meta">
          {lastUpdate && (
            <span className="last-update">
              Atualizado {lastUpdate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              <span style={{ margin: '0 4px', color: 'var(--border-light)' }}>·</span>
              auto-refresh 15 min
            </span>
          )}
          <button className="refresh-btn" onClick={fetchData}>↻</button>
        </div>
      </div>

      <div className="prompts-list">
        {filtered.map(p => (
          <div key={p.id} className={`prompt-card${p.atendido ? '' : ' limitacao'}`}>
            <div className="prompt-card-header">
              <span className="prompt-company">{p.empresa}</span>
              <span className={`prompt-status ${p.atendido ? 'atendido' : 'limitacao'}`}>
                {p.atendido ? '✓ Atendido' : '✗ Limitação do sistema'}
              </span>
              <span className="prompt-date">{p.data}</span>
            </div>

            <div className="prompt-text">"{p.pergunta}"</div>

            {p.resposta && (
              <div className="prompt-response">
                {p.resposta.length > 180 ? p.resposta.substring(0, 180) + '…' : p.resposta}
              </div>
            )}

            {!p.atendido && p.sugestao && (
              <div className="prompt-sugestao">
                <span className="sugestao-label">Sugestão de melhoria</span>
                {p.sugestao}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── App ──────────────────────────────────────────────────────────
export default function App() {
  return (
    <div className="page">
      <div className="header">
        <div className="header-left">
          <div className="header-eyebrow">Obra Prima · Primo IA</div>
          <h1>Dashboard de Uso</h1>
          <div className="header-sub">Atualizado em 17/12/2026 · Dados: 10–17/12/2026</div>
        </div>
        <div className="header-badge">Dezembro 2026</div>
      </div>

      <KPISection />

      <div className="section">
        <div className="section-title">Visão Geral</div>
        <div className="two-col">
          <DailyChart />
          <ResponseRateChart />
        </div>
      </div>

      <div className="section">
        <div className="section-title">Ranking de Consumo</div>
        <TokenRanking />
      </div>

      <div className="section">
        <div className="section-title">Uso por Dia — Detalhamento</div>
        <DayBreakdown />
      </div>

      <div className="section">
        <div className="section-title">Resumo por Empresa</div>
        <CompanyTable />
      </div>

      <div className="section">
        <div className="section-title">Prompts Reais — Últimos 7 dias</div>
        <PromptsSection />
      </div>
    </div>
  )
}
