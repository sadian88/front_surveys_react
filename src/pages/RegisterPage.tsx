import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createRegistration, getRegistrationById, updateRegistration } from '../api/registration.api';
import { useSession } from '../hooks/useSession';
import type { DocumentType, GenderType, RegistrationPayload } from '../types';

const emptyForm: RegistrationPayload = {
  firstName: '',
  middleName: '',
  lastName: '',
  nationality: '',
  birthDate: '',
  documentType: 'IDENTIDAD',
  documentNumber: '',
  gender: undefined,
  age: null,
  address: '',
  phonePrimary: '',
  phoneSecondary: '',
  email: '',
  ventureName: '',
};

const INPUT_CLS =
  'w-full rounded-[14px] border border-[#e2e8f0] p-[12px_14px] text-sm bg-white text-[#1A365D] outline-none transition-all focus:border-[#F37021] focus:shadow-[0_0_0_3px_rgba(243,112,33,0.15)]';
const LABEL_CLS =
  'text-[11px] font-semibold uppercase tracking-[0.2em] text-[#999999] mb-1.5 block';

export default function RegisterPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const session = useSession();

  const isEdit = Boolean(id);
  const recordId = id ? Number(id) : null;

  const [form, setForm] = useState<RegistrationPayload>(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Load existing record
  useEffect(() => {
    if (!recordId || Number.isNaN(recordId)) return;
    setIsLoading(true);
    getRegistrationById(recordId)
      .then((data) => {
        setForm({
          firstName: data.firstName,
          middleName: data.middleName || '',
          lastName: data.lastName,
          nationality: data.nationality,
          birthDate: data.birthDate,
          documentType: data.documentType,
          documentNumber: data.documentNumber,
          gender: data.gender,
          age: data.age ?? null,
          address: data.address || '',
          phonePrimary: data.phonePrimary,
          phoneSecondary: data.phoneSecondary || '',
          email: data.email || '',
          ventureName: data.ventureName,
        });
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [recordId]);

  // Auto-calculate age when birthDate changes
  useEffect(() => {
    if (!form.birthDate) return;
    const birth = new Date(form.birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--;
    setForm((prev) => ({ ...prev, age: age > 0 ? age : 0 }));
  }, [form.birthDate]);

  function field<K extends keyof RegistrationPayload>(key: K) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
    };
  }

  async function register() {
    if (!form.firstName || !form.lastName || !form.documentNumber) return;
    setErrorMessage('');
    setIsSaving(true);

    const payload: RegistrationPayload = {
      ...form,
      middleName: form.middleName || undefined,
      phoneSecondary: form.phoneSecondary || undefined,
      gender: form.gender || undefined,
      age: form.age ?? undefined,
      address: form.address || undefined,
      email: form.email || undefined,
    };

    try {
      const res =
        isEdit && recordId
          ? await updateRegistration(recordId, payload)
          : await createRegistration(payload);

      session.setProfile({ name: `${res.firstName} ${res.lastName}`, email: res.email || '' });
      navigate('/survey');
    } catch (err: any) {
      if (err?.status === 409) {
        setErrorMessage('La cedula ya se encuentra registrada.');
      } else {
        setErrorMessage('No se pudo guardar el registro. Intente de nuevo.');
      }
    } finally {
      setIsSaving(false);
    }
  }

  const card =
    'bg-white border border-[rgba(148,163,184,0.25)] rounded-[22px] p-[18px] shadow-[0_18px_40px_rgba(15,23,42,0.12)] animate-float-in flex flex-col gap-5';

  if (isLoading) {
    return (
      <div className="w-full max-w-[1200px] flex flex-col gap-4">
        <div className={card}>
          <p className="text-[13px] text-[#666666] m-0">Cargando registro...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1200px] flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.2em] text-[#666666]">
        <Link className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#666666]" to="/access">
          Atras
        </Link>
        <span>Registro</span>
      </div>

      <div className={card}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold m-0">{isEdit ? 'Editar Registro' : 'Registro de Usuario Nuevo'}</h1>
            <p className="text-[13px] text-[#666666] m-0">Complete el perfil para continuar con la encuesta.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[rgba(243,112,33,0.15)] text-[#1A365D] text-[11px] font-semibold">
            75%
          </span>
        </div>

        <div className="flex flex-col gap-8">
          {/* Sección 1: Identificación */}
          <section className="flex flex-col gap-4">
            <SectionHeader
              icon={<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />}
              title="Identificación y Nombres"
              subtitle="Datos básicos de identidad"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className={LABEL_CLS}>Tipo de documento</label>
                <select className={INPUT_CLS} value={form.documentType} onChange={field('documentType')}>
                  <option value="IDENTIDAD">Documento de identidad</option>
                  <option value="CEDULA">Cedula</option>
                  <option value="PASAPORTE">Pasaporte</option>
                  <option value="PEP">PEP</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Número de Documento</label>
                <input className={INPUT_CLS} type="text" placeholder="Ej: 12345678" value={form.documentNumber} onChange={field('documentNumber')} />
              </div>
              <div className="hidden lg:block" />
              <div>
                <label className={LABEL_CLS}>Primer Nombre</label>
                <input className={INPUT_CLS} type="text" placeholder="Ej: Juan" value={form.firstName} onChange={field('firstName')} />
              </div>
              <div>
                <label className={LABEL_CLS}>Segundo Nombre</label>
                <input className={INPUT_CLS} type="text" placeholder="Opcional" value={form.middleName} onChange={field('middleName')} />
              </div>
              <div>
                <label className={LABEL_CLS}>Apellidos Completos</label>
                <input className={INPUT_CLS} type="text" placeholder="Ej: Pérez García" value={form.lastName} onChange={field('lastName')} />
              </div>
            </div>
          </section>

          {/* Sección 2: Biográfica */}
          <section className="flex flex-col gap-4 pt-4 border-t border-[rgba(148,163,184,0.1)]">
            <SectionHeader
              icon={<path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />}
              title="Información Biográfica"
              subtitle="Detalles personales adicionales"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className={LABEL_CLS}>Nacionalidad</label>
                <input className={INPUT_CLS} type="text" placeholder="Ej: Colombiana" value={form.nationality} onChange={field('nationality')} />
              </div>
              <div>
                <label className={LABEL_CLS}>Fecha de Nacimiento</label>
                <input className={INPUT_CLS} type="date" value={form.birthDate} onChange={field('birthDate')} />
              </div>
              <div>
                <label className={LABEL_CLS}>Edad</label>
                <input
                  className={INPUT_CLS}
                  type="number"
                  placeholder="Ej: 28"
                  value={form.age ?? ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value ? Number(e.target.value) : null }))}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Género</label>
                <select className={INPUT_CLS} value={form.gender ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, gender: (e.target.value || undefined) as GenderType | undefined }))}>
                  <option value="">Seleccione</option>
                  <option value="FEMENINO">Femenino</option>
                  <option value="MASCULINO">Masculino</option>
                  <option value="OTRO">Otro</option>
                </select>
              </div>
            </div>
          </section>

          {/* Sección 3: Contacto */}
          <section className="flex flex-col gap-4 pt-4 border-t border-[rgba(148,163,184,0.1)]">
            <SectionHeader
              icon={<path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />}
              title="Canales de Contacto"
              subtitle="¿Cómo podemos comunicarnos?"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="md:col-span-2 lg:col-span-1">
                <label className={LABEL_CLS}>Correo Electrónico</label>
                <input className={INPUT_CLS} type="email" placeholder="usuario@correo.com" value={form.email} onChange={field('email')} />
              </div>
              <div>
                <label className={LABEL_CLS}>Teléfono Principal</label>
                <input className={INPUT_CLS} type="tel" placeholder="Ej: 300 000 0000" value={form.phonePrimary} onChange={field('phonePrimary')} />
              </div>
              <div>
                <label className={LABEL_CLS}>Teléfono Alternativo</label>
                <input className={INPUT_CLS} type="tel" placeholder="Opcional" value={form.phoneSecondary} onChange={field('phoneSecondary')} />
              </div>
              <div className="md:col-span-2 lg:col-span-3">
                <label className={LABEL_CLS}>Dirección de Residencia</label>
                <input className={INPUT_CLS} type="text" placeholder="Calle, carrera, barrio, ciudad" value={form.address} onChange={field('address')} />
              </div>
            </div>
          </section>

          {/* Sección 4: Emprendimiento */}
          <section className="flex flex-col gap-4 pt-4 border-t border-[rgba(148,163,184,0.1)]">
            <SectionHeader
              icon={<path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z" />}
              title="Proyecto de Negocio"
              subtitle="Cuéntanos sobre tu emprendimiento"
            />
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className={LABEL_CLS}>Nombre del Emprendimiento</label>
                <input className={INPUT_CLS} type="text" placeholder="Ej: Panaderia El Sol" value={form.ventureName} onChange={field('ventureName')} />
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4 pt-3 border-t border-[rgba(148,163,184,0.2)]">
          <label className="flex items-center gap-2 text-xs text-[#666666]">
            <input className="w-4 h-4 accent-[#F37021]" type="checkbox" />
            <span>
              Acepto los{' '}
              <Link className="text-[#00ADEF] font-semibold" to="/assistant">
                terminos y condiciones
              </Link>{' '}
              y la politica de privacidad.
            </span>
          </label>
          <div className="flex gap-3 items-center justify-end flex-wrap">
            <Link
              className="w-full sm:w-auto inline-flex items-center justify-center py-2.5 px-[18px] border border-[#cbd5e1] rounded-2xl text-sm font-semibold text-[#1A365D] bg-white cursor-pointer"
              to="/access"
            >
              Cancelar
            </Link>
            <button
              className="w-full sm:w-auto sm:min-w-[180px] border-none rounded-2xl py-3 px-4 text-[15px] font-bold bg-[#F37021] text-[#ffffff] cursor-pointer shadow-[0_12px_20px_rgba(243,112,33,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(243,112,33,0.28)] disabled:opacity-60 disabled:cursor-not-allowed"
              type="button"
              onClick={register}
              disabled={isSaving}
            >
              {isSaving ? 'Guardando...' : isEdit ? 'Actualizar' : 'Registrarme'}
            </button>
          </div>
        </div>

        {errorMessage && <p className="text-xs text-[#dc2626] m-0">{errorMessage}</p>}
      </div>
    </div>
  );
}

function SectionHeader({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-8 h-8 rounded-[10px] bg-[rgba(243,112,33,0.15)] text-[#F37021] grid place-items-center">
        <svg className="w-[18px] h-[18px] fill-current" viewBox="0 0 24 24">
          {icon}
        </svg>
      </span>
      <div>
        <h3 className="text-[15px] font-bold m-0 text-[#1A365D]">{title}</h3>
        <p className="text-xs text-[#999999] m-0">{subtitle}</p>
      </div>
    </div>
  );
}
