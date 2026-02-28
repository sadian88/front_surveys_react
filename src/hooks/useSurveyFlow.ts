import { useContext } from 'react';
import { SurveyFlowContext, type SurveyFlowState } from '../context/SurveyFlowContext';

export function useSurveyFlow(): SurveyFlowState {
  const ctx = useContext(SurveyFlowContext);
  if (!ctx) throw new Error('useSurveyFlow must be used inside <SurveyFlowProvider>');
  return ctx;
}
