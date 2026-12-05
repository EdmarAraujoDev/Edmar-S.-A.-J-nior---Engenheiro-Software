import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KanbanSquare, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Button, Card, inputClass, InputLabel, SectionHeader } from '@/components/ui/Primitives';
import { MediaAndSecuritySection, ProfileAdminSection } from '@/components/admin/ProfileAndMediaAdmin';
import { PortfolioCrudAdmin } from '@/components/admin/PortfolioCrudAdmin';

type AdminTab =
  | 'profile'
  | 'education'
  | 'experiences'
  | 'projects'
  | 'technologies'
  | 'courses'
  | 'roadmap'
  | 'pillars'
  | 'achievements'
  | 'media';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'profile', label: 'Perfil & Currículo' },
  { id: 'education', label: 'Formação' },
  { id: 'experiences', label: 'Experiências' },
  { id: 'projects', label: 'Projetos' },
  { id: 'technologies', label: 'Tecnologias' },
  { id: 'courses', label: 'Cursos' },
  { id: 'roadmap', label: 'Career Roadmap' },
  { id: 'pillars', label: 'Pilares' },
  { id: 'achievements', label: 'Conquistas' },
  { id: 'media', label: 'Mídia & Segurança' },
];

export const AdminPage: React.FC = () => {
  const { isAuthenticated, user, login, logout, notify } = usePortfolio();
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [username, setUsername] = useState('edmar');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(username, password);
      setPassword('');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Falha na autenticação.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md py-12">
        <Card className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">Painel Administrativo</h1>
              <p className="text-xs text-slate-400">Área protegida para gerenciamento do portfólio</p>
            </div>
          </div>

          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <InputLabel label="Usuário">
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputClass}
              />
            </InputLabel>

            <InputLabel label="Senha">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha administrativa"
                className={inputClass}
              />
            </InputLabel>

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Autenticando...' : 'Entrar no Painel'}
            </Button>
          </form>

          <p className="mt-4 text-center text-[11px] text-slate-500">
            As credenciais padrão de ambiente local estão configuradas via variáveis de ambiente (`.env`).
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Administração do Portfólio"
        title="Painel Administrativo"
        description={`Sessão ativa como "${user?.username}". Todas as alterações são salvas e persistidas imediatamente no banco de dados.`}
        action={
          <div className="flex items-center gap-2">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              <KanbanSquare className="h-3.5 w-3.5 text-blue-400" />
              Gerenciar Tarefas
            </Link>
            <Button variant="secondary" size="sm" onClick={() => void logout()}>
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </Button>
          </div>
        }
      />

      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-2.5 text-xs text-emerald-300">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          Autenticação verificada · Rotas de escrita protegidas por token HttpOnly + validação de schema.
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              activeTab === tab.id
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                : 'border-slate-800 bg-[#0D131F] text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && <ProfileAdminSection />}
      {activeTab === 'media' && <MediaAndSecuritySection />}
      {activeTab !== 'profile' && activeTab !== 'media' && <PortfolioCrudAdmin tab={activeTab} />}
    </div>
  );
};
