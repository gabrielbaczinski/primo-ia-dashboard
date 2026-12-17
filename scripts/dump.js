#!/usr/bin/env node
// Fetches all data from Metabase and writes src/data/dump.json
// Run: node scripts/dump.js

import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));

const METABASE_URL = 'https://metabase.obraprimaweb.com.br/api/dataset';
const METABASE_KEY = 'mb_HACRhcAIvdR2pisDqijAuXbhfVOLI4O9QtEQe46LNfw=';
const EXCLUDE = "e.nome NOT LIKE '%01Tec%' AND e.nome NOT LIKE '%Colaboradores%' AND e.nome NOT LIKE '%TESTE%' AND e.nome NOT LIKE '%Obra Prima%'";

async function query(sql) {
  const res = await fetch(METABASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': METABASE_KEY },
    body: JSON.stringify({ database: 4, type: 'native', native: { query: sql } }),
  });
  const data = await res.json();
  if (data.status === 'failed') throw new Error(data.error || 'Metabase query failed');
  return data.data?.rows || [];
}

// ── Classification helpers ──────────────────────────────────────
const LIMITATION_PATTERNS = [
  'só consigo ajudar com assuntos do obra prima',
  'não tenho acesso',
  'não é possível ver o consumo',
  'não é possível listar',
  'não está disponível no primo ia',
  'não há um relatório que consolide',
  'o primo ia não mostra',
  'o primo ia não tem acesso',
  'o sistema não mostra direto',
  'não encontrei nenhuma instrução na central de ajuda',
  'não é possível gerar um relatório',
  'não é possível listar diretamente',
  'não há uma configuração central',
  'só dá para consultar',
  'não foi possível obter o panorama',
  'apenas o valor global',
  'o detalhamento dos itens',
];

function isLimitacao(resposta) {
  if (!resposta) return true;
  const r = resposta.toLowerCase();
  return LIMITATION_PATTERNS.some(p => r.includes(p));
}

function generateSugestao(pergunta, resposta) {
  const p = (pergunta || '').toLowerCase();
  const r = (resposta || '').toLowerCase();

  if (r.includes('só consigo ajudar com assuntos do obra prima')) {
    if (p.includes('lançamento') || p.includes('virar documento') || p.includes('criar') || p.includes('crie'))
      return 'Implementar ações de escrita: o assistente poderia executar lançamentos e criar registros diretamente no sistema após confirmação do usuário';
    if (p.includes('pdf') || p.includes('print') || p.includes('anexo') || p.includes('imagem'))
      return 'Adicionar capacidade de leitura e extração de dados de PDFs, imagens e prints enviados pelo usuário';
    return 'Expandir o escopo do assistente para incluir operações de execução direta (criação, edição, lançamentos)';
  }
  if (p.includes('excel') || p.includes('planilha') || p.includes('csv'))
    return 'Implementar exportação direta para Excel/CSV a partir das consultas realizadas no assistente';
  if ((p.includes('todas') && p.includes('obra')) || (p.includes('geral') && p.includes('obra')))
    return 'Adicionar suporte a consultas consolidadas multi-obra para visão gerencial completa';
  if (p.includes('funcionário') || p.includes('funcionarios') || p.includes('colaborador'))
    return 'Criar relatórios consolidados por funcionário com histórico de apropriações em todas as obras';
  if (p.includes('ferramenta') || p.includes('locaç') || p.includes('equipamento') || p.includes('escora'))
    return 'Integrar módulo de controle de ferramentas, locações e equipamentos com datas de início/fim por obra';
  if (p.includes('faturamento') || p.includes('espelho'))
    return 'Adicionar relatório de espelho de faturamento mensal ao Primo IA';
  if (p.includes('pedido') && (p.includes('recebimento') || p.includes('filial') || p.includes('pendente')))
    return 'Implementar listagem consolidada de pedidos pendentes de recebimento por filial';
  if (r.includes('central de ajuda') && (r.includes('não encontrei') || r.includes('não há')))
    return `Enriquecer a base de conhecimento com documentação sobre: "${pergunta.substring(0, 70)}"`;
  if (r.includes('só dá para consultar') || r.includes('obra por obra'))
    return 'Implementar consultas consolidadas para reduzir a necessidade de navegar obra por obra';
  if (r.includes('não há uma configuração') || r.includes('não existe configuração'))
    return `Adicionar configuração ao sistema: "${pergunta.substring(0, 60)}"`;
  if (r.includes('o detalhamento dos itens') || r.includes('apenas o valor global'))
    return 'Expor dados mais granulares: composições e itens detalhados por fase de orçamento';
  if (r.includes('o primo ia não tem acesso') || r.includes('o primo ia não mostra') || r.includes('o sistema não mostra direto'))
    return `Ampliar a integração para que o assistente acesse: ${pergunta.substring(0, 70).toLowerCase()}`;
  return 'Aprimorar a resposta para incluir dados diretos, sem reformulação necessária pelo usuário';
}

