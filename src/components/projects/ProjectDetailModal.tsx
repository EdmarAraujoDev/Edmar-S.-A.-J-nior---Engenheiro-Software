import React from 'react';
import { CheckCircle2, ExternalLink, FolderGit2, Layers, Target, Users, Wrench } from 'lucide-react';
import { Badge, getStatusTone, Modal } from '@/components/ui/Primitives';
import type { Project } from '@/types/portfolio';

export const ProjectDetailModal: React.FC<{
  project: Project | null;
  onClose: () => void;
}> = ({ project, onClose }) => {
  if (!project) return null;

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title={project.title}
      subtitle={project.subtitle || project.category}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
            {project.category && <Badge tone="slate">{project.category}</Badge>}
            {project.testResults && <Badge tone="emerald">{project.testResults}</Badge>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/20 px-3 py-1.5 text-xs font-medium text-blue-200 transition hover:bg-blue-600/30"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Visitar Site / Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                Repositório GitHub
              </a>
            )}
          </div>
        </div>

        {project.images.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {project.images.map((img, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-slate-800 bg-[#060A12]">
                <img src={img} alt={`${project.title} - ${i + 1}`} className="h-48 w-full object-cover" />
              </div>
            ))}
          </div>
        )}

        <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4">
          <h3 className="mb-1.5 font-mono text-xs uppercase tracking-wider text-blue-400">Visão geral</h3>
          <p className="text-sm leading-relaxed text-slate-300">
            {project.fullDescription || project.shortDescription}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Target className="h-4 w-4 text-blue-400" />
              Objetivo do sistema
            </div>
            <p className="text-sm text-slate-400">
              {project.objective || 'Campo editável no painel administrativo para detalhamento do objetivo.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Users className="h-4 w-4 text-blue-400" />
              Público-alvo
            </div>
            <p className="text-sm text-slate-400">
              {project.targetAudience || 'Campo editável no painel administrativo para definição do público-alvo.'}
            </p>
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <Wrench className="h-4 w-4 text-blue-400" />
            Tecnologias utilizadas
          </h3>
          {project.technologies.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <Badge key={tech} tone="blue">
                  {tech}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs italic text-slate-500">
              Nenhuma tecnologia vinculada ainda — editável pelo painel administrativo.
            </p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4">
            <h3 className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Layers className="h-4 w-4 text-blue-400" />
              Funcionalidades
            </h3>
            {project.features.length > 0 ? (
              <ul className="space-y-1.5 text-sm text-slate-300">
                {project.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs italic text-slate-500">
                Funcionalidades em aberto — atualizáveis pelo painel administrativo.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4">
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Destaques técnicos &amp; etapas
            </h3>
            {project.technicalHighlights.length > 0 || project.developmentSteps.length > 0 ? (
              <ul className="space-y-1.5 text-sm text-slate-300">
                {[...project.technicalHighlights, ...project.developmentSteps].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs italic text-slate-500">
                Etapas de desenvolvimento editáveis pelo painel administrativo.
              </p>
            )}
          </div>
        </div>

        {project.nextImprovements.length > 0 && (
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Próximas melhorias planejadas
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-400">
              {project.nextImprovements.map((imp, idx) => (
                <li key={idx}>• {imp}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
};
