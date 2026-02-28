import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { validateAccess } from '../api/registration.api';

export function SurveyGuard() {
  const session = useSession();
  const [status, setStatus] = useState<'checking' | 'ok' | 'denied'>('checking');

  useEffect(() => {
    const doc = session.documentNumber;
    if (!doc) {
      setStatus('denied');
      return;
    }

    validateAccess(doc, 'CEDULA')
      .then((res) => {
        if (!res.registered || !res.canContinue) {
          setStatus('denied');
          return;
        }
        if (res.attendeeId) {
          session.setSession(String(res.attendeeId), session.token ?? '');
        }
        setStatus('ok');
      })
      .catch(() => setStatus('denied'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'checking') {
    return (
      <div className="w-full flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-[#F37021] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/access" replace />;
  }

  return <Outlet />;
}