const EMPRESA_MAP = {
  'grupo pgo - propósito gestão de obras': 'Grupo PGO',
  'grupo pgo': 'Grupo PGO',
  'silveira construções e empreendimentos ltda': 'Silveira Construções',
  'monte engenharia ltda': 'Monte Engenharia',
  'ce - nossa engenharia e servicos ltda': 'CE Nossa Engenharia',
  'parque engenharia e construcao ltda': 'Parque Engenharia',
  'prista construtora ltda': 'Prista Construtora',
  'teza engenharia e construções ltda': 'TEZA Engenharia',
  'giglio engenharia ltda': 'GIGLIO Engenharia',
  'lars locacoes e engenharia ltda': 'LARS Locações',
  'torrent construções ltda': 'Torrent Construções',
  'roxia engenharia': 'Roxia Engenharia',
  'i l azevedo engenharia - rio grande do norte': 'IL Azevedo Eng.',
  'soluções eng. e cons. em proj. e convênios ltda': 'Soluções Engenharia',
  'allianz construção de obras ltda': 'Allianz Construção',
  'ac con construções ltda': 'AC CON Construções',
  'delta t manutencao ltda': 'Delta T Manutenção',
  'grupo gs': 'Grupo GS',
  'rodcon servicos unipessoal ltda': 'RODCON',
};

function formatEmpresa(nome) {
  const key = (nome || '').toLowerCase().trim();
  return EMPRESA_MAP[key] || nome.replace(/\s+(LTDA\.?|S\.A\.|UNIPESSOAL|EIRELI)\s*$/gi, '').trim();
}

