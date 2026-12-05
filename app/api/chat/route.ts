import { NextResponse } from 'next/server';
import { loadKnowledge } from '@/lib/knowledge';

export const runtime = 'nodejs';

type Msg = { role: 'user' | 'assistant'; content: string };

const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;

export async function POST(req: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Chave do modelo não configurada no servidor.' }, { status: 500 });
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

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://caliber-ia.vercel.app',
      'X-Title': 'Caliber IA',
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || 'openrouter/free',
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: `O modelo gratuito não respondeu (código ${res.status}). Tente novamente em instantes.` },
      { status: 502 },
    );
  }

  const data = await res.json();
  const reply: string | undefined = data?.choices?.[0]?.message?.content;
  if (!reply) {
    return NextResponse.json({ error: 'Resposta vazia do modelo.' }, { status: 502 });
  }
  return NextResponse.json({ reply });
}
