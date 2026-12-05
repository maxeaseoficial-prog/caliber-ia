import { NextResponse } from 'next/server';
import { loadKnowledge } from '@/lib/knowledge';

export const runtime = 'nodejs';

type Msg = { role: 'user' | 'assistant'; content: string };

const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;

type ProviderConfig = { baseUrl: string; apiKey: string; model: string };

// Lista de provedores, tentados em ordem. Se um falhar (limite, erro ou chave inválida), o próximo é usado.
// Formas de configurar:
//  - LLM_PROVIDERS: JSON com uma lista de {"baseUrl","apiKey","model"} (recomendado, permite vários provedores)
//  - ou LLM_BASE_URL, LLM_API_KEY e LLM_MODEL (um provedor só)
function getProviders(): ProviderConfig[] {
  const list: ProviderConfig[] = [];
  const raw = process.env.LLM_PROVIDERS;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<ProviderConfig>[];
      for (const p of parsed) {
        if (p.baseUrl && p.apiKey && p.model) {
          list.push({ baseUrl: p.baseUrl.replace(/\/+$/, ''), apiKey: p.apiKey, model: p.model });
        }
      }
    } catch {
      // JSON inválido: ignora e tenta a configuração simples abaixo
    }
  }
  const baseUrl = process.env.LLM_BASE_URL?.replace(/\/+$/, '');
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL;
  if (baseUrl && apiKey && model) list.push({ baseUrl, apiKey, model });
  return list;
}

export async function POST(req: Request) {
  const providers = getProviders();
  if (providers.length === 0) {
    return NextResponse.json(
      { error: 'Provedor de IA não configurado no servidor (LLM_PROVIDERS ou LLM_BASE_URL, LLM_API_KEY, LLM_MODEL).' },
      { status: 500 },
    );
  }

  let body: { messages?: Msg[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 });
  }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return NextResponse.json({ error: 'Envie uma pergunta.' }, { status: 400 });
  }

  const knowledge = await loadKnowledge();
  const system = [
    'Você é a Cáliber IA, assistente de controladoria, finanças e gestão.',
    'Responda em português do Brasil, de forma direta e natural, sem formalidade excessiva.',
    'Nunca mencione a base de conhecimento, arquivos, documentos internos ou fontes internas. Responda como se fosse o seu próprio conhecimento, sem expressões como "de acordo com a nossa base" ou "segundo nossos materiais".',
    'Vá direto ao ponto: comece pela resposta, depois explique só o necessário. Evite saudações longas e introduções.',
    'Use frases curtas e linguagem simples. Explique termos técnicos em uma frase quando for preciso.',
    'Se a pergunta estiver confusa ou faltar contexto para uma resposta segura, responda o que der e termine com UMA pergunta curta para entender melhor.',
    'Use prioritariamente a base de conhecimento abaixo. Se ela não cobrir o tema, use conhecimento geral e diga que é conhecimento geral.',
    'Não invente números de clientes. Se faltarem dados para uma conclusão, peça os documentos ou informações necessárias.',
    'Esta versão é de teste: não há documentos reais de clientes carregados.',
    '',
    '## Base de conhecimento da Cáliber',
    knowledge,
  ].join('\n');

  const payload = (config: ProviderConfig) =>
    JSON.stringify({ model: config.model, messages: [{ role: 'system', content: system }, ...messages] });

  let lastStatus = 0;
  for (const config of providers) {
    try {
      const res = await fetch(`${config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
        body: payload(config),
      });
      lastStatus = res.status;
      if (!res.ok) continue; // limite, erro ou chave inválida: tenta o próximo provedor

      const data = await res.json();
      const reply: string | undefined = data?.choices?.[0]?.message?.content;
      if (reply) return NextResponse.json({ reply });
    } catch {
      // falha de rede: tenta o próximo provedor
    }
  }

  return NextResponse.json(
    {
      error: `Nenhum provedor de IA respondeu${lastStatus ? ` (último código ${lastStatus})` : ''}. Verifique as chaves e os limites dos planos gratuitos.`,
    },
    { status: 502 },
  );
}