function formatDate(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hour}:${min}`;
}

function fmt(n) {
  return Number(n || 0).toLocaleString('pt-BR');
}

// ── Queries ─────────────────────────────────────────────────────
async function fetchKPIs() {
  console.log('  → KPIs...');
  const rows = await query(`
    SELECT
      SUM(m.tokens_input + m.tokens_output) as total_tokens,
      COUNT(DISTINCT c.empresa) as total_empresas,
      COUNT(DISTINCT CAST(m.criado_em AS DATE)) as dias_com_uso,
      MIN(CAST(m.criado_em AS DATE)) as primeiro_dia,
      MAX(CAST(m.criado_em AS DATE)) as ultimo_dia
    FROM chat_mensagem m
    JOIN chat_conversa c ON c.chat_conversa = m.chat_conversa
    JOIN empresa e ON e.empresa = c.empresa
    WHERE m.papel = 'assistant'
      AND m.criado_em >= DATEADD(month, -1, GETDATE())
      AND ${EXCLUDE}
  `);
  const [total_tokens, total_empresas, dias_com_uso, primeiro_dia, ultimo_dia] = rows[0] || [];
  return { totalTokens: Number(total_tokens || 0), companies: Number(total_empresas || 0), daysWithUsage: Number(dias_com_uso || 0), primeiroDia: primeiro_dia, ultimoDia: ultimo_dia };
}

async function fetchCompanies() {
  console.log('  → Tokens por empresa...');
  const rows = await query(`
    SELECT e.nome, SUM(m.tokens_input + m.tokens_output) as tokens
    FROM chat_mensagem m
    JOIN chat_conversa c ON c.chat_conversa = m.chat_conversa
    JOIN empresa e ON e.empresa = c.empresa
    WHERE m.papel = 'assistant'
      AND m.criado_em >= DATEADD(month, -1, GETDATE())
      AND ${EXCLUDE}
    GROUP BY e.nome
    ORDER BY tokens DESC
  `);
  const total = rows.reduce((s, [, t]) => s + Number(t || 0), 0);
  return rows.map(([nome, tokens]) => ({
    name: formatEmpresa(nome),
    rawName: nome,
    tokens: Number(tokens || 0),
    pct: total > 0 ? ((Number(tokens || 0) / total) * 100).toFixed(1) : '0.0',
  }));
}

async function fetchDailyData() {
  console.log('  → Uso por dia e empresa...');
  const rows = await query(`
    SELECT
      CAST(m.criado_em AS DATE) as dia,
      e.nome as empresa,
      SUM(m.tokens_input + m.tokens_output) as tokens
    FROM chat_mensagem m
    JOIN chat_conversa c ON c.chat_conversa = m.chat_conversa
    JOIN empresa e ON e.empresa = c.empresa
    WHERE m.papel = 'assistant'
      AND m.criado_em >= DATEADD(month, -1, GETDATE())
      AND ${EXCLUDE}
    GROUP BY CAST(m.criado_em AS DATE), e.nome
    ORDER BY dia DESC, tokens DESC
  `);

  const byDay = {};
  for (const [dia, empresa, tokens] of rows) {
    const key = dia.substring(0, 10);
    if (!byDay[key]) byDay[key] = { date: key, companies: [], total: 0 };
    byDay[key].companies.push({ name: formatEmpresa(empresa), tokens: Number(tokens || 0) });
    byDay[key].total += Number(tokens || 0);
  }
  return Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date));
}

async function fetchPrompts() {
  console.log('  → Prompts (últimos 7 dias)...');
  const rows = await query(`
    SELECT
      u.chat_mensagem as id,
      e.nome as empresa,
      LEFT(u.conteudo, 300) as pergunta,
      LEFT(a.conteudo, 500) as resposta,
      u.criado_em
    FROM chat_mensagem u
    JOIN chat_conversa c ON c.chat_conversa = u.chat_conversa
    JOIN empresa e ON e.empresa = c.empresa
    LEFT JOIN chat_mensagem a
      ON a.chat_conversa = u.chat_conversa
      AND a.papel = 'assistant'
      AND a.chat_mensagem = (
        SELECT MIN(x.chat_mensagem) FROM chat_mensagem x
        WHERE x.chat_conversa = u.chat_conversa
          AND x.papel = 'assistant'
          AND x.chat_mensagem > u.chat_mensagem
      )
    WHERE u.papel = 'user'
      AND u.criado_em >= DATEADD(day, -7, GETDATE())
      AND ${EXCLUDE}
    ORDER BY u.criado_em DESC
  `);

  return rows.map(([id, empresa, pergunta, resposta, criado_em]) => {
    const limitacao = isLimitacao(resposta);
    return {
      id: Number(id),
      empresa: formatEmpresa(empresa),
      pergunta: pergunta || '',
      resposta: resposta || '',
      data: formatDate(criado_em),
      atendido: !limitacao,
      sugestao: limitacao ? generateSugestao(pergunta, resposta) : null,
    };
  });
}

// ── AI Insights ──────────────────────────────────────────────────
async function fetchInsights(limitacaoPrompts, previousInsights = []) {
  const CLAUDE_KEY = process.env.ANTHROPIC_API_KEY;
  if (!CLAUDE_KEY) {
    console.log('  → ANTHROPIC_API_KEY não definida — mantendo insights anteriores.');
    return previousInsights;
  }

  console.log(`  → Analisando ${limitacaoPrompts.length} limitações com Claude...`);

  const cases = limitacaoPrompts.slice(0, 60).map((p, i) =>
    `[${i + 1}] ${p.empresa}: "${p.pergunta.slice(0, 150)}"`
  ).join('\n');

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: `Você é um analista de produto da Obra Prima. Analise esses casos onde o Primo IA (assistente de gestão de obras da construção civil) não atendeu completamente ao usuário.

