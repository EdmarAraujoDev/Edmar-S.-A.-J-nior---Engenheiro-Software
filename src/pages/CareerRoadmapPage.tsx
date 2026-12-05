import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Clock, Compass, KanbanSquare, Lock, Sparkles, Target } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, getStatusTone, SectionHeader } from '@/components/ui/Primitives';
import type { RoadmapObjective, RoadmapPhase } from '@/types/portfolio';

const OBJECTIVE_LABELS: Record<RoadmapObjective['status'], string> = {
  planejado: 'Planejado',
  em_progresso: 'Em progresso',
  concluido: 'Concluído',
};

export const CareerRoadmapPage: React.FC = () => {
  const { data, isAuthenticated, saveEntity } = usePortfolio();
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('all');

  const phases = data?.roadmapPhases || [];
  const tasks = data?.tasks || [];

  const displayedPhases = useMemo(() => {
    if (selectedPhaseId === 'all') return phases;
    return phases.filter((p) => p.id === selectedPhaseId);
  }, [phases, selectedPhaseId]);

  if (!data) return null;

  const totalObjectives = phases.reduce((acc, p) => acc + p.objectives.length, 0);
  const completedObjectives = phases.reduce(
    (acc, p) => acc + p.objectives.filter((o) => o.status === 'concluido').length,
    0
  );
  const inProgressObjectives = phases.reduce(
    (acc, p) => acc + p.objectives.filter((o) => o.status === 'em_progresso').length,
    0
  );

  const cycleObjectiveStatus = async (phase: RoadmapPhase, objectiveId: string) => {
    if (!isAuthenticated) return;
    const order: RoadmapObjective['status'][] = ['planejado', 'em_progresso', 'concluido'];
    const updatedObjectives = phase.objectives.map((obj) => {
      if (obj.id !== objectiveId) return obj;
      const next = order[(order.indexOf(obj.status) + 1) % order.length];
      return { ...obj, status: next };
    });
    await saveEntity('roadmap', { ...phase, objectives: updatedObjectives });
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Evolução Profissional"
        title="Career Roadmap"
        description="Planejamento estratégico da minha evolução na Engenharia de Software — da construção da base técnica em 2026 até a visão de longo prazo em 2030+. Metas futuras são apresentadas claramente como planejamento."
        action={
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            {isAuthenticated ? 'Editar fases no Painel Admin' : 'Entrar no Admin para editar'}
          </Link>
        }
      />

      {/* Summary Bar */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-slate-400">Fases mapeadas</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-white">{phases.length}</p>
          <p className="mt-1 text-[11px] text-slate-500">2026 até 2030+</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-400">Objetivos em progresso</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-blue-400">{inProgressObjectives}</p>
          <p className="mt-1 text-[11px] text-slate-500">Foco ativo atual</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-400">Objetivos concluídos</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-400">
            {completedObjectives}/{totalObjectives}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Calculado a partir dos registros reais</p>
        </Card>
      </div>

      {/* Interactive Year Selector */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0A101D] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-blue-400">
            <Compass className="h-4 w-4" />
            Linha do Tempo Interativa
          </p>
          {!isAuthenticated && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <Lock className="h-3 w-3" />
              Modo visualização · Autentique-se no Admin para atualizar status dos objetivos
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedPhaseId('all')}
            className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
              selectedPhaseId === 'all'
                ? 'border-blue-500/50 bg-blue-600/20 text-blue-200'
                : 'border-slate-800 bg-[#060A12] text-slate-400 hover:text-slate-200'
            }`}
          >
            Todas as fases
          </button>
          {phases.map((phase) => (
            <button
              key={phase.id}
              type="button"
              onClick={() => setSelectedPhaseId(phase.id)}
              className={`rounded-xl border px-3.5 py-2 text-left transition ${
                selectedPhaseId === phase.id
                  ? 'border-blue-500/50 bg-blue-600/20 text-white'
                  : 'border-slate-800 bg-[#060A12] text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="block font-mono text-xs font-semibold text-blue-400">{phase.yearLabel}</span>
              <span className="block text-xs">{phase.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Phases Timeline */}
      <div className="relative space-y-6 before:absolute before:left-6 before:top-4 before:bottom-4 before:hidden before:w-px before:bg-slate-800 lg:before:block">
        {displayedPhases.map((phase) => {
          const linkedTasks = tasks.filter((t) => t.roadmapPhaseId === phase.id);
          const doneCount = phase.objectives.filter((o) => o.status === 'concluido').length;

          return (
            <div key={phase.id} className="relative lg:pl-16">
              {/* Node */}
              <div
                className={`absolute left-3.5 top-6 hidden h-5 w-5 items-center justify-center rounded-full border lg:flex ${
                  phase.status === 'Em andamento'
                    ? 'border-blue-400 bg-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.4)]'
                    : phase.status === 'Concluído'
                    ? 'border-emerald-400 bg-emerald-500/20'
                    : 'border-slate-700 bg-[#060A12]'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    phase.status === 'Em andamento'
                      ? 'bg-blue-400'
                      : phase.status === 'Concluído'
                      ? 'bg-emerald-400'
                      : 'bg-slate-500'
                  }`}
                />
              </div>

              <Card className="p-6">
                <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-blue-300">
                        {phase.yearLabel}
                      </span>
                      <Badge tone={getStatusTone(phase.status)}>{phase.status}</Badge>
                      {phase.isFuturePlan && (
                        <Badge tone="amber">
                          <Sparkles className="h-3 w-3" />
                          Planejamento futuro
                        </Badge>
                      )}
                    </div>
                    <h2 className="mt-2.5 text-xl font-semibold text-white">
                      {phase.yearLabel} — {phase.title}
                    </h2>
                    {phase.phaseSubtitle && (
                      <p className="mt-0.5 text-sm font-medium text-blue-400">
                        Fase: {phase.phaseSubtitle}
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#060A12] px-3 py-2 text-right font-mono text-xs">
                    <p className="text-slate-400">Objetivos concluídos</p>
                    <p className="mt-0.5 text-sm font-semibold text-white">
                      {doneCount} / {phase.objectives.length}
                    </p>
                  </div>
                </div>

                {phase.description && (
                  <p className="mt-4 text-sm leading-relaxed text-slate-300">{phase.description}</p>
                )}

                {/* Objectives List */}
                <div className="mt-5">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <Target className="h-3.5 w-3.5 text-blue-400" />
                    Objetivos da fase
                  </h3>
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {phase.objectives.map((obj) => (
                      <div
                        key={obj.id}
                        onClick={() => isAuthenticated && void cycleObjectiveStatus(phase, obj.id)}
                        title={isAuthenticated ? 'Clique para alternar status do objetivo' : undefined}
                        className={`flex items-start justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#060A12] p-3.5 transition ${
                          isAuthenticated ? 'cursor-pointer hover:border-blue-500/40' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {obj.status === 'concluido' ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : obj.status === 'em_progresso' ? (
                            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                          )}
                          <span className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                            {obj.text}
                          </span>
                        </div>
                        <Badge tone={getStatusTone(OBJECTIVE_LABELS[obj.status])} className="shrink-0">
                          {OBJECTIVE_LABELS[obj.status]}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Linked Workspace Tasks */}
                {linkedTasks.length > 0 && (
                  <div className="mt-5 border-t border-slate-800/80 pt-4">
                    <div className="mb-2.5 flex items-center justify-between">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <KanbanSquare className="h-3.5 w-3.5 text-blue-400" />
                        Tarefas vinculadas no Developer Workspace ({linkedTasks.length})
                      </p>
                      <Link to="/workspace" className="text-xs text-blue-400 hover:text-blue-300">
                        Gerenciar no Workspace →
                      </Link>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {linkedTasks.map((task) => (
                        <span
                          key={task.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#060A12] px-2.5 py-1 text-xs text-slate-300"
                        >
                          <span>{task.title}</span>
                          <Badge tone={getStatusTone(task.status)}>{task.status}</Badge>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
};
