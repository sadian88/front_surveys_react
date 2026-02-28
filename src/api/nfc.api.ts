import { API_URL } from './client';

const BASE = API_URL;

export async function linkCard(payload: { attendeeId: string; nfcUid: string }): Promise<void> {
  await fetch(`${BASE}/attendees/nfc-link`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function logAttendance(payload: { attendeeId: string; courseId: string }): Promise<void> {
  await fetch(`${BASE}/attendance/log`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