Identifique os 5 principais padrões de limitação, agrupando por tema funcional. Para cada padrão:
- titulo: nome curto e direto (máx 55 chars)
- descricao: o que o usuário quer que o sistema ainda não faz (máx 130 chars)
- impacto: "alto" (bloqueia o trabalho), "médio" (gera retrabalho) ou "baixo" (melhoria menor)
- frequencia: quantos dos casos abaixo se encaixam nesse padrão (número inteiro)
- prioridade: score 1-100, priorizando frequência × impacto (100 = máxima prioridade)

Retorne APENAS o JSON válido, sem texto adicional:
[{"titulo":"...","descricao":"...","impacto":"alto","frequencia":5,"prioridade":85}]

Casos de limitação analisados (${limitacaoPrompts.length} no total):
${cases}`,
        }],
      }),
    });

    const data = await res.json();
    const text = data.content?.[0]?.text || '';
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) throw new Error('JSON não encontrado na resposta');
    const insights = JSON.parse(match[0]);
    console.log(`   ✓ ${insights.length} insights gerados`);
    return insights;
  } catch (err) {
    console.warn(`  ⚠ Insights falhou: ${err.message} — mantendo anteriores`);
    return previousInsights;
  }
}

// ── Main ─────────────────────────────────────────────────────────
async function main() {
  console.log('🔄 Iniciando dump do Metabase...');

  const outPath = join(__dirname, '..', 'src', 'data', 'dump.json');

  let previousCompanyNames = [];
  let previousInsights = [];
  if (existsSync(outPath)) {
    try {
      const prev = JSON.parse(readFileSync(outPath, 'utf-8'));
      previousCompanyNames = (prev.companies || []).map(c => c.name);
      previousInsights = prev.insights || [];
    } catch {}
  }

  const [kpis, companies, dailyData, prompts] = await Promise.all([
    fetchKPIs(),
    fetchCompanies(),
    fetchDailyData(),
    fetchPrompts(),
  ]);

  const atendidos = prompts.filter(p => p.atendido).length;
  const limitacoes = prompts.length - atendidos;
  const newCompanies = companies
    .filter(c => !previousCompanyNames.includes(c.name))
    .map(c => c.name);

  const limitacaoPrompts = prompts.filter(p => !p.atendido);
  const insights = await fetchInsights(limitacaoPrompts, previousInsights);

  const dump = {
    generatedAt: new Date().toISOString(),
    kpis: {
      ...kpis,
      fullResponseRate: companies.length > 0 ? Math.round((atendidos / Math.max(prompts.length, 1)) * 100) : 0,
    },
    companies,
    dailyData,
    prompts,
    promptStats: { total: prompts.length, atendidos, limitacoes },
    newCompanies,
    insights,
  };

  writeFileSync(outPath, JSON.stringify(dump, null, 2), 'utf-8');

  console.log(`✅ dump.json gerado em ${outPath}`);
  console.log(`   ${companies.length} empresas · ${dailyData.length} dias · ${prompts.length} prompts (${atendidos} atendidos, ${limitacoes} limitações)`);
  console.log(`   Total tokens: ${fmt(kpis.totalTokens)}`);
  if (newCompanies.length > 0) console.log(`   🆕 Novas empresas: ${newCompanies.join(', ')}`);
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
