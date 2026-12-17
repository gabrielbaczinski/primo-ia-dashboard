import { useState } from 'react'
import dump from './data/dump.json'
import { responseData } from './data/data.js'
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

// ── Custom Tooltip for Daily Chart ──────────────────────────────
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
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>Passe o mouse para ver por empresa</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} barSize={48}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatDayShort} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
          <Tooltip content={<DailyTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="tokens" radius={[4, 4, 0, 0]}>
            {chartData.map((entry) => (
              <Cell key={entry.date} fill={entry.tokens === maxTokens ? '#3b82f6' : '#374151'} />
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
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="card-title">Taxa de Atendimento — Prompts</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, flex: 1 }}>
        <ResponsiveContainer width={140} height={140}>
          <PieChart>
            <Pie data={pie} cx="50%" cy="50%" innerRadius={42} outerRadius={64} dataKey="value" startAngle={90} endAngle={-270}>
              {pie.map((entry) => <Cell key={entry.name} fill={entry.color} opacity={0.85} />)}
            </Pie>
            <text x="50%" y="45%" textAnchor="middle" fill="#f5f5f5" fontSize={18} fontWeight={700}>{answered}%</text>
            <text x="50%" y="62%" textAnchor="middle" fill="#6b7280" fontSize={10}>atendido</text>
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
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
            {dump.promptStats?.total} perguntas · últimos 7 dias
          </div>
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
  const [open, setOpen] = useState({})
  const toggle = (date) => setOpen(prev => ({ ...prev, [date]: !prev[date] }))

  return (
    <div>
      {[...dump.dailyData].reverse().map(day => {
        const isOpen = !!open[day.date]
        const maxComp = day.companies[0]?.tokens || 1
        const shortDate = formatDayShort(day.date)
        return (
          <div className="day-card" key={day.date}>
            <div className="day-card-header" onClick={() => toggle(day.date)}>
              <div className="day-info">
                <span className="day-name">{formatDayLabel(day.date)}</span>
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
                    <div className={`company-bar-name${i === 0 ? ' lead' : ''}`}>{c.name}</div>
                    <div className="bar-track" style={{ height: 6 }}>
                      <div className={`bar-fill${i === 0 ? ' top' : ''}`} style={{ width: `${(c.tokens / maxComp) * 100}%` }} />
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

// ── Prompts Section ──────────────────────────────────────────────
function PromptsSection() {
  const [filter, setFilter] = useState('todos')
  const { prompts, promptStats } = dump

  const filtered = filter === 'atendidos'
    ? prompts.filter(p => p.atendido)
    : filter === 'limitacoes'
    ? prompts.filter(p => !p.atendido)
    : prompts

  return (
    <div>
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
        </div>
        <span className="last-update">Dump gerado em {genTime}</span>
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
          <div className="header-sub">Dump gerado em {genTime} · últimos 30 dias</div>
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
        <div className="section-title">Prompts Reais — Últimos 7 dias</div>
        <PromptsSection />
      </div>
    </div>
  )
}
