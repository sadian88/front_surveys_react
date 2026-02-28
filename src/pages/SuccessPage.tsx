import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { useSurveyFlow } from '../hooks/useSurveyFlow';

export default function SuccessPage() {
  const session = useSession();
  const flow = useSurveyFlow();
  const navigate = useNavigate();

  useEffect(() => {
    flow.reset();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="w-full max-w-[520px] mx-auto flex flex-col gap-6 items-center justify-center min-h-[60vh] animate-float-in">
      <img src="/logofundejar.png" alt="Fundejar" className="h-14 w-auto" />
      <div className="w-24 h-24 rounded-full bg-[rgba(243,112,33,0.15)] grid place-items-center relative">
        <div className="absolute inset-0 rounded-full border-2 border-[#F37021] animate-pulse-ring" />
        <svg
          className="w-12 h-12 text-[#F37021]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <div className="text-center flex flex-col gap-3">
        <h1 className="text-3xl font-bold text-[#1A365D]">¡Muchas Gracias!</h1>
        <p className="text-lg text-[#666666]">
          Hola{' '}
          <span className="text-[#1A365D] font-semibold">{session.profile?.name || 'Participante'}</span>, tu
          encuesta ha sido recibida y guardada exitosamente.
        </p>
      </div>

      <div className="bg-[#F7F8F9] border border-[rgba(148,163,184,0.2)] rounded-3xl p-6 w-full flex flex-col gap-4 text-center">
        <p className="text-sm text-[#666666] leading-relaxed">
          Tu participación es fundamental para nosotros. Los datos han sido sincronizados con nuestro sistema central.
        </p>
        <div className="flex flex-col gap-3 mt-2">
          <button
            className="w-full border-none rounded-2xl py-3.5 px-4 text-[16px] font-bold bg-[#F37021] text-[#ffffff] cursor-pointer shadow-[0_12px_20px_rgba(243,112,33,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(243,112,33,0.28)]"
            onClick={() => navigate('/access')}
          >
            Volver al Inicio
          </button>
          <p className="text-[11px] text-[#999999] uppercase tracking-[0.2em] font-medium">Fundejar © 2026</p>
        </div>
      </div>
    </div>
  );
}
