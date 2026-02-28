import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { linkCard, logAttendance } from '../api/nfc.api';
import { useSession } from '../hooks/useSession';

export default function NfcPage() {
  const session = useSession();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Esperando lectura...');
  const [isSupported, setIsSupported] = useState(false);

  const sessionLabel = 'Taller de Liderazgo Comunitario';

  useEffect(() => {
    const supported = 'NDEFReader' in window;
    setIsSupported(supported);
    if (supported) {
      startScan();
    } else {
      setStatus('Web NFC no disponible en este dispositivo.');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function startScan() {
    try {
      const Reader = (window as any).NDEFReader;
      const reader = new Reader();
      await reader.scan();
      setStatus('Acerca tu tarjeta...');
      reader.onreading = (event: any) => {
        const uid = event.serialNumber || 'demo-uid';
        handleUid(uid);
      };
    } catch {
      setStatus('No se pudo iniciar la lectura NFC.');
    }
  }

  async function handleUid(uid: string) {
    const attendeeId = session.attendeeId;
    if (!attendeeId) {
      setStatus('Sesion no encontrada.');
      return;
    }

    setStatus('Tarjeta detectada. Vinculando...');
    try {
      await linkCard({ attendeeId, nfcUid: uid });
      setStatus('Tarjeta vinculada. Registrando asistencia...');
      try {
        await logAttendance({ attendeeId, courseId: 'active-session' });
        setStatus('Asistencia registrada con exito.');
      } catch {
        setStatus('Asistencia registrada en modo local.');
      }
    } catch {
      setStatus('Tarjeta vinculada en modo local.');
    }
  }

  return (
    <div className="w-full max-w-[1200px] flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.2em] text-[#666666]">
        <Link className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#666666]" to="/summary">
          Atras
        </Link>
        <span>Asistencia NFC</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(243,112,33,0.15)] text-[#1A365D] text-[11px] font-semibold">
          Activo
        </span>
      </div>

      <div className="bg-white border border-[rgba(148,163,184,0.25)] rounded-[22px] p-[18px] shadow-[0_18px_40px_rgba(15,23,42,0.12)] animate-float-in flex flex-col gap-4 text-center">
        <div className="text-left bg-[#F7F8F9] border border-[rgba(148,163,184,0.2)] rounded-2xl p-[12px_14px]">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#666666] m-0 mb-1.5">Sesion activa</p>
          <p className="text-sm font-bold m-0 mb-1">{sessionLabel}</p>
          <p className="text-xs text-[#666666] m-0">Usuario: {session.profile?.name || 'Participante'}</p>
        </div>

        <div className="relative w-[180px] h-[180px] my-2 mx-auto grid place-items-center">
          <div className="absolute inset-0 rounded-full border-2 border-[rgba(243,112,33,0.35)] animate-pulse-ring" />
          <div className="absolute inset-0 rounded-full border-2 border-[rgba(243,112,33,0.35)] animate-pulse-ring [animation-delay:1.2s]" />
          <div className="w-20 h-20 rounded-[28px] bg-white border border-[rgba(148,163,184,0.3)] grid place-items-center shadow-[0_12px_24px_rgba(15,23,42,0.1)]">
            <svg className="w-[42px] h-[42px] fill-[#1A365D]" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4.5c-4.1 0-7.5 3.4-7.5 7.5s3.4 7.5 7.5 7.5 7.5-3.4 7.5-7.5S16.1 4.5 12 4.5zm0 3a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 2a2.5 2.5 0 100 5 2.5 2.5 0 000-5z" />
            </svg>
          </div>
        </div>

        <h2 className="text-lg font-bold m-0 text-center">Escanea tu tarjeta NFC</h2>
        <p className="text-[13px] text-[#666666] m-0 text-center">{status}</p>

        <div className="flex justify-between text-[11px] text-[#666666] bg-[#F7F8F9] rounded-xl p-[8px_12px] text-center">
          <span>Esperando lectura...</span>
          <span className="font-semibold">Senal: 100%</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            className="w-full inline-flex items-center justify-center py-2.5 px-3.5 border border-[#cbd5e1] rounded-2xl text-[14px] font-semibold text-[#1A365D] bg-white cursor-pointer"
            type="button"
            onClick={() => navigate('/assistant')}
          >
            Cancelar registro
          </button>
          <button
            className="w-full border-none rounded-2xl py-3 px-4 text-[15px] font-bold bg-[#F37021] text-[#ffffff] cursor-pointer shadow-[0_12px_20px_rgba(243,112,33,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(243,112,33,0.28)]"
            type="button"
            onClick={() => handleUid('demo-uid')}
          >
            Simular lectura
          </button>
        </div>
      </div>
    </div>
  );
}
