import { useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActiveSurvey, getResponse, savePartial } from '../api/survey.api';
import { useSession } from '../hooks/useSession';
import { useSurveyFlow } from '../hooks/useSurveyFlow';
import type { SurveyQuestion } from '../types';
import { useState } from 'react';

const INPUT_CLS =
  'w-full rounded-[14px] border border-[#e2e8f0] p-[12px_14px] text-sm bg-white text-[#1A365D] outline-none transition-all focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.15)]';

export default function SurveyPage() {
  const navigate = useNavigate();
  const session = useSession();
  const flow = useSurveyFlow();

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const profileInitials = useMemo(() => {
    const name = session.profile?.name || 'Usuario';
    const parts = name.split(' ').filter(Boolean);
    return parts.slice(0, 2).map((p: string) => p[0]?.toUpperCase() || '').join('') || 'U';
  }, [session.profile]);

  const autoSaveLabel = useMemo(() => {
    const savedAt = flow.lastSavedAt;
    if (!savedAt) return 'Autoguardado pendiente';
    const seconds = Math.max(1, Math.floor((Date.now() - savedAt.getTime()) / 1000));
    return `Autoguardado hace ${seconds}s`;
  }, [flow.lastSavedAt]);

  useEffect(() => {
    getActiveSurvey()
      .then((survey) => {
        const attendeeId = session.attendeeId;
        if (!attendeeId) {
          flow.loadFromSurvey(survey);
          setIsLoading(false);
          return;
        }
        return getResponse(Number(attendeeId), survey.id)
          .then((resp) => flow.loadFromSurvey(survey, resp.answers || {}))
          .catch(() => flow.loadFromSurvey(survey))
          .then(() => setIsLoading(false));
      })
      .catch(() => {
        setErrorMessage('No hay encuestas activas en este momento.');
        setIsLoading(false);
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const doSavePartial = useCallback(
    (questionId: string, value: any) => {
      const attendeeId = session.attendeeId;
      const surveyId = flow.surveyId;
      if (!attendeeId || !surveyId) return;
      savePartial({ attendeeId: Number(attendeeId), surveyId, questionId, value }).catch(() => {});
    },
    [session.attendeeId, flow.surveyId],
  );

  function setRating(value: number) {
    const q = flow.currentQuestion;
    if (!q) return;
    flow.setAnswer(q.id, value);
    doSavePartial(q.id, value);
  }

  function setChoice(value: string) {
    const q = flow.currentQuestion;
    if (!q) return;
    flow.setAnswer(q.id, value);
    doSavePartial(q.id, value);
  }

  function setText(value: string) {
    const q = flow.currentQuestion;
    if (!q) return;
    flow.setAnswer(q.id, value);
    doSavePartial(q.id, value);
  }

  function toggleMulti(value: string) {
    const q = flow.currentQuestion;
    if (!q) return;
    const current = flow.answers[q.id];
    const next: string[] = Array.isArray(current) ? [...current] : [];
    const idx = next.indexOf(value);
    if (idx >= 0) next.splice(idx, 1);
    else next.push(value);
    flow.setAnswer(q.id, next);
    doSavePartial(q.id, next);
  }

  function next() {
    const total = flow.visibleQuestions.length;
    if (flow.stepIndex + 1 >= total) {
      navigate('/summary');
      return;
    }
    flow.next();
  }

  function ratingValues(question: SurveyQuestion) {
    const min = question.config?.min ?? 1;
    const max = question.config?.max ?? 5;
    const step = question.config?.step ?? 1;
    const values: number[] = [];
    for (let v = min; v <= max; v += step) values.push(v);
    return values;
  }

  const question = flow.currentQuestion;
  const currentAnswer = question ? flow.answers[question.id] : null;
  const isMultiSelected = (value: string) => Array.isArray(currentAnswer) && currentAnswer.includes(value);

  const card =
    'bg-white border border-[rgba(148,163,184,0.25)] rounded-[22px] p-[18px] shadow-[0_18px_40px_rgba(15,23,42,0.12)] animate-float-in flex flex-col gap-6 text-center';

  return (
    <div className="w-full max-w-[1200px] flex flex-col gap-4.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-[42px] h-[42px] rounded-[14px] bg-[#F37021] text-[#ffffff] grid place-items-center font-bold shrink-0">
            {profileInitials}
          </div>
          <div>
            <p className="text-sm font-bold m-0 mb-0.5">{flow.surveyTitle}</p>
            <p className="text-xs text-[#666666] m-0">{session.profile?.name || 'Participante'}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <img src="/logofundejar.png" alt="Fundejar" className="h-8 w-auto hidden sm:block" />
          <button
            className="border-none bg-transparent text-[#00ADEF] font-semibold text-xs uppercase tracking-[0.18em] cursor-pointer"
            type="button"
            onClick={() => navigate('/assistant')}
          >
            Asistente
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="flex justify-between text-xs uppercase tracking-[0.12em] text-[#666666]">
        <span>{flow.progressLabel}</span>
        <span>{flow.progressPercent}% completado</span>
      </div>
      <div className="w-full h-2 bg-[#e2e8f0] rounded-full overflow-hidden">
        <div
          className="h-full bg-linear-to-r from-[#F37021] to-[#00ADEF] rounded-full transition-all duration-500"
          style={{ width: `${flow.progressPercent}%` }}
        />
      </div>

      {/* Loading */}
      {isLoading && (
        <div className={card}>
          <p className="text-sm text-[#666666] m-0 text-center">Cargando encuesta...</p>
        </div>
      )}

      {/* Error */}
      {!isLoading && errorMessage && (
        <div className={card}>
          <p className="text-sm text-[#dc2626] m-0 text-center">{errorMessage}</p>
        </div>
      )}

      {/* Question */}
      {!isLoading && !errorMessage && question && (
        <div className={card}>
          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-bold m-0 mb-1.5">{question.label}</h2>
            <p className="text-[13px] text-[#666666] m-0 mb-4 text-center">Responda para avanzar al siguiente paso.</p>

            <div className="flex flex-col gap-3 text-left">
              {question.type === 'rating' && (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(46px,1fr))] gap-2.5 justify-center">
                  {ratingValues(question).map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`border rounded-[14px] py-2.5 font-semibold cursor-pointer transition-all ${currentAnswer === v ? 'bg-[#F37021] border-[#F37021] text-[#ffffff] shadow-[0_10px_16px_rgba(243,112,33,0.25)]' : 'border-[#e2e8f0] bg-[#F7F8F9]'}`}
                      onClick={() => setRating(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}

              {(question.type === 'radio' || question.type === 'select') && (
                <div className="flex flex-col gap-3">
                  {(question.options || []).map((opt) => {
                    const selected = currentAnswer === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`text-left border rounded-[22px] min-h-[70px] p-[18px_24px] cursor-pointer font-bold text-[#1A365D] transition-all flex items-center justify-between active:scale-[0.97] outline-none appearance-none ${selected ? '!border-[#F37021] bg-[rgba(243,112,33,0.1)] text-[#ffffff] shadow-[0_12px_24px_rgba(243,112,33,0.12)]' : 'border-[#e2e8f0] bg-white hover:border-[rgba(243,112,33,0.4)]'}`}
                        onClick={() => setChoice(opt.value)}
                      >
                        <span className="text-[16px] pr-6 leading-tight">{opt.label}</span>
                        <div className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selected ? '!border-[#F37021] bg-[#F37021]' : 'border-[#e2e8f0] bg-white'}`}>
                          {selected && (
                            <svg className="w-4 h-4 text-[#ffffff]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.5">
                              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {question.type === 'checkbox' && (
                <div className="flex flex-col gap-3">
                  {(question.options || []).map((opt) => {
                    const selected = isMultiSelected(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`text-left border rounded-[22px] min-h-[70px] p-[18px_24px] cursor-pointer font-bold text-[#1A365D] transition-all flex items-center justify-between active:scale-[0.97] outline-none appearance-none ${selected ? '!border-[#F37021] bg-[rgba(243,112,33,0.1)] text-[#ffffff] shadow-[0_12px_24px_rgba(243,112,33,0.12)]' : 'border-[#e2e8f0] bg-white hover:border-[rgba(243,112,33,0.4)]'}`}
                        onClick={() => toggleMulti(opt.value)}
                      >
                        <span className="text-[16px] pr-6 leading-tight">{opt.label}</span>
                        <div className={`shrink-0 w-6 h-6 rounded-[8px] border-2 flex items-center justify-center transition-all ${selected ? '!border-[#F37021] bg-[#F37021]' : 'border-[#e2e8f0] bg-white'}`}>
                          {selected && (
                            <svg className="w-4 h-4 text-[#ffffff]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.5">
                              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {question.type === 'text' && (
                <input
                  className={INPUT_CLS}
                  type="text"
                  placeholder={question.placeholder || 'Escriba su respuesta'}
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}

              {question.type === 'email' && (
                <input
                  className={INPUT_CLS}
                  type="email"
                  placeholder={question.placeholder || 'correo@ejemplo.com'}
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}

              {question.type === 'date' && (
                <input
                  className={INPUT_CLS}
                  type="date"
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}

              {question.type === 'number' && (
                <input
                  className={INPUT_CLS}
                  type="number"
                  placeholder={question.placeholder || '0'}
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}

              {(question.type === 'textarea') && (
                <textarea
                  className={`${INPUT_CLS} min-h-[100px]`}
                  rows={4}
                  placeholder={question.placeholder || 'Escriba su respuesta'}
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}

              {question.type === 'file' && (
                <input
                  className={INPUT_CLS}
                  type="text"
                  placeholder={question.placeholder || 'Adjunte un enlace al archivo'}
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}

              {question.type === 'signature' && (
                <input
                  className={INPUT_CLS}
                  type="text"
                  placeholder={question.placeholder || 'Nombre completo como firma'}
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}

              {!['rating', 'radio', 'select', 'checkbox', 'text', 'email', 'date', 'number', 'textarea', 'file', 'signature'].includes(question.type) && (
                <textarea
                  className={`${INPUT_CLS} min-h-[100px]`}
                  rows={4}
                  placeholder="Escriba su respuesta"
                  value={currentAnswer || ''}
                  onChange={(e) => setText(e.target.value)}
                />
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-2.5 justify-center flex-wrap">
            <button
              className="w-full sm:w-auto inline-flex items-center justify-center py-2.5 px-4.5 border border-[#cbd5e1] rounded-2xl text-sm font-semibold text-[#1A365D] bg-white cursor-pointer disabled:opacity-50"
              type="button"
              onClick={() => flow.previous()}
            >
              Anterior
            </button>
            <button
              className="w-full sm:w-auto sm:min-w-[200px] border-none rounded-2xl py-3 px-4 text-[15px] font-bold bg-[#F37021] text-[#ffffff] cursor-pointer shadow-[0_12px_20px_rgba(243,112,33,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(243,112,33,0.28)]"
              type="button"
              onClick={next}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {/* Auto-save indicator */}
      <div className="flex items-center gap-2 text-[11px] text-[#666666] justify-center">
        <span className="w-2 h-2 rounded-full bg-[#F37021] shadow-[0_0_0_6px_rgba(243,112,33,0.2)]" />
        <span>{autoSaveLabel}</span>
      </div>
    </div>
  );
}
