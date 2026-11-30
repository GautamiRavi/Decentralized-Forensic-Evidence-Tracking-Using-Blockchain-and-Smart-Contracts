import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { AppLayout } from './components/layout/AppLayout';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { CasesPage } from './pages/CasesPage';
import { CreateCasePage } from './pages/CreateCasePage';
import { CaseDetailsPage } from './pages/CaseDetailsPage';
import { EvidencePage } from './pages/EvidencePage';
import { EvidenceRegistrationPage } from './pages/EvidenceRegistrationPage';
import { EvidenceDetailsPage } from './pages/EvidenceDetailsPage';
import { CustodyPage } from './pages/CustodyPage';
import { CustodyTransferPage } from './pages/CustodyTransferPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { VerificationPage } from './pages/VerificationPage';
import { CourtReadinessPage } from './pages/CourtReadinessPage';
import { CourtReportsPage } from './pages/CourtReportsPage';
import { AuditPage } from './pages/AuditPage';
import { RetentionPage } from './pages/RetentionPage';
import { PublicVerificationPage } from './pages/PublicVerificationPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<AuthPage />} />
            <Route path="/public/verify" element={<PublicVerificationPage />} />

            {/* Authenticated Application Routes wrapped in AppLayout */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/cases" element={<CasesPage />} />
              <Route path="/cases/create" element={<CreateCasePage />} />
              <Route path="/cases/:caseId" element={<CaseDetailsPage />} />
              <Route path="/evidence" element={<EvidencePage />} />
              <Route path="/evidence/register" element={<EvidenceRegistrationPage />} />
              <Route path="/evidence/:evidenceId" element={<EvidenceDetailsPage />} />
              <Route path="/custody" element={<CustodyPage />} />
              <Route path="/custody/transfer" element={<CustodyTransferPage />} />
              <Route path="/custody/:transferId" element={<CustodyTransferPage />} />
              <Route path="/approvals" element={<ApprovalsPage />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/verification" element={<VerificationPage />} />
              <Route path="/court-readiness" element={<CourtReadinessPage />} />
              <Route path="/court-reports" element={<CourtReportsPage />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/retention" element={<RetentionPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  );
};

export default App;
