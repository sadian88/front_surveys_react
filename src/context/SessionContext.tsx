import { createContext, useEffect, useState, type ReactNode } from 'react';
import type { AttendeeProfile } from '../types';

const ATTENDEE_KEY = 'attendee_id';
const TOKEN_KEY = 'attendee_token';
const PROFILE_KEY = 'attendee_profile';
const DOCUMENT_KEY = 'attendee_document';

function readValue(key: string): string | null {
  const v = localStorage.getItem(key);
  return v && v.length > 0 ? v : null;
}

function readProfile(): AttendeeProfile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AttendeeProfile;
  } catch {
    return null;
  }
}

export interface SessionState {
  attendeeId: string | null;
  token: string | null;
  profile: AttendeeProfile | null;
  documentNumber: string | null;
  setSession: (attendeeId: string, token: string) => void;
  setProfile: (profile: AttendeeProfile) => void;
  setDocumentNumber: (doc: string) => void;
  clear: () => void;
}

export const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [attendeeId, setAttendeeId] = useState<string | null>(() => readValue(ATTENDEE_KEY));
  const [token, setToken] = useState<string | null>(() => readValue(TOKEN_KEY));
  const [profile, setProfileState] = useState<AttendeeProfile | null>(() => readProfile());
  const [documentNumber, setDocumentNumberState] = useState<string | null>(
    () => readValue(DOCUMENT_KEY),
  );

  // Sync to localStorage
  useEffect(() => {
    if (attendeeId) {
      localStorage.setItem(ATTENDEE_KEY, attendeeId);
    } else {
      localStorage.removeItem(ATTENDEE_KEY);
    }
  }, [attendeeId]);

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  useEffect(() => {
    if (profile) {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(PROFILE_KEY);
    }
  }, [profile]);

  useEffect(() => {
    if (documentNumber) {
      localStorage.setItem(DOCUMENT_KEY, documentNumber);
    } else {
      localStorage.removeItem(DOCUMENT_KEY);
    }
  }, [documentNumber]);

  function setSession(id: string, tok: string) {
    setAttendeeId(id);
    setToken(tok);
  }

  function setProfile(p: AttendeeProfile) {
    setProfileState(p);
  }

  function setDocumentNumber(doc: string) {
    setDocumentNumberState(doc);
  }

  function clear() {
    setAttendeeId(null);
    setToken(null);
    setProfileState(null);
    setDocumentNumberState(null);
  }

  return (
    <SessionContext.Provider
      value={{ attendeeId, token, profile, documentNumber, setSession, setProfile, setDocumentNumber, clear }}
    >
      {children}
    </SessionContext.Provider>
  );
}
