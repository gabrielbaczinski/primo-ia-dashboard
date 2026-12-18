import { useState } from 'react'
import dump from './data/dump.json'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts'

// ── Helpers ──────────────────────────────────────────────────────
const fmt = (n) => Number(n || 0).toLocaleString('pt-BR')

const SHORT_NAME = {
  'Grupo PGO': 'Grupo PGO',
  'Silveira Construções': 'Silveira Const.',
  'Monte Engenharia': 'Monte Eng.',
  'CE Nossa Engenharia': 'CE Nossa Eng.',
  'Parque Engenharia': 'Parque Eng.',
  'Prista Construtora': 'Prista',
  'TEZA Engenharia': 'TEZA Eng.',
  'GIGLIO Engenharia': 'GIGLIO',
  'LARS Locações': 'LARS',
  'Torrent Construções': 'Torrent',
  'Roxia Engenharia': 'Roxia Eng.',
  'IL Azevedo Eng.': 'IL Azevedo',
  'Soluções Engenharia': 'Soluções',
  'Allianz Construção': 'Allianz',
  'AC CON Construções': 'AC CON',
  'Delta T Manutenção': 'Delta T',
  'Grupo GS': 'Grupo GS',
  'RODCON': 'RODCON',
}

function formatDayLabel(isoDate) {
  if (!isoDate) return ''
  const d = new Date(isoDate + 'T12:00:00')
  const days = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
  const months = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
  return `${d.getDate()} de ${months[d.getMonth()]} — ${days[d.getDay()]}`
}

function formatDayShort(isoDate) {
  if (!isoDate) return ''
  const [, , dd] = isoDate.split('-')
  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  const d = new Date(isoDate + 'T12:00:00')
  return `${dd}/${months[d.getMonth()]}`
}

