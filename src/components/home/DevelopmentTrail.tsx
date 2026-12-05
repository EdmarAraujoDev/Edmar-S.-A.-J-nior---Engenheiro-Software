import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Clock, Compass, Sparkles, Target } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Modal } from '@/components/ui/Primitives';
import type { RoadmapObjective } from '@/types/portfolio';

type TrailState = 'concluido' | 'em_andamento' | 'futuro';

interface TrailStage {
  id: string;
  marker: string;
  title: string;
  subtitle: string;
  state: TrailState;
  stateLabel: string;
  description: string;
  items: { text: string; status: 'concluido' | 'em_progresso' | 'planejado' }[];
  targetRoute: string;
  targetLabel: string;
}

const STATE_STYLES: Record<
  TrailState,
  {
    node: string;
    card: string;
    badge: 'emerald' | 'blue' | 'amber';
    badgeClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  concluido: {
    node: 'border-emerald-400 bg-emerald-500/25 text-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.45)]',
    card: 'border-emerald-500/35 hover:border-emerald-400/70',
    badge: 'emerald',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    icon: CheckCircle2,
  },
  em_andamento: {
    node: 'border-blue-400 bg-blue-500/25 text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.5)]',
    card: 'border-blue-500/40 hover:border-cyan-400/70',
    badge: 'blue',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
    icon: Clock,
  },
  futuro: {
    node: 'border-violet-400 bg-violet-500/20 text-violet-300 shadow-[0_0_18px_rgba(139,92,246,0.35)]',
    card: 'border-violet-500/35 hover:border-fuchsia-400/60',
    badge: 'amber',
    badgeClass: 'bg-violet-500/15 text-violet-200 border-violet-500/40',
    icon: Sparkles,
  },
};

const OBJECTIVE_STATUS_LABEL: Record<RoadmapObjective['status'], string> = {
  concluido: 'Concluído',
  em_progresso: 'Em progresso',
  planejado: 'Planejado',
};

