const METABASE_URL = 'https://metabase.obraprimaweb.com.br/api/dataset';
const METABASE_KEY = 'mb_HACRhcAIvdR2pisDqijAuXbhfVOLI4O9QtEQe46LNfw=';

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
  'não há artigo',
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
    if (p.includes('lançamento') || p.includes('virar documento') || p.includes('criar') || p.includes('crie')) {
      return 'Implementar ações de escrita: o assistente poderia executar lançamentos e criar registros diretamente no sistema após confirmação do usuário';
    }
    if (p.includes('pdf') || p.includes('print') || p.includes('anexo') || p.includes('imagem')) {
      return 'Adicionar capacidade de leitura e extração de dados de PDFs, imagens e prints enviados pelo usuário';
    }
    return 'Expandir o escopo do assistente para incluir operações de execução direta (criação, edição, lançamentos)';
  }

  if (p.includes('excel') || p.includes('planilha') || p.includes('csv')) {
    return 'Implementar exportação direta para Excel/CSV a partir das consultas realizadas no assistente';
  }

  if ((p.includes('todas') && p.includes('obra')) || (p.includes('geral') && p.includes('obra'))) {
    return 'Adicionar suporte a consultas consolidadas multi-obra para visão gerencial completa';
  }

  if (p.includes('funcionário') || p.includes('funcionarios') || p.includes('colaborador')) {
    return 'Criar relatórios consolidados por funcionário com histórico de apropriações em todas as obras';
  }

  if (p.includes('ferramenta') || p.includes('locaç') || p.includes('equipamento') || p.includes('escora')) {
    return 'Integrar módulo de controle de ferramentas, locações e equipamentos com datas de início/fim por obra';
  }

  if (p.includes('faturamento') || p.includes('espelho')) {
    return 'Adicionar relatório de espelho de faturamento mensal ao Primo IA';
  }

  if (p.includes('pedido') && (p.includes('recebimento') || p.includes('filial') || p.includes('pendente'))) {
    return 'Implementar listagem consolidada de pedidos pendentes de recebimento por filial';
  }

  if (r.includes('central de ajuda') && (r.includes('não encontrei') || r.includes('não há'))) {
    return `Enriquecer a base de conhecimento com documentação sobre: "${pergunta.substring(0, 70)}"`;
  }

  if (r.includes('só dá para consultar') || r.includes('obra por obra')) {
    return 'Implementar consultas consolidadas para reduzir a necessidade de navegar obra por obra';
  }

  if (r.includes('não há uma configuração') || r.includes('não existe configuração')) {
    return `Adicionar configuração ao sistema: "${pergunta.substring(0, 60)}"`;
  }

  if (r.includes('o detalhamento dos itens') || r.includes('apenas o valor global')) {
    return 'Expor dados mais granulares: composições e itens detalhados por fase de orçamento';
  }

  if (r.includes('o primo ia não tem acesso') || r.includes('o primo ia não mostra') || r.includes('o sistema não mostra direto')) {
    return `Ampliar a integração para que o assistente acesse: ${pergunta.substring(0, 70).toLowerCase()}`;
  }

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

export default async function handler(req, res) {
  const query = `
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
      AND e.nome NOT LIKE '%01Tec%'
      AND e.nome NOT LIKE '%Colaboradores%'
      AND e.nome NOT LIKE '%TESTE%'
      AND e.nome NOT LIKE '%Obra Prima%'
    ORDER BY u.criado_em DESC
  `;

  try {
    const metabaseRes = await fetch(METABASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': METABASE_KEY,
      },
      body: JSON.stringify({ database: 4, type: 'native', native: { query } }),
    });

    const data = await metabaseRes.json();
    const rows = data.data?.rows || [];

    const prompts = rows.map(([id, empresa, pergunta, resposta, criado_em]) => {
      const limitacao = isLimitacao(resposta);
      return {
        id,
        empresa: formatEmpresa(empresa),
        pergunta: pergunta || '',
        resposta: resposta || '',
        data: formatDate(criado_em),
        atendido: !limitacao,
        sugestao: limitacao ? generateSugestao(pergunta, resposta) : null,
      };
    });

    const atendidos = prompts.filter(p => p.atendido).length;
    const limitacoes = prompts.length - atendidos;

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json({
      prompts,
      stats: { total: prompts.length, atendidos, limitacoes },
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
