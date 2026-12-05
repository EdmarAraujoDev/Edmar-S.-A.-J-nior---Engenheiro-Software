import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PortfolioProvider, usePortfolio } from '@/context/PortfolioContext';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { AboutPage } from '@/pages/AboutPage';
import { TrajectoryPage } from '@/pages/TrajectoryPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ExperiencesPage } from '@/pages/ExperiencesPage';
import { TechnologiesPage } from '@/pages/TechnologiesPage';
import { CoursesPage } from '@/pages/CoursesPage';
import { CareerRoadmapPage } from '@/pages/CareerRoadmapPage';
import { DeveloperWorkspacePage } from '@/pages/DeveloperWorkspacePage';
import { AchievementsPage } from '@/pages/AchievementsPage';
import { ContactPage } from '@/pages/ContactPage';
import { AdminPage } from '@/pages/AdminPage';
import { Button } from '@/components/ui/Primitives';

const AppRoutes: React.FC = () => {
  const { loading, error, refresh } = usePortfolio();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060A12] text-slate-300">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <p className="mt-3 font-mono text-xs text-slate-400">Carregando arquitetura do portfólio...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060A12] px-4 text-center">
        <p className="text-base font-semibold text-rose-300">Não foi possível conectar ao servidor</p>
        <p className="mt-1 max-w-md text-xs text-slate-400">{error}</p>
        <Button className="mt-4" onClick={() => void refresh()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/sobre" element={<AboutPage />} />
        <Route path="/trajetoria" element={<TrajectoryPage />} />
        <Route path="/projetos" element={<ProjectsPage />} />
        <Route path="/experiencias" element={<ExperiencesPage />} />
        <Route path="/tecnologias" element={<TechnologiesPage />} />
        <Route path="/cursos" element={<CoursesPage />} />
        <Route path="/roadmap" element={<CareerRoadmapPage />} />
        <Route path="/workspace" element={<DeveloperWorkspacePage />} />
        <Route path="/conquistas" element={<AchievementsPage />} />
        <Route path="/contato" element={<ContactPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <PortfolioProvider>
        <AppRoutes />
      </PortfolioProvider>
    </BrowserRouter>
  );
};

export default App;
