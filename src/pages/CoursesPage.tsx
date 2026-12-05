import React, { useMemo, useState } from 'react';
import { Award, BookOpen, Calendar, ExternalLink, FileCheck2 } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, EmptyState, getStatusTone, SectionHeader } from '@/components/ui/Primitives';

export const CoursesPage: React.FC = () => {
  const { data } = usePortfolio();
  const [institutionFilter, setInstitutionFilter] = useState<string>('Todas');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');

  const courses = data?.courses || [];

  const institutions = useMemo(() => {
    const insts = Array.from(new Set(courses.map((c) => c.institution)));
    return ['Todas', ...insts];
  }, [courses]);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (institutionFilter !== 'Todas' && c.institution !== institutionFilter) return false;
      if (statusFilter !== 'Todos' && c.status !== statusFilter) return false;
      return true;
    });
  }, [courses, institutionFilter, statusFilter]);

  if (!data) return null;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Learning & Development"
        title="Cursos, Formações e Desenvolvimento"
        description="Formações, cursos livres e treinamentos organizados por instituição. Status e certificados são totalmente configuráveis pelo painel administrativo, sem presumir conclusões não registradas."
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0A101D] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[11px] uppercase text-slate-500">Instituição:</span>
          {institutions.map((inst) => (
            <button
              key={inst}
              type="button"
              onClick={() => setInstitutionFilter(inst)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                institutionFilter === inst
                  ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                  : 'border-slate-800 bg-[#060A12] text-slate-400 hover:text-slate-200'
              }`}
            >
              {inst}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[11px] uppercase text-slate-500">Status:</span>
          {['Todos', 'Não iniciado', 'Em andamento', 'Concluído'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                statusFilter === st
                  ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                  : 'border-slate-800 bg-[#060A12] text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhum curso encontrado com esses filtros"
          description="Ajuste os filtros acima ou cadastre novas formações pelo Painel Administrativo."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((course) => (
            <Card key={course.id} className="flex flex-col justify-between p-6">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="cyan">{course.institution}</Badge>
                    <Badge tone="slate">{course.category}</Badge>
                  </div>
                  <Badge tone={getStatusTone(course.status)}>{course.status}</Badge>
                </div>

                <h2 className="text-xl font-semibold text-white">{course.title}</h2>
                {course.description && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{course.description}</p>
                )}

                {(course.startDate || course.endDate) && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      {course.startDate ? `Início: ${course.startDate}` : ''}
                      {course.endDate ? ` · Conclusão: ${course.endDate}` : ''}
                    </span>
                  </div>
                )}

                {/* Grouped contents (e.g. curso.dev) */}
                {course.contentGroups.length > 0 ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {course.contentGroups.map((grp) => (
                      <div key={grp.group} className="rounded-lg border border-slate-800 bg-[#060A12] p-3">
                        <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                          {grp.group}
                        </p>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {grp.items.map((item, idx) => (
                            <li key={idx}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : course.contents.length > 0 ? (
                  <div className="mt-4">
                    <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      <BookOpen className="h-3.5 w-3.5 text-blue-400" />
                      Conteúdos estudados
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {course.contents.map((item) => (
                        <span
                          key={item}
                          className="rounded border border-slate-800 bg-[#060A12] px-2.5 py-1 text-xs text-slate-300"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 rounded-lg border border-dashed border-slate-800 bg-[#060A12] p-3 text-xs text-slate-400">
                    Conteúdos programáticos editáveis pelo painel administrativo para complementação futura.
                  </div>
                )}

                {course.notes && (
                  <p className="mt-3 text-xs italic text-slate-400">{course.notes}</p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4 text-xs">
                <div>
                  {course.hasCertificate && course.certificateUrl ? (
                    <a
                      href={course.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-medium text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <FileCheck2 className="h-3.5 w-3.5" />
                      Ver Certificado
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <Award className="h-3.5 w-3.5" />
                      Certificado não cadastrado
                    </span>
                  )}
                </div>

                {course.externalUrl && (
                  <a
                    href={course.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300"
                  >
                    Acessar plataforma <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
