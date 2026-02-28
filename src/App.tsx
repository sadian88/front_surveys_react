import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SessionProvider } from './context/SessionContext';
import { SurveyFlowProvider } from './context/SurveyFlowContext';
import { AuthGuard } from './guards/AuthGuard';
import { SurveyGuard } from './guards/SurveyGuard';
import AccessPage from './pages/AccessPage';
import AssistantPage from './pages/AssistantPage';
import NfcPage from './pages/NfcPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import SuccessPage from './pages/SuccessPage';
import SummaryPage from './pages/SummaryPage';
import SurveyPage from './pages/SurveyPage';

export default function App() {
  return (
    <SessionProvider>
      <SurveyFlowProvider>
        <BrowserRouter>
          <div className="min-h-screen flex items-start justify-center p-4 pt-10">
            <Routes>
              <Route path="/" element={<Navigate to="/access" replace />} />
              <Route path="/access" element={<AccessPage />} />

              {/* Todas las rutas protegidas: requieren documentNumber en sesión */}
              <Route element={<AuthGuard />}>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/register/:id" element={<RegisterPage />} />
                <Route path="/nfc" element={<NfcPage />} />
                <Route path="/assistant" element={<AssistantPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/summary" element={<SummaryPage />} />
                <Route path="/success" element={<SuccessPage />} />

                {/* /survey requiere además validación de registro activo via API */}
                <Route element={<SurveyGuard />}>
                  <Route path="/survey" element={<SurveyPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/access" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </SurveyFlowProvider>
    </SessionProvider>
  );
}
