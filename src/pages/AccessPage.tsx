import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validateAccess } from '../api/registration.api';
import { useSession } from '../hooks/useSession';

export default function AccessPage() {
  const navigate = useNavigate();
  const session = useSession();
  const [documentNumber, setDocumentNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function validate() {
    const doc = documentNumber.trim();
    if (!doc) {
      setErrorMessage('Ingrese un documento valido.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);

    try {
      const res = await validateAccess(doc, 'CEDULA');
      setIsLoading(false);

      if (!res.registered) {
        setErrorMessage('Documento no registrado. Complete el registro para continuar.');
        return;
      }

      session.setDocumentNumber(doc);

      if (!res.canContinue) {
        navigate('/profile');
        return;
      }

      if (res.attendeeId) {
        session.setSession(String(res.attendeeId), session.token ?? '');
      }
      navigate('/survey');
    } catch {
      setIsLoading(false);
      setErrorMessage('No se pudo validar el documento. Intente de nuevo.');
    }
  }

  return (
    <div className="w-full max-w-[520px] flex flex-col gap-4 items-center justify-center mx-auto">
      <div className="flex flex-col gap-4 items-stretch text-center bg-white border border-[rgba(148,163,184,0.25)] rounded-[22px] p-[18px] shadow-[0_18px_40px_rgba(15,23,42,0.12)] animate-float-in">
        <img
          src="/logofundejar.png"
          alt="Fundejar"
          className="h-12 w-auto self-center"
        />

        <h1 className="text-[22px] font-bold m-0">Validacion de Usuario</h1>
        <p className="text-[13px] text-[#666666] m-0">
          Ingrese su documento para comenzar o reanudar su encuesta.
        </p>

        <label className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#999999] text-left block">
          Documento de identidad
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 w-[22px] h-[22px] text-[#999999]">
            <svg className="w-full h-full fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 2v14h10V5H7zm2 3h6v2H9V8zm0 4h6v2H9v-2z" />
            </svg>
          </span>
          <input
            className="w-full rounded-[14px] border border-[#e2e8f0] py-3 pl-11 pr-3.5 text-sm bg-white text-[#1A365D] outline-none transition-all focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.15)]"
            type="text"
            placeholder="Ej: 1020304050"
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && validate()}
          />
        </div>

        <button
          className="w-full border-none rounded-2xl py-3 px-4 text-[15px] font-bold bg-[#F37021] text-[#ffffff] cursor-pointer shadow-[0_12px_20px_rgba(243,112,33,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(243,112,33,0.28)] disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
          type="button"
          onClick={validate}
          disabled={isLoading}
        >
          {isLoading ? 'Validando...' : 'Validar'}
          <span className="w-[18px] h-[18px] inline-flex">
            <svg className="w-full h-full fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.5 4 6v6.5c0 4.4 3.2 8.5 8 9.5 4.8-1 8-5.1 8-9.5V6l-8-3.5zm0 4.2 4 1.8v4.1c0 2.9-1.7 5.7-4 6.6-2.3-.9-4-3.7-4-6.6V8.5l4-1.8z" />
            </svg>
          </span>
        </button>

        {errorMessage && <p className="text-xs text-[#dc2626] m-0">{errorMessage}</p>}

        <div className="h-px bg-[rgba(148,163,184,0.2)]"></div>

        <div className="flex flex-col md:flex-row gap-2.5 text-[11px] text-[#999999] md:justify-between md:items-center">
          <div className="flex items-center gap-2 justify-center">
            <span className="w-[18px] h-[18px] text-[#F37021]">
              <svg className="w-full h-full fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4a4 4 0 0 1 4 4c0 2.2-1.8 4-4 4a4 4 0 1 1 0-8zm0 10c3.4 0 6.4 1.8 8 4.5.4.7-.1 1.5-.9 1.5H4.9c-.8 0-1.3-.8-.9-1.5C5.6 15.8 8.6 14 12 14z" />
              </svg>
            </span>
            <span>Sus datos estan protegidos</span>
          </div>
          <Link className="text-[11px] font-semibold text-[#00ADEF] uppercase tracking-[0.16em]" to="/assistant">
            Necesita ayuda?
          </Link>
          <Link className="text-[11px] font-semibold text-[#00ADEF] uppercase tracking-[0.16em]" to="/assistant">
            Terminos
          </Link>
        </div>
      </div>
    </div>
  );
}
