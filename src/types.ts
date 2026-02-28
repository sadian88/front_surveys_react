// ── Registration ──────────────────────────────────────────────────────────────
export type DocumentType = 'IDENTIDAD' | 'CEDULA' | 'PASAPORTE' | 'PEP';
export type GenderType = 'FEMENINO' | 'MASCULINO' | 'OTRO';

export interface RegistrationPayload {
  firstName: string;
  middleName?: string;
  lastName: string;
  nationality: string;
  birthDate: string;
  documentType: DocumentType;
  documentNumber: string;
  gender?: GenderType;
  age?: number | null;
  address?: string;
  phonePrimary: string;
  phoneSecondary?: string;
  email?: string;
  ventureName: string;
}

export interface Registration extends RegistrationPayload {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface AccessValidationResponse {
  registered: boolean;
  canContinue: boolean;
  attendeeId?: number;
  surveyId?: number;
  reason?: 'MISSING_DOCUMENT' | 'NOT_REGISTERED' | 'NO_ACTIVE_SURVEY' | 'PENDING' | 'COMPLETED';
}

// ── Survey ────────────────────────────────────────────────────────────────────
export type SurveyQuestionType =
  | 'text'
  | 'textarea'
  | 'radio'
  | 'checkbox'
  | 'select'
  | 'number'
  | 'date'
  | 'rating'
  | 'email'
  | 'file'
  | 'signature';

export interface SurveyOption {
  label: string;
  value: string;
}

export interface SurveyQuestion {
  id: string;
  label: string;
  type: SurveyQuestionType;
  placeholder?: string;
  required?: boolean;
  options?: SurveyOption[];
  dependency?: { parentQuestionId: string; triggerValue: string };
  config?: { min?: number; max?: number; step?: number; multiple?: boolean };
}

export interface PublicSurvey {
  id: number;
  title: string;
  config: {
    title: string;
    description?: string;
    sections?: Array<{
      id: string;
      title: string;
      questions?: Array<{
        id: string;
        type: string;
        label: string;
        required?: boolean;
        placeholder?: string;
        options?: Array<{ label: string; value: string }>;
        dependency?: { parentQuestionId: string; triggerValue: string };
        config?: { min?: number; max?: number; step?: number; multiple?: boolean };
      }>;
    }>;
  };
}

// ── Session ───────────────────────────────────────────────────────────────────
export interface AttendeeProfile {
  name: string;
  email: string;
  avatarUrl?: string;
}

// ── Chat ──────────────────────────────────────────────────────────────────────
export interface ChatMessage {
  role: 'bot' | 'user';
  text: string;
}
