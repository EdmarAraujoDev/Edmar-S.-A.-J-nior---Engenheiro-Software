import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  KanbanSquare,
  Linkedin,
  MapPin,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, getStatusTone } from '@/components/ui/Primitives';
import { TechIcon } from '@/components/ui/TechIcon';
import { ProjectDetailModal } from '@/components/projects/ProjectDetailModal';
import type { Project } from '@/types/portfolio';

export const DashboardPage: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  if (!data) return null;

  const { profile, metrics, projects, education, courses, technologies, roadmapPhases, pillars, tasks, activityLogs } =
    data;

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const currentPhase = roadmapPhases.find((p) => p.status === 'Em andamento') || roadmapPhases[0];
  const recentTasks = tasks.slice(0, 5);

  const metricCards = [
    {
      label: 'Projetos cadastrados',
      value: metrics.totalProjects,
      sub: 'Portfólio & prática',
      to: '/projetos',
      icon: FolderGit2,
    },
    {
      label: 'Cursos & formações',
      value: metrics.totalCourses,
      sub: `${metrics.coursesInProgress} em andamento · ${metrics.coursesCompleted} concluído(s)`,
      to: '/cursos',
      icon: BookOpen,
    },
    {
      label: 'Tarefas concluídas',
      value: metrics.tasksCompleted,
      sub: `${metrics.tasksInProgress} em execução · ${metrics.tasksPending} pendente(s)`,
      to: '/workspace',
      icon: CheckCircle2,
    },
    {
      label: 'Objetivos do Roadmap',
      value: `${metrics.roadmapObjectivesCompleted}/${metrics.roadmapObjectivesTotal}`,
      sub: 'Metas reais concluídas',
      to: '/roadmap',
      icon: Compass,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero / Apresentação Profissional */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0A101D] bg-engineering-grid p-6 sm:p-8 lg:p-10">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone="blue">
                <Terminal className="h-3 w-3" />
                Engenharia de Software
              </Badge>
              <Badge tone="slate">
                <MapPin className="h-3 w-3" />
                {profile.location}
              </Badge>
            </div>

            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {profile.displayName}
              </h1>
              <p className="mt-1.5 font-mono text-sm text-blue-400 sm:text-base">{profile.title}</p>
            </div>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">{profile.headline}</p>

            <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              <span className="font-semibold text-blue-300">Objetivo profissional: </span>
              {profile.careerObjective}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/projetos"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
              >
                Explorar Projetos
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/roadmap"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <Compass className="h-4 w-4 text-blue-400" />
                Ver Career Roadmap
              </Link>
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#060A12] px-3.5 py-2.5 text-sm text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#060A12] px-3.5 py-2.5 text-sm text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </a>
              )}
              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  download={profile.resumeFileName || 'Curriculo-Edmar-Araujo.pdf'}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  <Download className="h-4 w-4" />
                  Currículo PDF
                </a>
              )}
            </div>
          </div>

          {/* Right Quick Summary Card */}
          <div className="w-full shrink-0 rounded-xl border border-slate-800 bg-[#060A12]/90 p-5 lg:w-80">
            {profile.avatarUrl && (
              <div className="mb-4 flex items-center gap-3">
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-14 w-14 rounded-xl border border-slate-700 object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-white">{profile.fullName}</p>
                  <p className="text-xs text-slate-400">Engenharia de Software</p>
                </div>
              </div>
            )}
            <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-blue-400">
              Snapshot de Evolução
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Graduação</span>
                <span className="font-medium text-slate-200">Eng. Software (Prev. 07/2027)</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Fase atual</span>
                <span className="font-mono text-blue-300">
                  {currentPhase ? `${currentPhase.yearLabel} · ${currentPhase.title}` : '2026'}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Tecnologias mapeadas</span>
                <span className="font-mono text-slate-200">{metrics.totalTechnologies}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Conquistas registradas</span>
                <span className="font-mono text-emerald-300">{metrics.totalAchievements}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Real-time Indicators */}
      <section aria-label="Indicadores reais do portfólio">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} to={item.to} className="group">
                <Card hover className="p-5 h-full">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-400">{item.label}</p>
                      <p className="mt-2 font-mono text-3xl font-semibold text-white">{item.value}</p>
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-[#060A12] p-2.5 text-blue-400 transition group-hover:border-blue-500/40">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">{item.sub}</p>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Projects */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-blue-400">Portfólio Técnico</p>
            <h2 className="text-xl font-semibold text-white">Projetos em destaque</h2>
          </div>
          <Link to="/projetos" className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300">
            Ver todos os projetos <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {featuredProjects.map((project) => (
            <Card key={project.id} hover onClick={() => setSelectedProject(project)} className="flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <Badge tone={getStatusTone(project.status)}>{project.status}</Badge>
                  <span className="font-mono text-[11px] text-slate-500">{project.category}</span>
                </div>
                <h3 className="text-lg font-semibold text-white">{project.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{project.shortDescription}</p>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-800/80 pt-4">
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 5).map((t) => (
                      <span
                        key={t}
                        className="rounded border border-slate-800 bg-[#060A12] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-blue-400">Ver detalhes técnicos →</span>
                  <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
                        Site <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
                        GitHub <Github className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Trajectory + 5 Pillars + Roadmap Preview */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Academic & Trajectory Summary */}
        <Card className="p-5 lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <GraduationCap className="h-4 w-4 text-blue-400" />
              Formação Acadêmica
            </h2>
            <Link to="/trajetoria" className="text-xs text-blue-400 hover:text-blue-300">
              Detalhes →
            </Link>
          </div>
          <div className="space-y-3">
            {education.map((edu) => (
              <div key={edu.id} className="rounded-lg border border-slate-800/80 bg-[#060A12] p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-100">{edu.course}</p>
                  <Badge tone={getStatusTone(edu.status)}>{edu.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-blue-300">{edu.institution}</p>
                {(edu.startPeriod || edu.endPeriod) && (
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    {edu.startPeriod} {edu.endPeriod ? `— ${edu.endPeriod}` : ''}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Career Roadmap Overview */}
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Compass className="h-4 w-4 text-blue-400" />
              Evolução do Career Roadmap
            </h2>
            <Link to="/roadmap" className="text-xs text-blue-400 hover:text-blue-300">
              Abrir Roadmap completo →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {roadmapPhases.map((phase) => {
              const doneCount = phase.objectives.filter((o) => o.status === 'concluido').length;
              return (
                <Link
                  key={phase.id}
                  to="/roadmap"
                  className="rounded-xl border border-slate-800 bg-[#060A12] p-3.5 transition hover:border-blue-500/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-blue-400">{phase.yearLabel}</span>
                    <Badge tone={getStatusTone(phase.status)}>{phase.status}</Badge>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-100">{phase.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{phase.phaseSubtitle}</p>
                  <p className="mt-3 font-mono text-[11px] text-slate-500">
                    {doneCount}/{phase.objectives.length} objetivos concluídos
                  </p>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Courses + Pillars + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Learning & Development Summary */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <BookOpen className="h-4 w-4 text-blue-400" />
              Learning &amp; Development
            </h2>
            <Link to="/cursos" className="text-xs text-blue-400 hover:text-blue-300">
              Ver todos →
            </Link>
          </div>
          <div className="space-y-2.5">
            {courses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#060A12] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">
                    {course.institution} — {course.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {course.category} · {course.contents.length} tópicos mapeados
                  </p>
                </div>
                <Badge tone={getStatusTone(course.status)}>{course.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Tasks & Activity */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <KanbanSquare className="h-4 w-4 text-blue-400" />
              Atividades Recentes no Workspace
            </h2>
            <Link to="/workspace" className="text-xs text-blue-400 hover:text-blue-300">
              Abrir Workspace →
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#060A12] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-100">{task.title}</p>
                  <p className="truncate text-xs text-slate-500">
                    {task.category} · Prioridade {task.priority}
                  </p>
                </div>
                <Badge tone={getStatusTone(task.status)}>{task.status}</Badge>
              </div>
            ))}
            {activityLogs.slice(0, 2).map((log) => (
              <div key={log.id} className="rounded-lg border border-slate-800/50 bg-[#070B14] px-3 py-2 text-xs text-slate-400">
                <span className="font-mono text-[10px] text-blue-400">LOG · </span>
                {log.summary}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 5 Pillars + Tech Preview */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-blue-400">Pilares de Evolução</p>
            <h2 className="text-xl font-semibold text-white">Cinco Pilares de Desenvolvimento</h2>
          </div>
          <Link to="/trajetoria" className="text-xs font-medium text-blue-400 hover:text-blue-300">
            Explorar pilares →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {pillars.map((pillar) => (
            <Card key={pillar.id} className="p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <div className="rounded-lg border border-slate-800 bg-[#060A12] p-2 text-blue-400">
                  <TechIcon iconKey={pillar.iconKey} className="h-4 w-4" />
                </div>
                <Badge tone={getStatusTone(pillar.status)}>{pillar.status}</Badge>
              </div>
              <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{pillar.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Tech Stack Snapshot */}
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <h2 className="text-base font-semibold text-white">Stack Tecnológica Estudada ({technologies.length})</h2>
          </div>
          <Link to="/tecnologias" className="text-xs text-blue-400 hover:text-blue-300">
            Ver por categorias e familiaridade →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {technologies.map((tech) => (
            <span
              key={tech.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#060A12] px-2.5 py-1 text-xs text-slate-200"
            >
              <TechIcon iconKey={tech.iconKey} className="h-3.5 w-3.5 text-blue-400" />
              {tech.name}
            </span>
          ))}
        </div>
      </Card>

      {/* Bottom quick CTA */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#0A101D] p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5 text-blue-400">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Aberto a oportunidades de Estágio e Desenvolvedor Júnior</p>
            <p className="text-xs text-slate-400">
              Confira minhas conquistas registradas, projetos e trajetória completa ou entre em contato.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/conquistas"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Award className="h-3.5 w-3.5 text-emerald-400" />
            Conquistas
          </Link>
          <Link
            to="/contato"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
          >
            Contato
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
};
