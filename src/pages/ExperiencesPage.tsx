import React from 'react';
import { Briefcase, Calendar, CheckCircle2, Sparkles } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, SectionHeader } from '@/components/ui/Primitives';

export const ExperiencesPage: React.FC = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const { experiences } = data;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Timeline Profissional"
        title="Experiências Profissionais"
        description="Como minha vivência em negócios, gestão de obras, relacionamento com clientes e desenvolvimento independente contribui diretamente para minha atuação em Engenharia de Software."
      />

      <div className="relative space-y-6 before:absolute before:left-5 before:top-2 before:bottom-2 before:hidden before:w-px before:bg-slate-800 md:before:block">
        {experiences.map((exp, idx) => (
          <div key={exp.id} className="relative md:pl-14">
            <div className="absolute left-2.5 top-6 hidden h-5 w-5 items-center justify-center rounded-full border border-blue-500/50 bg-[#060A12] text-blue-400 md:flex">
              <span className="h-2 w-2 rounded-full bg-blue-400" />
            </div>

            <Card className="p-6">
              <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">0{idx + 1}</span>
                    <Badge
                      tone={
                        exp.employmentType.toLowerCase().includes('freelancer') ? 'cyan' : 'blue'
                      }
                    >
                      {exp.employmentType}
                    </Badge>
                    {exp.isCurrent && <Badge tone="emerald">Em andamento</Badge>}
                  </div>
                  <h2 className="mt-2 text-xl font-semibold text-white">{exp.organization}</h2>
                  <p className="text-sm font-medium text-blue-400">{exp.role}</p>
                </div>

                {(exp.startPeriod || exp.endPeriod) && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#060A12] px-3 py-1.5 font-mono text-xs text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-blue-400" />
                    <span>
                      {exp.startPeriod}
                      {exp.endPeriod ? ` — ${exp.endPeriod}` : ''}
                    </span>
                  </div>
                )}
              </div>

              {exp.summary && <p className="mt-4 text-sm leading-relaxed text-slate-300">{exp.summary}</p>}

              <div className="mt-5 grid gap-5 lg:grid-cols-2">
                {exp.activities.length > 0 && (
                  <div className="rounded-xl border border-slate-800/80 bg-[#060A12] p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                      <Briefcase className="h-3.5 w-3.5 text-blue-400" />
                      Principais atividades
                    </h3>
                    <ul className="space-y-2 text-sm text-slate-400">
                      {exp.activities.map((act, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-4">
                  {exp.skills.length > 0 && (
                    <div className="rounded-xl border border-slate-800/80 bg-[#060A12] p-4">
                      <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                        Competências desenvolvidas
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {exp.skills.map((skill) => (
                          <Badge key={skill} tone="slate">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {exp.techImpact && (
                    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                      <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Contribuição para atuação em tecnologia
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">{exp.techImpact}</p>
                    </div>
                  )}

                  {exp.relatedTechs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 font-mono text-[11px] text-slate-500">Tecnologias:</span>
                      {exp.relatedTechs.map((tech) => (
                        <Badge key={tech} tone="blue">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};