export const DevelopmentTrail: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedStage, setSelectedStage] = useState<TrailStage | null>(null);

  const stages = useMemo<TrailStage[]>(() => {
    if (!data) return [];

    const completedEdu = data.education.filter((e) => e.status === 'Concluído');
    const activeEdu = data.education.filter((e) => e.status !== 'Concluído');

    const baseStages: TrailStage[] = [
      {
        id: 'trail-base-tecnica',
        marker: 'Base & Início',
        title: 'Eletrotécnica, CLPs & Trajetória Multidisciplinar',
        subtitle: 'SENAI · Instituto Monitor · Escolha Ideal · Construção Civil',
        state: 'concluido',
        stateLabel: 'Concluído',
        description:
          'Primeiro contato com lógica e programação via CLPs no Técnico em Eletrotécnica (SENAI), seguido pela base sólida em gestão, negociação, contratos e otimização de processos no setor imobiliário e na construção civil.',
        items: [
          ...completedEdu.map((e) => ({
            text: `${e.institution} — ${e.course}`,
            status: 'concluido' as const,
          })),
          ...data.achievements
            .filter((a) => a.isCompleted)
            .map((a) => ({
              text: a.title,
              status: 'concluido' as const,
            })),
        ],
        targetRoute: '/experiencias',
        targetLabel: 'Ver Experiências & Formação',
      },
    ];

    if (activeEdu.length > 0) {
      baseStages.push({
        id: 'trail-graduacao',
        marker: '2022–2027',
        title: activeEdu[0].course,
        subtitle: `${activeEdu[0].institution} · Previsão ${activeEdu[0].expectedEnd || 'Julho de 2027'}`,
        state: 'em_andamento',
        stateLabel: 'Em andamento',
        description: activeEdu[0].description,
        items: activeEdu[0].highlights.map((h) => ({
          text: h,
          status: 'em_progresso' as const,
        })),
        targetRoute: '/trajetoria',
        targetLabel: 'Ver Formação Acadêmica',
      });
    }

    const roadmapStages: TrailStage[] = data.roadmapPhases.map((phase) => {
      const state: TrailState =
        phase.status === 'Concluído'
          ? 'concluido'
          : phase.status === 'Em andamento'
          ? 'em_andamento'
          : 'futuro';
      const stateLabel =
        state === 'concluido'
          ? 'Concluído'
          : state === 'em_andamento'
          ? 'Em andamento'
          : 'Meta Futura';

      return {
        id: phase.id,
        marker: phase.yearLabel,
        title: phase.title,
        subtitle: phase.phaseSubtitle,
        state,
        stateLabel,
        description: phase.description,
        items: phase.objectives.map((o) => ({
          text: o.text,
          status: o.status,
        })),
        targetRoute: '/roadmap',
        targetLabel: 'Abrir Career Roadmap completo',
      };
    });

    return [...baseStages, ...roadmapStages];
  }, [data]);

  if (!data) return null;

  return (
    <section aria-label="Trilha de desenvolvimento profissional" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="zero-g-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-300">
            <Compass className="h-3.5 w-3.5 text-cyan-400" />
            Trilha de Desenvolvimento
          </p>
          <h2 className="zero-g-1 mt-1 text-xl font-semibold text-cosmic-gradient sm:text-2xl">
            Linha do Tempo de Evolução
          </h2>
        </div>

        {/* Clear Visual Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            Concluído
          </span>
          <span className="inline-flex items-center gap-1.5 text-blue-300">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]" />
            Em andamento
          </span>
          <span className="inline-flex items-center gap-1.5 text-violet-300">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
            Futuro / Planejado
          </span>
        </div>
      </div>

      {/* Visual Timeline */}
      <div className="relative rounded-3xl border border-slate-800/70 bg-[#070B1A]/45 p-5 backdrop-blur-md sm:p-7">
        {/* Horizontal gradient track on large screens */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stages.map((stage, index) => {
            const style = STATE_STYLES[stage.state];
            const Icon = style.icon;
            const floatClass =
              index % 4 === 0
                ? 'zero-g-1'
                : index % 4 === 1
                ? 'zero-g-2'
                : index % 4 === 2
                ? 'zero-g-3'
                : 'zero-g-4';

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedStage(stage)}
                className={`group flex flex-col justify-between rounded-2xl border bg-[#090F22]/80 p-4 text-left backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 ${style.card}`}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full border ${style.node}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${style.badgeClass}`}
                    >
                      {stage.stateLabel}
                    </span>
                  </div>

                  <p className="font-mono text-xs font-semibold text-cyan-300">{stage.marker}</p>
                  <h3 className={`${floatClass} mt-1 text-sm font-semibold text-white group-hover:text-cyan-100`}>
                    {stage.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{stage.subtitle}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
                  <span className="font-mono">{stage.items.length} tópico(s)</span>
                  <span className="text-cyan-400 group-hover:text-cyan-300">Ver etapa →</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Details Modal */}
      <Modal
        open={Boolean(selectedStage)}
        onClose={() => setSelectedStage(null)}
        title={selectedStage ? `${selectedStage.marker} — ${selectedStage.title}` : ''}
        subtitle={selectedStage?.subtitle}
        maxWidth="max-w-2xl"
      >
        {selectedStage && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                  STATE_STYLES[selectedStage.state].badgeClass
                }`}
              >
                {selectedStage.stateLabel}
              </span>
              {selectedStage.state === 'futuro' && (
                <span className="text-xs text-slate-400">
                  Etapa planejada para o futuro (não marcada como concluída)
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-slate-300">{selectedStage.description}</p>

            {selectedStage.items.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-slate-400">
                  <Target className="h-3.5 w-3.5 text-cyan-400" />
                  Objetivos e marcos desta etapa
                </p>
                <div className="space-y-2">
                  {selectedStage.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#060A16] p-3"
                    >
                      <div className="flex items-start gap-2.5">
                        {item.status === 'concluido' ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : item.status === 'em_progresso' ? (
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                        )}
                        <span className="text-xs leading-relaxed text-slate-200 sm:text-sm">{item.text}</span>
                      </div>
                      <Badge
                        tone={
                          item.status === 'concluido'
                            ? 'emerald'
                            : item.status === 'em_progresso'
                            ? 'blue'
                            : 'slate'
                        }
                        className="shrink-0"
                      >
                        {OBJECTIVE_STATUS_LABEL[item.status]}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end border-t border-slate-800 pt-3">
              <Link
                to={selectedStage.targetRoute}
                onClick={() => setSelectedStage(null)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                {selectedStage.targetLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};
