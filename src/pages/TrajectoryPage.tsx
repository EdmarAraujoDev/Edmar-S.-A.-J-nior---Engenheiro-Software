import React from 'react';
import { Calendar, CheckCircle2, Cpu, GraduationCap, Layers } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, getStatusTone, SectionHeader } from '@/components/ui/Primitives';
import { TechIcon } from '@/components/ui/TechIcon';

export const TrajectoryPage: React.FC = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const { education, pillars } = data;

  return (
    <div className="space-y-10">
      <SectionHeader
        eyebrow="Trajetória Educacional & Desenvolvimento"
        title="Trajetória, Formação Acadêmica e Pilares"
        description="Base acadêmica em Engenharia de Software, formação técnica que originou meu contato com programação e os cinco pilares que orientam minha evolução."
      />

      {/* Academic Education Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-blue-400" />
          <h2 className="text-xl font-semibold text-white">Formação Acadêmica</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {education.map((edu) => (
            <Card key={edu.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="slate">{edu.level}</Badge>
                  <Badge tone={getStatusTone(edu.status)}>{edu.status}</Badge>
                </div>

                <h3 className="text-base font-semibold text-white">{edu.course}</h3>
                <p className="mt-1 text-sm font-medium text-blue-400">{edu.institution}</p>

                {(edu.startPeriod || edu.endPeriod || edu.expectedEnd) && (
                  <div className="mt-3 flex items-center gap-1.5 font-mono text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    <span>
                      {edu.startPeriod}
                      {edu.endPeriod ? ` a ${edu.endPeriod}` : ''}
                    </span>
                  </div>
                )}

                {edu.expectedEnd && (
                  <p className="mt-1 text-xs text-emerald-300/90">
                    Previsão de conclusão: {edu.expectedEnd}
                  </p>
                )}

                {edu.description && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{edu.description}</p>
                )}
              </div>

              {edu.highlights.length > 0 && (
                <div className="mt-4 border-t border-slate-800/80 pt-3">
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {edu.highlights.map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* 5 Development Pillars Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-blue-400" />
          <div>
            <h2 className="text-xl font-semibold text-white">Cinco Pilares de Desenvolvimento</h2>
            <p className="text-xs text-slate-400">
              Áreas estruturantes editáveis pelo painel administrativo com objetivos, atividades e acompanhamento.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {pillars.map((pillar, idx) => (
            <Card key={pillar.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                      <TechIcon iconKey={pillar.iconKey} className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-xs text-slate-500">0{idx + 1}</span>
                  </div>
                  <Badge tone={getStatusTone(pillar.status)}>{pillar.status}</Badge>
                </div>

                <h3 className="text-lg font-semibold text-white">{pillar.title}</h3>
                {pillar.subtitle && <p className="text-xs text-blue-400">{pillar.subtitle}</p>}
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{pillar.description}</p>

                {pillar.objectives.length > 0 && (
                  <div className="mt-4 space-y-1.5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Objetivos</p>
                    {pillar.objectives.map((obj, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                        <span>{obj}</span>
                      </div>
                    ))}
                  </div>
                )}

                {pillar.activities.length > 0 && (
                  <div className="mt-4 space-y-1.5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Atividades</p>
                    {pillar.activities.map((act, i) => (
                      <p key={i} className="text-xs text-slate-400">
                        • {act}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {pillar.progressNote && (
                <div className="mt-4 rounded-lg border border-slate-800 bg-[#060A12] px-3 py-2 text-xs text-slate-400">
                  {pillar.progressNote}
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
