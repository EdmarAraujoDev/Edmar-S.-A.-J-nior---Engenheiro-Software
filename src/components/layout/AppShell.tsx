import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  KanbanSquare,
  LayoutDashboard,
  Linkedin,
  Lock,
  Mail,
  Menu,
  ShieldCheck,
  Terminal,
  User,
  X,
  AlertCircle,
  Info,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { ptBR } from '@/i18n/ptBR';
import { UniverseBackground } from '@/components/universe/UniverseBackground';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: ptBR.nav.home, icon: LayoutDashboard },
  { to: '/sobre', label: ptBR.nav.about, icon: User },
  { to: '/trajetoria', label: ptBR.nav.trajectory, icon: GraduationCap },
  { to: '/projetos', label: ptBR.nav.projects, icon: FolderGit2 },
  { to: '/experiencias', label: ptBR.nav.experiences, icon: Briefcase },
  { to: '/tecnologias', label: ptBR.nav.technologies, icon: Cpu },
  { to: '/cursos', label: ptBR.nav.courses, icon: BookOpen },
  { to: '/roadmap', label: ptBR.nav.roadmap, icon: Compass },
  { to: '/workspace', label: ptBR.nav.workspace, icon: KanbanSquare },
  { to: '/conquistas', label: ptBR.nav.achievements, icon: Award },
  { to: '/contato', label: ptBR.nav.contact, icon: Mail },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, isAuthenticated, toasts, dismissToast } = usePortfolio();
  const profile = data?.profile;

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="space-y-1" aria-label="Navegação principal">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'border border-cyan-400/35 bg-gradient-to-r from-blue-500/15 via-violet-500/10 to-fuchsia-500/10 text-cyan-200 shadow-sm shadow-blue-950/40'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-100'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="relative min-h-screen bg-transparent text-slate-100">
      <UniverseBackground />

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-800/70 bg-[#060A18]/75 backdrop-blur-xl lg:flex">
        <div className="border-b border-slate-800/70 px-5 py-5">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-blue-500/20 via-violet-500/20 to-fuchsia-500/20 text-cyan-300 transition group-hover:border-cyan-300/60">
              <Terminal className="h-5 w-5" />
            </div>
            <div className="zero-g-3 min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {profile?.displayName || 'Edmar Araújo'}
              </p>
              <p className="truncate font-mono text-[11px] text-cyan-300/90">Software Engineering</p>
            </div>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavLinks()}</div>

        <div className="space-y-3 border-t border-slate-800/80 p-4">
          {/* Quick Links */}
          <div className="flex items-center gap-2">
            {profile?.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D131F] px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>
            )}
            {profile?.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D131F] px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
              >
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            )}
          </div>

          {profile?.resumeUrl ? (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              download={profile.resumeFileName || 'Curriculo-Edmar-Araujo.pdf'}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-300 transition hover:bg-blue-500/20"
            >
              <Download className="h-3.5 w-3.5" />
              {ptBR.labels.downloadResume}
            </a>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-800 px-3 py-2 text-center text-[11px] text-slate-500">
              {ptBR.labels.resumePending}
            </div>
          )}

          <Link
            to="/admin"
            className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition ${
              isAuthenticated
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                : 'border-slate-800 bg-[#0D131F] text-slate-300 hover:border-blue-500/40 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2">
              {isAuthenticated ? <ShieldCheck className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              {ptBR.nav.admin}
            </span>
            <span className="font-mono text-[10px] opacity-80">{isAuthenticated ? 'ATIVO' : 'LOGIN'}</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/70 bg-[#060A18]/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">{profile?.displayName || 'Edmar Araújo'}</p>
            <p className="font-mono text-[10px] text-blue-400">Engenharia de Software</p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="rounded-lg border border-slate-800 bg-[#0D131F] px-2.5 py-1.5 text-xs text-slate-300"
          >
            Admin
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Abrir menu"
            className="rounded-lg border border-slate-800 bg-[#0D131F] p-2 text-slate-200"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-72 flex-col border-r border-slate-800 bg-[#090E18] p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-400">
                Navegação
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavLinks(() => setMobileOpen(false))}</div>
            <div className="mt-4 border-t border-slate-800 pt-3 flex items-center gap-2">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-800 py-1.5 text-xs text-slate-300"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-800 py-1.5 text-xs text-slate-300"
                >
                  LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 lg:pl-64">
        <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-slate-800/70 px-6 py-6 text-center text-xs text-slate-500 lg:pl-10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <p>
              {profile?.fullName || 'Edmar Souza Araújo Junior'} · {profile?.location || 'Contagem – MG, Brasil'}
            </p>
            <p className="font-mono text-[11px] text-slate-500">
              Dark Engineering Portfolio · Persistência real &amp; Evolução contínua
            </p>
          </div>
        </footer>
      </div>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs shadow-xl backdrop-blur-md ${
                toast.type === 'success'
                  ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
                  : toast.type === 'error'
                  ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
                  : 'border-blue-500/40 bg-slate-900/95 text-slate-100'
              }`}
            >
              {toast.type === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />}
              {toast.type === 'error' && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />}
              {toast.type === 'info' && <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />}
              <span className="flex-1 leading-relaxed">{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
