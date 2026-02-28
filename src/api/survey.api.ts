import type { PublicSurvey } from '../types';
import { API_URL } from './client';

const BASE = `${API_URL}/admin/surveys/public`;

export async function getActiveSurvey(): Promise<PublicSurvey> {
  const res = await fetch(`${BASE}/active`);
  if (!res.ok) throw new Error('getActiveSurvey failed');
  return res.json();
}

export async function savePartial(payload: {
  attendeeId: number;
  surveyId: number;
  questionId: string;
  value: any;
}): Promise<void> {
  await fetch(`${BASE}/save-partial`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function getResponse(
  attendeeId: number,
  surveyId: number,
): Promise<{ answers: Record<string, any>; progress: number; isCompleted: boolean; updatedAt: string | null }> {
  const params = new URLSearchParams({
    attendeeId: String(attendeeId),
    surveyId: String(surveyId),
  });
  const res = await fetch(`${BASE}/response?${params}`);
  if (!res.ok) throw new Error('getResponse failed');
  return res.json();
}

export async function finalize(payload: { attendeeId: number; surveyId: number }): Promise<void> {
  await fetch(`${BASE}/finalize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
