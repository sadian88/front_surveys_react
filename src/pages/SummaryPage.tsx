import { Link, useNavigate } from 'react-router-dom';
import { finalize } from '../api/survey.api';
import { useSession } from '../hooks/useSession';
import { useSurveyFlow } from '../hooks/useSurveyFlow';

function formatAnswer(value: any): string {
  if (Array.isArray(value)) return value.length > 0 ? value.join(', ') : 'Sin respuesta';
  if (value === undefined || value === null || value === '') return 'Sin respuesta';
  return String(value);
}

export default function SummaryPage() {
  const navigate = useNavigate();
  const session = useSession();
  const flow = useSurveyFlow();

  function edit(questionId: string) {
    flow.goTo(questionId);
    navigate('/survey');
  }

  async function handleFinalize() {
    const attendeeId = session.attendeeId;
    const surveyId = flow.surveyId;

    if (!attendeeId || !surveyId) {
      navigate('/nfc');
      return;
    }

    try {
      await finalize({ attendeeId: Number(attendeeId), surveyId: Number(surveyId) });
    } catch {
      // proceed anyway
    }
    navigate('/success');
  }

  return (
    <div className="w-full max-w-[1200px] flex flex-col gap-[18px]">
      <div className="flex items-center gap-3">
        <Link className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#666666]" to="/survey">
          Atras
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold m-0 mb-1.5">Resumen de Respuestas</h1>
          <p className="text-[13px] text-[#666666] m-0">
            Revisa los datos recopilados antes de realizar el envio final.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(243,112,33,0.12)] text-[#1A365D] text-[11px] font-semibold uppercase tracking-[0.12em] w-fit">
          Sincronizado
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {flow.summaryItems.map((item, i) => (
          <div
            key={item.id}
            className="flex flex-col gap-2.5 p-4 rounded-2xl border border-[rgba(148,163,184,0.2)] bg-white shadow-[0_10px_18px_rgba(15,23,42,0.05)]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#00ADEF] bg-[rgba(243,112,33,0.12)] px-2.5 py-1 rounded-full font-semibold">
                Pregunta {i + 1}
              </span>
              <button
                className="border border-[#cbd5e1] bg-[#F7F8F9] rounded-xl px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A365D] cursor-pointer h-fit"
                type="button"
                onClick={() => edit(item.id)}
              >
                Editar
              </button>
            </div>
            <p className="text-[13px] uppercase tracking-[0.14em] text-[#666666] m-0">{item.title}</p>
            <div className="bg-[#F7F8F9] rounded-xl p-[10px_12px] text-sm font-semibold">
              <span>{formatAnswer(item.value)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-[rgba(148,163,184,0.2)]">
        <div className="flex gap-4 text-xs text-[#666666]">
          <span>Verificado por IA</span>
          <span>Fecha: Hoy</span>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button
            className="w-full sm:w-auto sm:min-w-[160px] inline-flex items-center justify-center py-2.5 px-3.5 border border-[#cbd5e1] rounded-2xl text-[14px] font-semibold text-[#1A365D] bg-white cursor-pointer"
            type="button"
          >
            Guardar borrador
          </button>
          <button
            className="w-full sm:w-auto sm:min-w-[160px] border-none rounded-2xl py-3 px-4 text-[15px] font-bold bg-[#F37021] text-[#ffffff] cursor-pointer shadow-[0_12px_20px_rgba(243,112,33,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(243,112,33,0.28)]"
            type="button"
            onClick={handleFinalize}
          >
            Enviar Encuesta
          </button>
        </div>
      </div>
    </div>
  );
}
