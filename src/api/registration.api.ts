import type { AccessValidationResponse, DocumentType, Registration, RegistrationPayload } from '../types';
import { API_URL } from './client';

const BASE = `${API_URL}/registrations`;

export async function validateAccess(
  documentNumber: string,
  documentType: DocumentType = 'CEDULA',
): Promise<AccessValidationResponse> {
  const params = new URLSearchParams({ documentNumber, documentType });
  const res = await fetch(`${BASE}/validate?${params}`);
  if (!res.ok) throw new Error('validate failed');
  return res.json();
}

export async function getProfile(documentNumber: string): Promise<any> {
  const res = await fetch(`${BASE}/profile/${encodeURIComponent(documentNumber)}`);
  if (!res.ok) throw new Error('getProfile failed');
  return res.json();
}

export async function getRegistrationById(id: number): Promise<Registration> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error('getById failed');
  return res.json();
}

export async function createRegistration(payload: RegistrationPayload): Promise<Registration> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err: any = new Error('create failed');
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function updateRegistration(
  id: number,
  payload: Partial<RegistrationPayload>,
): Promise<Registration> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err: any = new Error('update failed');
    err.status = res.status;
    throw err;
  }
  return res.json();
}
