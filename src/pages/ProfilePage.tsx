import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProfile } from '../api/registration.api';
import { useSession } from '../hooks/useSession';

type TabType = 'info' | 'surveys';

function formatValue(value: any): string {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value || 'N/A');
}

export default function ProfilePage() {
  const session = useSession();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [selectedSurveyId, setSelectedSurveyId] = useState<number | null>(null);

  const attendeeProgress = profileData?.attendee?.surveyProgress ?? 0;

  useEffect(() => {
    // documentNumber está garantizado por AuthGuard
    getProfile(session.documentNumber!)
      .then((data) => {
        setProfileData(data);
        setIsLoading(false);
      })
      .catch(() => navigate('/access'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function toggleSurvey(id: number) {
    setSelectedSurveyId((prev) => (prev === id ? null : id));
  }

  if (isLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-[#F37021] border-t-transparent rounded-full animate-spin" />
        <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">Cargando Perfil...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1000px] mx-auto flex flex-col gap-8 pb-10 animate-float-in">
      {/* Header */}
      <div className="flex justify-between items-center px-1">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Mi Perfil</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gestiona tu información y encuestas</p>
        </div>
        <button
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-500 font-bold text-[11px] uppercase tracking-widest hover:bg-red-50 hover:text-red-500 transition-all duration-300"
          onClick={() => navigate('/access')}
        >
          <span>Salir</span>
          <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>

      {/* Progress Card */}
      <div className="bg-white rounded-[24px] p-6 md:p-8 shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-center gap-5 min-w-max relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-[#FFF3EC] flex items-center justify-center text-[#F37021] shadow-sm group-hover:shadow-lg group-hover:shadow-orange-500/20 group-hover:scale-105 transition-all duration-300">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest leading-tight">Progreso General</span>
            <span className="text-4xl font-black text-slate-900 leading-none tracking-tight">{attendeeProgress}%</span>
          </div>
        </div>
        <div className="flex-1 w-full pl-0 md:pl-8 border-l-0 md:border-l border-slate-100 relative z-10">
          <div className="flex justify-between items-end mb-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nivel de Completitud</span>
            <span className="text-[10px] font-bold text-[#F37021] uppercase tracking-wider bg-[#FFF3EC] px-2 py-0.5 rounded-md">En curso</span>
          </div>
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-[#F37021] rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(243,112,33,0.4)]"
              style={{ width: `${attendeeProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-8 border-b border-slate-200 px-2">
        {(['info', 'surveys'] as TabType[]).map((tab) => (
          <button
            key={tab}
            className={`pb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-[#F37021]' : 'text-slate-400'}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'info' ? (
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            )}
            {tab === 'info' ? 'Mi Información' : (
              <>
                Mis Encuestas
                <span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[10px] font-bold ml-1">
                  {profileData?.completedSurveys?.length ?? 0}
                </span>
              </>
            )}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#F37021] rounded-t-sm" />
            )}
          </button>
        ))}
        <button className="pb-3 flex items-center gap-2 text-[12px] font-bold uppercase tracking-widest text-slate-300 cursor-not-allowed">
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
            <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
          </svg>
          Actividad
        </button>
      </div>

      {/* Info Tab */}
      {activeTab === 'info' && (
        <div className="flex flex-col gap-8 animate-float-in">
          {/* Datos Personales */}
          <div className="bg-white rounded-[24px] p-8 shadow-[0_2px_15px_rgb(0,0,0,0.04)] border border-slate-100 relative overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-[17px] font-bold text-slate-900 m-0 leading-tight">Datos Personales</h2>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Información básica del perfil</span>
                </div>
              </div>
              <button className="group flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF3EC] text-[#F37021] text-[10px] font-black uppercase tracking-widest hover:bg-[#F37021] hover:text-white transition-all duration-300">
                <span>Editar</span>
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Nombres', value: `${profileData?.registration?.firstName || ''} ${profileData?.registration?.middleName || ''}`.trim() },
                { label: 'Apellidos', value: profileData?.registration?.lastName },
                { label: 'Nacionalidad', value: profileData?.registration?.nationality },
                { label: 'Edad / Género', value: `${profileData?.registration?.age} años | ${profileData?.registration?.gender || ''}` },
              ].map((field) => (
                <div key={field.label} className="group/field flex flex-col gap-2">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest pl-1 group-hover/field:text-[#F37021] transition-colors">
                    {field.label}
                  </label>
                  <div className="bg-slate-50 border border-slate-100 group-hover/field:border-[#F37021]/30 group-hover/field:bg-white group-hover/field:shadow-[0_4px_15px_rgb(0,0,0,0.03)] rounded-xl px-4 py-3.5 text-sm font-bold text-slate-800 transition-all duration-300">
                    {field.value || 'N/A'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contacto */}
          <div className="bg-white rounded-[24px] p-8 shadow-[0_2px_15px_rgb(0,0,0,0.04)] border border-slate-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-[17px] font-bold text-slate-900 m-0 leading-tight">Información de Contacto</h2>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Canales de comunicación</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { icon: <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />, label: 'Teléfono Móvil', value: profileData?.registration?.phonePrimary },
                { icon: <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />, label: 'Correo Electrónico', value: profileData?.registration?.email || 'N/A' },
              ].map((item) => (
                <div key={item.label} className="group bg-slate-50/50 hover:bg-white rounded-2xl p-6 flex items-center gap-5 border border-slate-100 hover:border-[#F37021]/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 cursor-default">
                  <div className="w-12 h-12 bg-[#FFF3EC] rounded-xl flex items-center justify-center text-[#F37021] group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-orange-500/20 transition-all duration-300">
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">{item.icon}</svg>
                  </div>
                  <div>
                    <div className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mb-1 group-hover:text-[#F37021] transition-colors">
                      {item.label}
                    </div>
                    <div className="text-xl font-black text-slate-800 tracking-tight break-all">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Business */}
          <div className="relative rounded-[28px] p-8 md:p-10 text-white overflow-hidden shadow-2xl bg-[#0F1F3D]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#1A365D] via-[#0F1F3D] to-[#0F1F3D] opacity-60" />
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <span className="inline-block bg-[#F37021] text-[#ffffff] text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-[0_0_15px_rgba(243,112,33,0.4)]">
                  Negocio Principal
                </span>
              </div>
              <div className="flex flex-col lg:flex-row justify-between lg:items-end gap-10">
                <div className="flex flex-col gap-3">
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
                    {profileData?.registration?.ventureName}
                  </h1>
                  <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
                    <svg className="w-4 h-4 fill-current text-[#F37021]" viewBox="0 0 24 24">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                    {profileData?.registration?.address}
                  </div>
                </div>
                <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-2xl p-6 w-full max-w-sm">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-white/60">Perfil del Negocio</span>
                    <span className="text-2xl font-black text-[#F37021] drop-shadow-[0_0_8px_rgba(243,112,33,0.5)]">75%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden mb-4">
                    <div className="h-full bg-[#F37021] w-[75%] rounded-full shadow-[0_0_12px_#F37021]" />
                  </div>
                  <p className="text-[10px] text-white/50 leading-relaxed font-medium">
                    Completa la información restante de tu negocio para acceder a todos los beneficios de Fundejar.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center pt-4">
            <p className="text-[10px] font-bold text-slate-400">© 2026 Fundejar - Plataforma de Gestión de Usuarios. Todos los derechos reservados.</p>
          </div>
        </div>
      )}

      {/* Surveys Tab */}
      {activeTab === 'surveys' && (
        <div className="flex flex-col gap-4 animate-float-in">
          {(profileData?.completedSurveys?.length ?? 0) === 0 ? (
            <div className="py-20 text-center bg-white rounded-[24px] border border-slate-100 border-dashed">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="text-sm font-bold text-slate-400">No hay encuestas completadas aún.</p>
            </div>
          ) : (
            profileData.completedSurveys.map((survey: any) => {
              const isOpen = selectedSurveyId === survey.id;
              return (
                <div
                  key={survey.id}
                  className="bg-white rounded-[24px] p-6 shadow-[0_2px_15px_rgb(0,0,0,0.04)] border border-slate-100 hover:border-[#F37021]/30 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 cursor-pointer group relative overflow-hidden"
                  onClick={() => toggleSurvey(survey.id)}
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#F37021] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="flex justify-between items-center relative z-10">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-[#FFF3EC] rounded-2xl flex items-center justify-center text-[#F37021] group-hover:bg-[#F37021] group-hover:text-white transition-all shadow-sm group-hover:shadow-lg group-hover:shadow-orange-500/20 group-hover:scale-110 duration-300">
                        <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
                          <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                        </svg>
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="text-[17px] font-bold text-slate-900 leading-tight group-hover:text-[#F37021] transition-colors">
                          {survey.survey?.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider group-hover:bg-[#FFF3EC] group-hover:text-[#ffffff] transition-colors">
                            Completada
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            {survey.updatedAt ? new Date(survey.updatedAt).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' }) : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-50 group-hover:bg-[#FFF3EC] transition-colors">
                      <svg
                        className={`w-5 h-5 text-slate-400 group-hover:text-[#F37021] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-8 pt-8 border-t border-slate-100 animate-float-in">
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F37021]" />
                        Respuestas Registradas
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(survey.answers || {}).map(([key, val]) => (
                          <div key={key} className="group/item bg-slate-50 hover:bg-white rounded-xl p-5 border border-slate-100 hover:border-slate-200 hover:shadow-[0_4px_20px_rgb(0,0,0,0.03)] transition-all duration-300">
                            <div className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 group-hover/item:text-[#F37021] transition-colors line-clamp-1" title={key}>
                              {key}
                            </div>
                            <div className="text-[15px] font-bold text-slate-800 leading-relaxed">
                              {formatValue(val)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