const genTime = dump.generatedAt
  ? new Date(dump.generatedAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  : ''

// ── Custom Tooltip ───────────────────────────────────────────────
function DailyTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const day = dump.dailyData.find(d => d.date === payload[0]?.payload?.date)
  if (!day) return null
  return (
    <div className="custom-tooltip">
      <div className="tooltip-day">{formatDayLabel(day.date)}</div>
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
  const { kpis, promptStats } = dump
  const answered = promptStats ? Math.round((promptStats.atendidos / Math.max(promptStats.total, 1)) * 100) : 0
  return (
    <div className="kpi-grid">
      <div className="kpi-card">
        <div className="kpi-label">Total de tokens</div>
        <div className="kpi-value accent">{fmt(kpis.totalTokens)}</div>
        <div className="kpi-sub">último mês</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-label">Empresas ativas</div>
        <div className="kpi-value">{kpis.companies}</div>
        <div className="kpi-sub">clientes externos</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-label">Taxa atendimento</div>
        <div className="kpi-value">{answered}%</div>
        <div className="kpi-sub">{promptStats?.atendidos} atendidos · {promptStats?.limitacoes} limitações</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-label">Dias com uso</div>
        <div className="kpi-value">{kpis.daysWithUsage}</div>
        <div className="kpi-sub">dias com atividade</div>
      </div>
    </div>
  )
}

// ── Daily Usage Chart ────────────────────────────────────────────
function DailyChart() {
  const chartData = dump.dailyData.map(d => ({ date: d.date, tokens: d.total }))
  const maxTokens = Math.max(...chartData.map(d => d.tokens))
  return (
    <div className="card">
      <div className="card-title">
        Uso por Dia
        <span className="card-hint">passe o mouse para ver por empresa</span>
      </div>
      <ResponsiveContainer width="100%" height={224}>
        <BarChart data={chartData} barSize={40} barGap={4}>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatDayShort} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} dy={6} />
          <YAxis tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
          <Tooltip content={<DailyTooltip />} cursor={{ fill: 'rgba(255,255,255,0.025)' }} />
          <Bar dataKey="tokens">
            {chartData.map((entry) => (
              <Cell key={entry.date} fill={entry.tokens === maxTokens ? '#3b82f6' : '#2d3748'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ── Response Rate Chart ──────────────────────────────────────────
function ResponseRateChart() {
  const answered = dump.promptStats ? Math.round((dump.promptStats.atendidos / Math.max(dump.promptStats.total, 1)) * 100) : 0
  const pie = [
    { name: 'Atendido', value: dump.promptStats?.atendidos || 0, color: '#22c55e' },
    { name: 'Limitação', value: dump.promptStats?.limitacoes || 0, color: '#ef4444' },
  ]
  return (
    <div className="card card-flex">
      <div className="card-title">Taxa de Atendimento</div>
      <div className="rate-chart-inner">
        <ResponsiveContainer width={128} height={128}>
          <PieChart>
            <Pie data={pie} cx="50%" cy="50%" innerRadius={38} outerRadius={60} dataKey="value" startAngle={90} endAngle={-270}>
              {pie.map((entry) => <Cell key={entry.name} fill={entry.color} opacity={0.9} />)}
            </Pie>
            <text x="50%" y="46%" textAnchor="middle" fill="#f2f2f2" fontSize={20} fontWeight={700}>{answered}%</text>
            <text x="50%" y="64%" textAnchor="middle" fill="#6b6b6b" fontSize={11}>atendido</text>
          </PieChart>
        </ResponsiveContainer>
        <div className="response-legend">
          {pie.map(r => (
            <div className="legend-item" key={r.name}>
              <div className="legend-dot" style={{ background: r.color }} />
              <span className="legend-text">{r.name}</span>
              <span className="legend-count">{r.value}</span>
              <span className="legend-pct">{Math.round((r.value / Math.max(dump.promptStats?.total, 1)) * 100)}%</span>
            </div>
          ))}
          <div className="legend-footer">{dump.promptStats?.total} perguntas · últimos 7 dias</div>
        </div>
      </div>
    </div>
  )
}

// ── Token Ranking ────────────────────────────────────────────────
function TokenRanking() {
  const companies = dump.companies
  const maxTokens = companies[0]?.tokens || 1
  return (
    <div className="card">
      <div className="card-title">Tokens por Empresa — último mês</div>
      <div>
        {companies.map((c, i) => (
          <div className="ranking-row" key={c.name}>
            <div className="ranking-num">{i + 1}</div>
            <div className={`ranking-name${i === 0 ? ' top' : ''}`} title={c.name}>
              {SHORT_NAME[c.name] || c.name}
            </div>
            <div className="bar-track">
              <div className={`bar-fill${i === 0 ? ' top' : ''}`} style={{ width: `${(c.tokens / maxTokens) * 100}%` }} />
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
  const latestDate = dump.dailyData[dump.dailyData.length - 1]?.date
  const [open, setOpen] = useState({ [latestDate]: true })
  const toggle = (date) => setOpen(prev => ({ ...prev, [date]: !prev[date] }))

  function promptsForDay(isoDate) {
    const [, mm, dd] = isoDate.split('-')
    const prefix = `${dd}/${mm}`
    return dump.prompts.filter(p => p.data.startsWith(prefix))
  }

  return (
    <div className="day-breakdown">
      {[...dump.dailyData].reverse().map(day => {
        const isOpen = !!open[day.date]
        const isLatest = day.date === latestDate
        const maxComp = day.companies[0]?.tokens || 1
        const dayPrompts = isOpen ? promptsForDay(day.date) : []
        return (
          <div className={`day-card${isLatest ? ' today' : ''}`} key={day.date}>
            <div className="day-card-header" onClick={() => toggle(day.date)}>
              <div className="day-info">
                <span className="day-name">{formatDayLabel(day.date)}</span>
                {isLatest && <span className="day-today-badge">hoje</span>}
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
                <span className={`chevron${isOpen ? ' open' : ''}`}>▾</span>
              </div>
            </div>
            {isOpen && (
              <div className="day-companies">
                {day.companies.map((c, i) => (
                  <div className="company-bar-row" key={c.name}>
                    <div className={`company-bar-name${i === 0 ? ' lead' : ''}`}>{c.name}</div>
                    <div className="bar-track" style={{ height: 5 }}>
                      <div className={`bar-fill${i === 0 ? ' top' : ''}`} style={{ width: `${(c.tokens / maxComp) * 100}%` }} />
                    </div>
                    <div className="company-bar-tokens">{fmt(c.tokens)}</div>
                    <div className="company-bar-pct">{((c.tokens / day.total) * 100).toFixed(1)}%</div>
                  </div>
                ))}
                {dayPrompts.length > 0 && (
                  <div className="day-prompts">
                    <div className="day-prompts-title">
                      {dayPrompts.length} prompt{dayPrompts.length !== 1 ? 's' : ''} do dia
                      <span className="day-prompts-stats">
                        {dayPrompts.filter(p => p.atendido).length} atendidos
                        {dayPrompts.filter(p => !p.atendido).length > 0 && ` · ${dayPrompts.filter(p => !p.atendido).length} limitações`}
                      </span>
                    </div>
                    {dayPrompts.map(p => (
                      <div className={`day-prompt-item${p.atendido ? '' : ' limitacao'}`} key={p.id}>
                        <div className="day-prompt-meta">
                          <span className="day-prompt-company">{p.empresa}</span>
                          <span className={`day-prompt-status ${p.atendido ? 'atendido' : 'limitacao'}`}>
                            {p.atendido ? '✓' : '✗'}
                          </span>
                          <span className="day-prompt-time">{p.data.slice(6)}</span>
                        </div>
                        <div className="day-prompt-text">"{p.pergunta}"</div>
                        {!p.atendido && p.sugestao && (
                          <div className="day-prompt-sugestao">{p.sugestao}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Search highlight ─────────────────────────────────────────────
function highlight(text, term) {
  if (!term) return text
  const idx = text.toLowerCase().indexOf(term.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-highlight">{text.slice(idx, idx + term.length)}</mark>
      {text.slice(idx + term.length)}
    </>
  )
}

// ── Insights Section ─────────────────────────────────────────────
function InsightsSection() {
  const insights = dump.insights || []
  if (insights.length === 0) return (
    <div className="insights-empty">Nenhum insight gerado ainda. O cron irá analisar as limitações na próxima execução.</div>
  )
  const sorted = [...insights].sort((a, b) => b.prioridade - a.prioridade)
  return (
    <div className="insights-list">
      {sorted.map((ins, i) => (
        <div className="insight-item" key={i}>
          <div className="insight-header">
            <div className="insight-rank">#{i + 1}</div>
            <div className="insight-title">{ins.titulo}</div>
            <span className={`insight-badge ${ins.impacto}`}>{ins.impacto}</span>
            <span className="insight-freq">{ins.frequencia} caso{ins.frequencia !== 1 ? 's' : ''}</span>
          </div>
          <div className="insight-desc">{ins.descricao}</div>
          <div className="insight-bar-wrap">
            <div className="insight-bar" style={{ width: `${ins.prioridade}%` }} />
            <span className="insight-score">prioridade {ins.prioridade}/100</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Prompts Section ──────────────────────────────────────────────
function PromptsSection() {
  const [filter, setFilter] = useState('todos')
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('todas')
  const [companyFilter, setCompanyFilter] = useState('todas')
  const { prompts, promptStats } = dump

  const uniqueDates = [...new Set(prompts.map(p => p.data.slice(0, 5)))].sort((a, b) => {
    const [da, ma] = a.split('/').map(Number)
    const [db, mb] = b.split('/').map(Number)
    return mb !== ma ? mb - ma : db - da
  })
  const uniqueCompanies = [...new Set(prompts.map(p => p.empresa))].sort()
  const sugestoesCount = prompts.filter(p => p.sugestao).length

  const q = search.trim().toLowerCase()
  const filtered = prompts
    .filter(p => {
      if (filter === 'atendidos') return p.atendido
      if (filter === 'limitacoes') return !p.atendido
      if (filter === 'sugestoes') return !!p.sugestao
      return true
    })
    .filter(p => dateFilter === 'todas' || p.data.startsWith(dateFilter))
    .filter(p => companyFilter === 'todas' || p.empresa === companyFilter)
    .filter(p => !q || p.pergunta.toLowerCase().includes(q) || p.empresa.toLowerCase().includes(q) || p.resposta.toLowerCase().includes(q))

  const hasFilters = filter !== 'todos' || dateFilter !== 'todas' || companyFilter !== 'todas' || search

  function clearAll() {
    setFilter('todos'); setSearch(''); setDateFilter('todas'); setCompanyFilter('todas')
  }

  return (
    <div>
      <div className="prompts-search-row">
        <div className="search-wrap">
          <span className="search-icon">⌕</span>
          <input
            className="search-input"
            type="text"
            placeholder="Buscar por empresa, pergunta ou resposta…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button className="search-clear" onClick={() => setSearch('')}>×</button>}
        </div>
        <span className="last-update">Atualizado em {genTime}</span>
      </div>

      <div className="prompts-toolbar">
        <div className="prompts-filters">
          <button className={`filter-btn${filter === 'todos' ? ' active' : ''}`} onClick={() => setFilter('todos')}>
            Todos <span className="filter-count">{promptStats.total}</span>
          </button>
          <button className={`filter-btn success${filter === 'atendidos' ? ' active' : ''}`} onClick={() => setFilter('atendidos')}>
            ✓ Atendidos <span className="filter-count">{promptStats.atendidos}</span>
          </button>
          <button className={`filter-btn danger${filter === 'limitacoes' ? ' active' : ''}`} onClick={() => setFilter('limitacoes')}>
            ✗ Limitações <span className="filter-count">{promptStats.limitacoes}</span>
          </button>
          <button className={`filter-btn warning${filter === 'sugestoes' ? ' active' : ''}`} onClick={() => setFilter('sugestoes')}>
            ✦ Sugestões <span className="filter-count">{sugestoesCount}</span>
          </button>
        </div>
        <div className="filter-selects">
          <select className="filter-select" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
            <option value="todas">Todas as datas</option>
            {uniqueDates.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="filter-select" value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}>
            <option value="todas">Todas as empresas</option>
            {uniqueCompanies.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {hasFilters && <button className="clear-filters-btn" onClick={clearAll}>Limpar</button>}
        </div>
      </div>

      <div className="filter-results-bar">
        <span className="filter-results-count">
          {filtered.length === prompts.length
            ? `${prompts.length} prompts`
            : `${filtered.length} de ${prompts.length} prompts`}
        </span>
      </div>

      <div className="prompts-list">
        {filtered.length === 0 && (
          <div className="prompts-empty">Nenhum prompt encontrado.</div>
        )}
        {filtered.map(p => (
          <div key={p.id} className={`prompt-card${p.atendido ? '' : ' limitacao'}`}>
            <div className="prompt-card-header">
              <span className="prompt-company">{highlight(p.empresa, search)}</span>
              <span className={`prompt-status ${p.atendido ? 'atendido' : 'limitacao'}`}>
                {p.atendido ? '✓ Atendido' : '✗ Limitação'}
              </span>
              <span className="prompt-date">{p.data}</span>
            </div>
            <div className="prompt-text">"{highlight(p.pergunta, search)}"</div>
            {p.resposta && (
              <div className="prompt-response">
                {highlight(p.resposta.length > 240 ? p.resposta.slice(0, 240) + '…' : p.resposta, search)}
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
      <header className="header">
        <div className="header-left">
          <div className="header-eyebrow">Obra Prima · Primo IA</div>
          <h1>Dashboard de Uso</h1>
          <div className="header-sub">Atualizado em {genTime} · últimos 30 dias</div>
        </div>
        <div className="header-right">
          <div className="header-badge">Dezembro 2026</div>
        </div>
      </header>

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
        <div className="section-title">Insights de Melhoria — gerado por IA</div>
        <InsightsSection />
      </div>

      <div className="section">
        <div className="section-title">Prompts Reais — Últimos 7 dias</div>
        <PromptsSection />
      </div>
    </div>
  )
}
