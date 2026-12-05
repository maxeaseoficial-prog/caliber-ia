import { NextResponse } from 'next/server';
import { loadKnowledge } from '@/lib/knowledge';

export const runtime = 'nodejs';

type Msg = { role: 'user' | 'assistant'; content: string };

const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;

// Configuração do provedor de IA. Qualquer provedor com formato compatível com a OpenAI funciona.
// Variáveis: LLM_BASE_URL, LLM_API_KEY, LLM_MODEL (ver .env.example).
function getProviderConfig() {
  const baseUrl = process.env.LLM_BASE_URL?.replace(/\/+$/, '');
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL;
  if (!baseUrl || !apiKey || !model) return null;
  return { baseUrl, apiKey, model };
}

export async function POST(req: Request) {
  const config = getProviderConfig();
  if (!config) {
    return NextResponse.json(
      { error: 'Provedor de IA não configurado no servidor (LLM_BASE_URL, LLM_API_KEY, LLM_MODEL).' },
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
    'Responda em português do Brasil, de forma clara e objetiva.',
    'Use prioritariamente a base de conhecimento abaixo. Se ela não cobrir o tema, use conhecimento geral e diga que é conhecimento geral.',
    'Não invente números de clientes. Se faltarem dados para uma conclusão, peça os documentos ou informações necessárias.',
    'Esta versão é de teste: não há documentos reais de clientes carregados.',
    '',
    '## Base de conhecimento da Cáliber',
    knowledge,
  ].join('\n');

  const res = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: `O provedor de IA não respondeu (código ${res.status}). Verifique a chave, o modelo e os limites do plano.` },
      { status: 502 },
    );
  }

  const data = await res.json();
  const reply: string | undefined = data?.choices?.[0]?.message?.content;
  if (!reply) {
    return NextResponse.json({ error: 'Resposta vazia do provedor de IA.' }, { status: 502 });
  }
  return NextResponse.json({ reply });
}
