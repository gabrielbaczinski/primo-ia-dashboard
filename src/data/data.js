export const kpis = {
  totalTokens: 1011187,
  companies: 17,
  daysWithUsage: 4,
  period: '10–17/12/2026',
  fullResponseRate: 38,
  partialRate: 19,
  noResponseRate: 44,
};

export const dailyData = [
  {
    date: '10/12', dateLabel: '10 de dezembro — terça', total: 520954,
    isLaunch: true, isPartial: false,
    companies: [
      { name: 'Grupo PGO', tokens: 244855 },
      { name: 'Silveira Construções', tokens: 172768 },
      { name: 'Parque Engenharia', tokens: 55736 },
      { name: 'GIGLIO Engenharia', tokens: 47595 },
    ]
  },
  {
    date: '15/12', dateLabel: '15 de dezembro — segunda', total: 88909,
    isLaunch: false, isPartial: false,
    companies: [
      { name: 'TEZA Engenharia', tokens: 53483 },
      { name: 'Allianz Construção', tokens: 16105 },
      { name: 'AC CON Construções', tokens: 14298 },
      { name: 'Grupo GS', tokens: 5023 },
    ]
  },
  {
    date: '16/12', dateLabel: '16 de dezembro — terça', total: 340900,
    isLaunch: false, isPartial: false,
    companies: [
      { name: 'Monte Engenharia', tokens: 102348 },
      { name: 'CE Nossa Engenharia', tokens: 91202 },
      { name: 'Prista Construtora', tokens: 53603 },
      { name: 'LARS Locações', tokens: 31939 },
      { name: 'Torrent Construções', tokens: 30123 },
      { name: 'IL Azevedo Engenharia', tokens: 21239 },
      { name: 'Delta T Manutenção', tokens: 10446 },
    ]
  },
  {
    date: '17/12', dateLabel: '17 de dezembro — quarta (parcial)', total: 60424,
    isLaunch: false, isPartial: true,
    companies: [
      { name: 'Roxia Engenharia', tokens: 21306, isNew: true },
      { name: 'Soluções Engenharia', tokens: 20738 },
      { name: 'CE Nossa Engenharia', tokens: 18380 },
    ]
  },
];

export const companies = [
  { name: 'Grupo PGO', shortName: 'Grupo PGO', tokens: 244855, pct: 24.2, origin: 'Lista de contatos', firstSession: '10/12/2026', response: 'responded' },
  { name: 'Silveira Construções', shortName: 'Silveira Const.', tokens: 172768, pct: 17.1, origin: 'Lista de contatos', firstSession: '10/12/2026', response: 'partial' },
  { name: 'Monte Engenharia', shortName: 'Monte Eng.', tokens: 102348, pct: 10.1, origin: 'Nova (orgânico)', firstSession: '16/12/2026', response: 'responded' },
  { name: 'CE Nossa Engenharia', shortName: 'CE Nossa Eng.', tokens: 109582, pct: 10.8, origin: 'Nova (orgânico)', firstSession: '16/12/2026', response: 'responded' },
  { name: 'Parque Engenharia', shortName: 'Parque Eng.', tokens: 55736, pct: 5.5, origin: 'Lista de contatos', firstSession: '10/12/2026', response: 'responded' },
  { name: 'Prista Construtora', shortName: 'Prista', tokens: 53603, pct: 5.3, origin: 'Nova (orgânico)', firstSession: '16/12/2026', response: 'responded' },
  { name: 'TEZA Engenharia', shortName: 'TEZA Eng.', tokens: 53483, pct: 5.3, origin: 'Lista de contatos', firstSession: '15/12/2026', response: 'partial' },
  { name: 'GIGLIO Engenharia', shortName: 'GIGLIO', tokens: 47595, pct: 4.7, origin: 'Lista de contatos', firstSession: '10/12/2026', response: 'none' },
  { name: 'LARS Locações', shortName: 'LARS', tokens: 31939, pct: 3.2, origin: 'Nova (orgânico)', firstSession: '16/12/2026', response: 'none' },
  { name: 'Torrent Construções', shortName: 'Torrent', tokens: 30123, pct: 3.0, origin: 'Nova (orgânico)', firstSession: '16/12/2026', response: 'partial' },
  { name: 'Roxia Engenharia', shortName: 'Roxia Eng.', tokens: 21306, pct: 2.1, origin: 'Nova (orgânico)', firstSession: '17/12/2026', response: 'unknown' },
  { name: 'IL Azevedo Engenharia', shortName: 'IL Azevedo', tokens: 21239, pct: 2.1, origin: 'Nova (orgânico)', firstSession: '16/12/2026', response: 'none' },
  { name: 'Soluções Engenharia', shortName: 'Soluções', tokens: 20738, pct: 2.1, origin: 'Nova (orgânico)', firstSession: '17/12/2026', response: 'responded' },
  { name: 'Allianz Construção', shortName: 'Allianz', tokens: 16105, pct: 1.6, origin: 'Nova (orgânico)', firstSession: '15/12/2026', response: 'none' },
  { name: 'AC CON Construções', shortName: 'AC CON', tokens: 14298, pct: 1.4, origin: 'Nova (orgânico)', firstSession: '15/12/2026', response: 'none' },
  { name: 'Delta T Manutenção', shortName: 'Delta T', tokens: 10446, pct: 1.0, origin: 'Nova (orgânico)', firstSession: '16/12/2026', response: 'none' },
  { name: 'Grupo GS', shortName: 'Grupo GS', tokens: 5023, pct: 0.5, origin: 'Nova (orgânico)', firstSession: '15/12/2026', response: 'none' },
];

export const responseData = [
  { name: 'Respondido', value: 6, pct: 38, color: '#22c55e' },
  { name: 'Parcial', value: 3, pct: 19, color: '#f59e0b' },
  { name: 'Sem resposta', value: 7, pct: 44, color: '#ef4444' },
];

export const fmt = (n) => n.toLocaleString('pt-BR');
