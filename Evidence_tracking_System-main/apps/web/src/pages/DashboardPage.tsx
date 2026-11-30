import React from 'react';
import { useAuth } from '../context/AuthContext';
import { InvestigatorDashboard } from './dashboards/InvestigatorDashboard';
import { SupervisorDashboard } from './dashboards/SupervisorDashboard';
import { ForensicAnalystDashboard } from './dashboards/ForensicAnalystDashboard';
import { ForensicHeadDashboard } from './dashboards/ForensicHeadDashboard';
import { LegalOfficerDashboard } from './dashboards/LegalOfficerDashboard';
import { JudicialDashboard } from './dashboards/JudicialDashboard';

export const DashboardPage: React.FC = () => {
  const { role } = useAuth();

  switch (role) {
    case 'INVESTIGATOR':
      return <InvestigatorDashboard />;
    case 'SUPERVISING_OFFICER':
      return <SupervisorDashboard />;
    case 'FORENSIC_ANALYST':
      return <ForensicAnalystDashboard />;
    case 'FORENSIC_HEAD':
      return <ForensicHeadDashboard />;
    case 'LEGAL_OFFICER':
      return <LegalOfficerDashboard />;
    case 'COURT_OFFICIAL':
      return <JudicialDashboard />;
    default:
      return <InvestigatorDashboard />;
  }
};
