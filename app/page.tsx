'use client';

import { useState, useRef } from 'react';

type Msg = { role: 'user' | 'assistant'; content: string; error?: boolean };

export default function Page() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [diagOn, setDiagOn] = useState(false);
  const [modeIndex, setModeIndex] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);
  const modes = ['Resumo', 'Detalhado'];

  async function send() {
    const text = input.trim();
    if (!text || busy) return;

    const question = diagOn ? `[Diagnóstico completo] ${text}` : text;
    const next: Msg[] = [...messages, { role: 'user', content: question }];
    setMessages(next);
    setInput('');
    setBusy(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: next.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages([...next, { role: 'assistant', content: data.error ?? 'Erro ao responder.', error: true }]);
      } else {
        setMessages([...next, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Falha de conexão. Tente novamente.', error: true }]);
    } finally {
      setBusy(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <>
      <header className="header">
        <div>
          <span className="brand">Cáliber IA</span>
          <span className="badge">teste</span>
        </div>
        <button className="new-chat" type="button" onClick={() => setMessages([])}>
          Nova conversa
        </button>
      </header>

      <div className="stage">
        <div className="messages">
          {messages.length === 0 && (
            <div className="welcome">
              <h1>
                O que vamos <span>analisar</span> hoje?
              </h1>
              <div>Faça uma pergunta sobre gestão, controladoria ou finanças. Nesta versão de teste, não envie documentos de clientes.</div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role === 'user' ? 'user' : 'bot'} ${m.error ? 'error' : ''}`}>
              <div className="bubble">{m.content}</div>
            </div>
          ))}
          {busy && (
            <div className="msg bot">
              <div className="bubble typing">Analisando...</div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="composer-wrap">
          <div className="input-card">
            <textarea
              rows={1}
              placeholder="Pergunte à Cáliber IA..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              disabled={busy}
            />
            <div className="toolbar">
              <button className="pill round" type="button" title="Anexar (em breve)" disabled>+</button>
              <button
                className="pill optional"
                type="button"
                onClick={() => setModeIndex((modeIndex + 1) % modes.length)}
                title="Modo de resposta"
              >
                {modes[modeIndex]} ▾
              </button>
              <button
                className={`pill optional ${diagOn ? 'active' : ''}`}
                type="button"
                onClick={() => setDiagOn(!diagOn)}
                title="Diagnóstico completo"
              >
                Diagnóstico
              </button>
              <span className="spacer" />
              <button className="pill" type="button" disabled title="Em breve">Voz</button>
              <button className="send" type="button" onClick={send} disabled={busy || !input.trim()} title="Enviar">
                ➤
              </button>
            </div>
          </div>
          <div className="hint">Enter envia. Shift + Enter quebra a linha. Versão de teste com modelo gratuito.</div>
        </div>
      </div>
    </>
  );
}
