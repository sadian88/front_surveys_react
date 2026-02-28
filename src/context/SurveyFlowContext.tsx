import {
  createContext,
  useCallback,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type { PublicSurvey, SurveyQuestion, SurveyOption } from '../types';

// ── State ─────────────────────────────────────────────────────────────────────
interface FlowState {
  surveyId: number | null;
  surveyTitle: string;
  allQuestions: SurveyQuestion[];
  stepIndex: number;
  answers: Record<string, any>;
  lastSavedAt: Date | null;
}

const initialState: FlowState = {
  surveyId: null,
  surveyTitle: 'Encuesta',
  allQuestions: [],
  stepIndex: 0,
  answers: {},
  lastSavedAt: null,
};

// ── Reducer ───────────────────────────────────────────────────────────────────
type Action =
  | { type: 'LOAD'; surveyId: number; title: string; questions: SurveyQuestion[]; answers: Record<string, any>; stepIndex: number }
  | { type: 'SET_ANSWER'; questionId: string; value: any }
  | { type: 'NEXT'; total: number }
  | { type: 'PREVIOUS' }
  | { type: 'GO_TO'; stepIndex: number }
  | { type: 'RESET' };

function reducer(state: FlowState, action: Action): FlowState {
  switch (action.type) {
    case 'LOAD':
      return {
        ...state,
        surveyId: action.surveyId,
        surveyTitle: action.title,
        allQuestions: action.questions,
        answers: action.answers,
        stepIndex: action.stepIndex,
        lastSavedAt: Object.keys(action.answers).length > 0 ? new Date() : null,
      };
    case 'SET_ANSWER':
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: action.value },
        lastSavedAt: new Date(),
      };
    case 'NEXT':
      return {
        ...state,
        stepIndex: state.stepIndex < action.total - 1 ? state.stepIndex + 1 : state.stepIndex,
      };
    case 'PREVIOUS':
      return { ...state, stepIndex: state.stepIndex > 0 ? state.stepIndex - 1 : 0 };
    case 'GO_TO':
      return { ...state, stepIndex: action.stepIndex };
    case 'RESET':
      return { ...initialState };
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function isQuestionVisible(question: SurveyQuestion, answers: Record<string, any>): boolean {
  const dep = question.dependency;
  if (!dep) return true;
  const parentValue = answers[dep.parentQuestionId];
  if (parentValue === undefined || parentValue === null || parentValue === '') return false;
  const trigger = String(dep.triggerValue);
  if (Array.isArray(parentValue)) {
    return parentValue.map(String).includes(trigger);
  }
  return String(parentValue) === trigger;
}

function isAnswered(value: any): boolean {
  if (Array.isArray(value)) return value.length > 0;
  return value !== undefined && value !== null && value !== '';
}

function flattenSurvey(survey: PublicSurvey): SurveyQuestion[] {
  const result: SurveyQuestion[] = [];
  survey.config?.sections?.forEach((section) => {
    section.questions?.forEach((q) => {
      if (q.type === 'section_break') return;
      result.push({
        id: q.id,
        label: q.label || 'Pregunta',
        type: q.type as SurveyQuestion['type'],
        placeholder: q.placeholder,
        required: q.required,
        options: q.options?.map((o) => ({
          label: o.label || o.value,
          value: o.value ?? o.label,
        })),
        dependency: q.dependency,
        config: q.config,
      });
    });
  });
  return result;
}

// ── Context ───────────────────────────────────────────────────────────────────
export interface SurveyFlowState {
  surveyId: number | null;
  surveyTitle: string;
  allQuestions: SurveyQuestion[];
  stepIndex: number;
  answers: Record<string, any>;
  lastSavedAt: Date | null;
  // computed
  visibleQuestions: SurveyQuestion[];
  currentQuestion: SurveyQuestion | undefined;
  progressPercent: number;
  progressLabel: string;
  summaryItems: Array<{ id: string; title: string; value: any }>;
  // actions
  loadFromSurvey: (survey: PublicSurvey, existingAnswers?: Record<string, any>) => void;
  setAnswer: (questionId: string, value: any) => void;
  next: () => void;
  previous: () => void;
  goTo: (questionId: string) => void;
  reset: () => void;
}

export const SurveyFlowContext = createContext<SurveyFlowState | null>(null);

export function SurveyFlowProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const visibleQuestions = useMemo(
    () => state.allQuestions.filter((q) => isQuestionVisible(q, state.answers)),
    [state.allQuestions, state.answers],
  );

  const currentQuestion = visibleQuestions[state.stepIndex];

  const progressPercent = useMemo(() => {
    if (visibleQuestions.length === 0) return 0;
    const answered = visibleQuestions.filter((q) => isAnswered(state.answers[q.id])).length;
    return Math.round((answered / visibleQuestions.length) * 100);
  }, [visibleQuestions, state.answers]);

  const progressLabel = useMemo(() => {
    const total = visibleQuestions.length;
    if (total === 0) return 'Paso 0 de 0';
    return `Paso ${state.stepIndex + 1} de ${total}`;
  }, [visibleQuestions.length, state.stepIndex]);

  const summaryItems = useMemo(() => {
    return state.allQuestions.map((q) => {
      const val = state.answers[q.id];
      let displayValue = val;
      if (q.options && val !== undefined && val !== null) {
        if (Array.isArray(val)) {
          displayValue = val
            .map((v: string) => (q.options as SurveyOption[]).find((o) => o.value === v)?.label || v)
            .join(', ');
        } else {
          displayValue = (q.options as SurveyOption[]).find((o) => o.value === val)?.label || val;
        }
      }
      return { id: q.id, title: q.label, value: displayValue };
    });
  }, [state.allQuestions, state.answers]);

  const loadFromSurvey = useCallback(
    (survey: PublicSurvey, existingAnswers: Record<string, any> = {}) => {
      const questions = flattenSurvey(survey);
      const visible = questions.filter((q) => isQuestionVisible(q, existingAnswers));
      const nextIndex = visible.findIndex((q) => !isAnswered(existingAnswers[q.id]));
      dispatch({
        type: 'LOAD',
        surveyId: survey.id,
        title: survey.config?.title || survey.title || 'Encuesta',
        questions,
        answers: existingAnswers,
        stepIndex: nextIndex >= 0 ? nextIndex : 0,
      });
    },
    [],
  );

  const setAnswer = useCallback((questionId: string, value: any) => {
    dispatch({ type: 'SET_ANSWER', questionId, value });
  }, []);

  const next = useCallback(() => {
    dispatch({ type: 'NEXT', total: visibleQuestions.length });
  }, [visibleQuestions.length]);

  const previous = useCallback(() => {
    dispatch({ type: 'PREVIOUS' });
  }, []);

  const goTo = useCallback(
    (questionId: string) => {
      const index = visibleQuestions.findIndex((q) => q.id === questionId);
      if (index >= 0) dispatch({ type: 'GO_TO', stepIndex: index });
    },
    [visibleQuestions],
  );

  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const value: SurveyFlowState = {
    ...state,
    visibleQuestions,
    currentQuestion,
    progressPercent,
    progressLabel,
    summaryItems,
    loadFromSurvey,
    setAnswer,
    next,
    previous,
    goTo,
    reset,
  };

  return <SurveyFlowContext.Provider value={value}>{children}</SurveyFlowContext.Provider>;
}
