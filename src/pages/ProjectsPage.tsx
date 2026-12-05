import React, { useMemo, useState } from 'react';
import { ExternalLink, FolderGit2, Github, Image as ImageIcon } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, EmptyState, getStatusTone, SectionHeader } from '@/components/ui/Primitives';
import { ProjectDetailModal } from '@/components/projects/ProjectDetailModal';
import type { Project } from '@/types/portfolio';

export const ProjectsPage: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const projects = data?.projects || [];

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['Todos', ...cats];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Todos') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  if (!data) return null;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engenharia na Prática"
        title="Projetos Desenvolvidos"
        description="Aplicações web, desafios técnicos em Python, soluções digitais e projetos em evolução. Clique em qualquer card para abrir os detalhes técnicos completos."
      />

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              selectedCategory === cat
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                : 'border-slate-800 bg-[#0D131F] text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhum projeto nesta categoria"
          description="Selecione outra categoria ou cadastre um novo projeto no Painel Administrativo."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((project) => (
            <Card
              key={project.id}
              hover
              onClick={() => setSelectedProject(project)}
              className="flex flex-col overflow-hidden"
            >
              {/* Image or clean engineering header */}
              {project.images.length > 0 ? (
                <div className="h-48 w-full overflow-hidden border-b border-slate-800 bg-[#060A12]">
                  <img
                    src={project.images[0]}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                  />
                </div>
              ) : (
                <div className="flex h-28 items-center justify-between border-b border-slate-800/80 bg-[#080D18] bg-engineering-grid px-5">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2 text-blue-400">
                      <FolderGit2 className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs text-slate-400">{project.slug}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Galeria editável</span>
                  </div>
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
                    {project.testResults ? (
                      <Badge tone="emerald">{project.testResults}</Badge>
                    ) : (
                      project.category && <span className="font-mono text-[11px] text-slate-500">{project.category}</span>
                    )}
                  </div>

                  <h2 className="text-lg font-semibold text-white">{project.title}</h2>
                  {project.subtitle && <p className="mt-0.5 text-xs text-blue-400">{project.subtitle}</p>}
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{project.shortDescription}</p>
                </div>

                <div className="mt-5 space-y-3 border-t border-slate-800/80 pt-4">
                  {project.technologies.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-slate-800 bg-[#060A12] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs italic text-slate-500">
                      Tecnologias e funcionalidades editáveis pelo painel administrativo.
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="font-medium text-blue-400">Abrir detalhes técnicos →</span>
                    <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                        >
                          Site <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                        >
                          GitHub <Github className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
};
