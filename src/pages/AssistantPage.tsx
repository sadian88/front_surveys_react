import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { sendMessage } from '../api/ai.api';
import { useSession } from '../hooks/useSession';
import type { ChatMessage } from '../types';

const QUICK_REPLIES = ['Si, empezar', 'Mas tarde', 'Soporte'];

export default function AssistantPage() {
  const session = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'bot', text: 'Hola! Soy tu asistente de Fundejar. Puedo ayudarte a completar la encuesta.' },
  ]);
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  function append(msg: ChatMessage) {
    setMessages((prev) => [...prev, msg]);
  }

  async function send(value?: string) {
    const text = (value ?? draft).trim();
    if (!text) return;
    append({ role: 'user', text });
    setDraft('');
    setIsTyping(true);

    const attendeeId = session.attendeeId || 'anon';
    try {
      const res = await sendMessage({ attendeeId, message: text });
      append({ role: 'bot', text: res.reply || 'Listo, te acompano en el proceso.' });
    } catch {
      append({ role: 'bot', text: 'Estoy aqui para ayudarte. Quieres continuar con la encuesta?' });
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <div className="w-full max-w-[1200px] flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.2em] text-[#666666]">
        <Link className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#666666]" to="/survey">
          Atras
        </Link>
        <span>Asistente IA</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(243,112,33,0.15)] text-[#1A365D] text-[11px] font-semibold">
          Chat
        </span>
      </div>

      <div className="bg-white border border-[rgba(148,163,184,0.25)] rounded-[22px] p-[18px] shadow-[0_18px_40px_rgba(15,23,42,0.12)] animate-float-in flex flex-col gap-3.5">
        <div className="flex justify-between items-center gap-3">
          <div>
            <p className="text-sm font-bold m-0 mb-1">Asistente Fundejar</p>
            <p className="text-[11px] text-[#666666] m-0">Soporte en tiempo real</p>
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#00ADEF]">En linea</span>
        </div>

        <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto pr-1">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`text-[13px] text-[#1A365D] max-w-[80%] p-[10px_12px] ${
                msg.role === 'user'
                  ? 'self-end bg-[rgba(243,112,33,0.18)] rounded-[16px_16px_6px_16px]'
                  : 'self-start bg-[#F7F8F9] rounded-[16px_16px_16px_6px]'
              }`}
            >
              {msg.text}
            </div>
          ))}
          {isTyping && <div className="text-[11px] text-[#666666]">Escribiendo...</div>}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2 flex-wrap">
          {QUICK_REPLIES.map((reply) => (
            <button
              key={reply}
              type="button"
              className="border border-[#e2e8f0] rounded-full px-3 py-1.5 text-[11px] font-semibold bg-white cursor-pointer"
              onClick={() => send(reply)}
            >
              {reply}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-2.5 items-center">
          <input
            className="w-full rounded-[14px] border border-[#e2e8f0] p-[12px_14px] text-sm bg-white text-[#1A365D] outline-none transition-all focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.15)]"
            type="text"
            placeholder="Escribe un mensaje"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
          />
          <button
            className="border-none rounded-2xl py-2.5 px-4 bg-[#F37021] text-[#ffffff] font-bold cursor-pointer"
            type="button"
            onClick={() => send()}
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}
