import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  KanbanSquare,
  Linkedin,
  Mail,
  MapPin,
  Terminal,
  User,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, getStatusTone, Modal } from '@/components/ui/Primitives';
import { TechIcon } from '@/components/ui/TechIcon';
import { ProjectDetailModal } from '@/components/projects/ProjectDetailModal';
import type { Project, TechCategory } from '@/types/portfolio';

type BranchId =
  | 'sobre'
  | 'projetos'
  | 'experiencias'
  | 'formacao'
  | 'tecnologias'
  | 'cursos'
  | 'workspace'
  | 'contato';

interface BranchNodeConfig {
  id: BranchId;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  angleDeg: number; // radial angle around central profile on desktop
  floatClass: string;
  accentBorder: string;
  accentGlow: string;
  lineColor: string;
  iconColor: string;
}

const BRANCH_NODES: BranchNodeConfig[] = [
  {
    id: 'sobre',
    title: 'Sobre mim',
    icon: User,
    angleDeg: -90,
    floatClass: 'zero-g-1',
    accentBorder: 'border-cyan-400/40 hover:border-cyan-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(34,211,238,0.16)]',
    lineColor: '#22d3ee',
    iconColor: 'text-cyan-300',
  },
  {
    id: 'projetos',
    title: 'Projetos',
    icon: FolderGit2,
    angleDeg: -45,
    floatClass: 'zero-g-2',
    accentBorder: 'border-blue-400/40 hover:border-blue-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(59,130,246,0.18)]',
    lineColor: '#3b82f6',
    iconColor: 'text-blue-300',
  },
  {
    id: 'experiencias',
    title: 'Experiências',
    icon: Briefcase,
    angleDeg: 0,
    floatClass: 'zero-g-3',
    accentBorder: 'border-violet-400/40 hover:border-violet-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(139,92,246,0.18)]',
    lineColor: '#8b5cf6',
    iconColor: 'text-violet-300',
  },
  {
    id: 'tecnologias',
    title: 'Tecnologias',
    icon: Cpu,
    angleDeg: 45,
    floatClass: 'zero-g-4',
    accentBorder: 'border-fuchsia-400/40 hover:border-fuchsia-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(217,70,239,0.16)]',
    lineColor: '#e879f9',
    iconColor: 'text-fuchsia-300',
  },
  {
    id: 'cursos',
    title: 'Cursos & Formações',
    icon: BookOpen,
    angleDeg: 90,
    floatClass: 'zero-g-2',
    accentBorder: 'border-cyan-400/40 hover:border-cyan-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(34,211,238,0.16)]',
    lineColor: '#38bdf8',
    iconColor: 'text-sky-300',
  },
  {
    id: 'formacao',
    title: 'Formação & Pilares',
    icon: GraduationCap,
    angleDeg: 135,
    floatClass: 'zero-g-1',
    accentBorder: 'border-purple-400/40 hover:border-purple-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(124,58,237,0.18)]',
    lineColor: '#a855f7',
    iconColor: 'text-purple-300',
  },
  {
    id: 'workspace',
    title: 'Developer Workspace',
    icon: KanbanSquare,
    angleDeg: 180,
    floatClass: 'zero-g-4',
    accentBorder: 'border-blue-400/40 hover:border-blue-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(59,130,246,0.18)]',
    lineColor: '#60a5fa',
    iconColor: 'text-blue-300',
  },
  {
    id: 'contato',
    title: 'Conquistas & Contato',
    icon: Award,
    angleDeg: -135,
    floatClass: 'zero-g-3',
    accentBorder: 'border-pink-400/40 hover:border-pink-300/80',
    accentGlow: 'shadow-[0_0_24px_rgba(236,72,153,0.16)]',
    lineColor: '#f472b6',
    iconColor: 'text-pink-300',
  },
];

const TECH_CATEGORIES: TechCategory[] = [
  'Linguagens de programação',
  'Frontend',
  'Backend',
  'Banco de dados',
  'Ferramentas e ambiente',
  'Fundamentos',
];

export const BranchNetwork: React.FC = () => {
  const { data } = usePortfolio();
  const [activeBranch, setActiveBranch] = useState<BranchId | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  if (!data) return null;

  const { profile, projects, experiences, education, pillars, technologies, courses, tasks, achievements } = data;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 6).toFixed(2)),
      ry: Number((nx * 7).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const activeNodeMeta = BRANCH_NODES.find((b) => b.id === activeBranch) || null;

  return (
    <section aria-label="Rede de ramificações do portfólio" className="relative">
      {/* 3D Interactive Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative overflow-hidden rounded-3xl border border-slate-800/70 bg-[#070B1A]/45 px-4 py-8 backdrop-blur-md sm:px-8 sm:py-12"
        style={{ perspective: '1200px' }}
      >
        {/* Subtle top hint */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-cyan-300/90">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
            Rede Interativa do Portfólio
          </span>
          <span className="text-[11px] text-slate-400">
            Clique em uma ramificação para explorar os detalhes
          </span>
        </div>

        {/* Desktop Radial 3D Network */}
        <div
          className="relative mx-auto hidden h-[580px] w-full max-w-4xl transition-transform duration-300 ease-out md:block"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* Connection Lines SVG */}
          <svg
            viewBox="0 0 800 580"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(56, 189, 248, 0.32)" />
                <stop offset="55%" stopColor="rgba(139, 92, 246, 0.14)" />
                <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
              </radialGradient>
            </defs>
            <circle cx="400" cy="290" r="155" fill="url(#hubGlow)" />
            <circle
              cx="400"
              cy="290"
              r="220"
              fill="none"
              stroke="rgba(148, 163, 184, 0.12)"
              strokeDasharray="4 8"
            />
            {BRANCH_NODES.map((node) => {
              const rad = (node.angleDeg * Math.PI) / 180;
              const rx = 285;
              const ry = 225;
              const x2 = 400 + Math.cos(rad) * rx;
              const y2 = 290 + Math.sin(rad) * ry;
              return (
                <g key={node.id}>
                  <line
                    x1="400"
                    y1="290"
                    x2={x2}
                    y2={y2}
                    stroke={node.lineColor}
                    strokeOpacity="0.34"
                    strokeWidth="1.5"
                  />
                  <circle cx={x2} cy={y2} r="3" fill={node.lineColor} fillOpacity="0.75" />
                </g>
              );
            })}
          </svg>

          {/* Central Profile Hub */}
          <div
            className="absolute left-1/2 top-1/2 z-20 w-64"
            style={{ transform: 'translate(-50%, -50%) translateZ(40px)' }}
          >
            <div className="zero-g-1 rounded-2xl border border-cyan-400/35 bg-[#080E21]/85 p-5 text-center shadow-[0_0_45px_rgba(59,130,246,0.22)] backdrop-blur-xl">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/40 bg-gradient-to-br from-blue-500/20 via-violet-500/20 to-fuchsia-500/20 text-cyan-300 shadow-inner">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="h-full w-full rounded-2xl object-cover"
                  />
                ) : (
                  <Terminal className="h-6 w-6" />
                )}
              </div>

              <h1 className="text-xl font-bold tracking-tight text-cosmic-gradient sm:text-2xl">
                {profile.displayName}
              </h1>
              <p className="mt-1 font-mono text-[11px] text-blue-300">{profile.title}</p>

              <p className="mt-2 inline-flex items-center justify-center gap-1 text-[11px] text-slate-400">
                <MapPin className="h-3 w-3 text-cyan-400" />
                {profile.location}
              </p>

              <div className="mt-4 flex items-center justify-center gap-2">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-[#050814]/80 px-2.5 py-1 text-[11px] text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
                  >
                    <Github className="h-3 w-3" />
                    GitHub
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-[#050814]/80 px-2.5 py-1 text-[11px] text-slate-200 transition hover:border-blue-400/50 hover:text-white"
                  >
                    <Linkedin className="h-3 w-3" />
                    LinkedIn
                  </a>
                )}
                {profile.resumeUrl && (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    download={profile.resumeFileName || 'Curriculo-Edmar-Araujo.pdf'}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300 transition hover:bg-emerald-500/20"
                  >
                    <Download className="h-3 w-3" />
                    PDF
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Radial Branch Nodes (Titles Only!) */}
          {BRANCH_NODES.map((node, index) => {
            const Icon = node.icon;
            const rad = (node.angleDeg * Math.PI) / 180;
            const leftPct = 50 + Math.cos(rad) * 35.6;
            const topPct = 50 + Math.sin(rad) * 38.8;
            const zDepth = index % 2 === 0 ? 22 : 12;

            return (
              <div
                key={node.id}
                className="absolute z-20"
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  transform: `translate(-50%, -50%) translateZ(${zDepth}px)`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveBranch(node.id)}
                  className={`${node.floatClass} group flex items-center gap-2.5 rounded-xl border bg-[#090F22]/85 px-4 py-2.5 text-left backdrop-blur-xl transition-all duration-300 hover:scale-105 ${node.accentBorder} ${node.accentGlow}`}
                >
                  <span className={`rounded-lg border border-slate-800 bg-[#050814] p-1.5 ${node.iconColor}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="whitespace-nowrap text-xs font-semibold text-slate-100 group-hover:text-white sm:text-sm">
                    {node.title}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile / Small Tablet Clean Connected Layout */}
        <div className="space-y-6 md:hidden">
          <div className="zero-g-1 rounded-2xl border border-cyan-400/35 bg-[#080E21]/85 p-5 text-center shadow-[0_0_30px_rgba(59,130,246,0.2)] backdrop-blur-xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/40 bg-gradient-to-br from-blue-500/20 via-violet-500/20 to-fuchsia-500/20 text-cyan-300">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                <Terminal className="h-5 w-5" />
              )}
            </div>
            <h1 className="text-xl font-bold text-cosmic-gradient">{profile.displayName}</h1>
            <p className="mt-1 font-mono text-[11px] text-blue-300">{profile.title}</p>
            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-slate-400">
              <MapPin className="h-3 w-3 text-cyan-400" />
              {profile.location}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {BRANCH_NODES.map((node) => {
              const Icon = node.icon;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveBranch(node.id)}
                  className={`flex items-center gap-2 rounded-xl border bg-[#090F22]/85 px-3 py-3 text-left backdrop-blur-md transition ${node.accentBorder}`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${node.iconColor}`} />
                  <span className="truncate text-xs font-semibold text-slate-100">{node.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Branch Detail Modal (all full details live inside interaction!) */}
      <Modal
        open={Boolean(activeBranch)}
        onClose={() => setActiveBranch(null)}
        title={activeNodeMeta?.title || 'Detalhes'}
        subtitle="Informações detalhadas da ramificação selecionada"
        maxWidth="max-w-4xl"
      >
        {activeBranch === 'sobre' && (
          <div className="space-y-4">
            <div className="space-y-3 text-sm leading-relaxed text-slate-300">
              {profile.bioParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-4 text-sm text-slate-200">
              <span className="font-semibold text-cyan-300">Objetivo profissional: </span>
              {profile.careerObjective}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap gap-2">
                {profile.githubUrl && (
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-200">
                    <Github className="h-3.5 w-3.5" /> GitHub
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-200">
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                  </a>
                )}
              </div>
              <Link to="/sobre" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Abrir página Sobre mim <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {activeBranch === 'projetos' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => setSelectedProject(proj)}
                  className="cursor-pointer rounded-xl border border-slate-800 bg-[#060A16] p-4 transition hover:border-blue-400/50"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Badge tone={getStatusTone(proj.status)}>{proj.status}</Badge>
                    {proj.testResults && <Badge tone="emerald">{proj.testResults}</Badge>}
                  </div>
                  <h3 className="text-base font-semibold text-white">{proj.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{proj.shortDescription}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-cyan-400">
                    <span>Ver detalhes técnicos →</span>
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      {proj.liveUrl && (
                        <a href={proj.liveUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {proj.githubUrl && (
                        <a href={proj.githubUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white">
                          <Github className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <Link to="/projetos" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Ir para seção Projetos <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {activeBranch === 'experiencias' && (
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id} className="rounded-xl border border-slate-800 bg-[#060A16] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-white">{exp.organization}</h3>
                    <p className="text-xs text-blue-300">{exp.role}</p>
                  </div>
                  <Badge tone="cyan">{exp.employmentType}</Badge>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{exp.summary}</p>
                {exp.techImpact && (
                  <p className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-2.5 text-xs text-slate-300">
                    {exp.techImpact}
                  </p>
                )}
              </div>
            ))}
            <div className="flex justify-end">
              <Link to="/experiencias" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Ver timeline completa de Experiências <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {activeBranch === 'formacao' && (
          <div className="space-y-5">
            <div className="space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-cyan-300">Formação Acadêmica</h3>
              <div className="grid gap-3 md:grid-cols-3">
                {education.map((edu) => (
                  <div key={edu.id} className="rounded-xl border border-slate-800 bg-[#060A16] p-3.5 space-y-1.5">
                    <Badge tone={getStatusTone(edu.status)}>{edu.status}</Badge>
                    <p className="text-sm font-semibold text-white">{edu.course}</p>
                    <p className="text-xs text-blue-300">{edu.institution}</p>
                    {(edu.startPeriod || edu.endPeriod) && (
                      <p className="font-mono text-[11px] text-slate-500">
                        {edu.startPeriod}{edu.endPeriod ? ` — ${edu.endPeriod}` : ''}
                      </p>
                    )}
                    <p className="text-xs text-slate-400">{edu.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-violet-300">Pilares de Desenvolvimento</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {pillars.map((pil) => (
                  <div key={pil.id} className="rounded-xl border border-slate-800 bg-[#060A16] p-3.5">
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-sm font-semibold text-white">{pil.title}</p>
                      <Badge tone={getStatusTone(pil.status)}>{pil.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-400">{pil.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Link to="/trajetoria" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Ver Trajetória completa <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {activeBranch === 'tecnologias' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {TECH_CATEGORIES.map((cat) => {
                const items = technologies.filter((t) => t.category === cat);
                if (items.length === 0) return null;
                return (
                  <div key={cat} className="rounded-xl border border-slate-800 bg-[#060A16] p-3.5 space-y-2">
                    <p className="font-mono text-xs font-semibold text-cyan-300">{cat}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((tech) => (
                        <span key={tech.id} className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#0B1122] px-2 py-1 text-xs text-slate-200">
                          <TechIcon iconKey={tech.iconKey} className="h-3 w-3 text-blue-400" />
                          {tech.name}
                          <span className="text-[10px] text-slate-400">· {tech.familiarity}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end">
              <Link to="/tecnologias" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Explorar Stack Tecnológica <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {activeBranch === 'cursos' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {courses.map((course) => (
                <div key={course.id} className="rounded-xl border border-slate-800 bg-[#060A16] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="cyan">{course.institution}</Badge>
                    <Badge tone={getStatusTone(course.status)}>{course.status}</Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{course.title}</h3>
                  <p className="text-xs text-slate-400">{course.description}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <Link to="/cursos" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Abrir Learning &amp; Development <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {activeBranch === 'workspace' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <p className="text-xs text-emerald-200">Concluídas</p>
                <p className="font-mono text-2xl font-bold text-emerald-300">
                  {tasks.filter((t) => t.status === 'Concluído').length}
                </p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3">
                <p className="text-xs text-blue-200">Em andamento</p>
                <p className="font-mono text-2xl font-bold text-blue-300">
                  {tasks.filter((t) => t.status === 'Em andamento' || t.status === 'Em revisão').length}
                </p>
              </div>
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3">
                <p className="text-xs text-red-200">A fazer / Backlog</p>
                <p className="font-mono text-2xl font-bold text-red-300">
                  {tasks.filter((t) => t.status === 'A fazer' || t.status === 'Backlog').length}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#060A16] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">{task.title}</p>
                    <p className="text-xs text-slate-500">{task.category} · {task.priority}</p>
                  </div>
                  <Badge tone={getStatusTone(task.status)}>{task.status}</Badge>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <Link to="/workspace" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Abrir Developer Workspace (Kanban / Lista / Calendário) <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {activeBranch === 'contato' && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <h3 className="font-mono text-xs uppercase tracking-wider text-emerald-300">Conquistas Registradas</h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {achievements.map((ach) => (
                  <div key={ach.id} className="rounded-xl border border-slate-800 bg-[#060A16] p-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <p className="text-sm font-medium text-white">{ach.title}</p>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{ach.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-4">
              <h3 className="font-mono text-xs uppercase tracking-wider text-cyan-300">Canais Diretos</h3>
              <div className="flex flex-wrap gap-2.5">
                {profile.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#060A16] px-3.5 py-2 text-xs text-slate-200 hover:border-blue-400">
                    <Linkedin className="h-4 w-4 text-blue-400" /> LinkedIn
                  </a>
                )}
                {profile.githubUrl && (
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#060A16] px-3.5 py-2 text-xs text-slate-200 hover:border-cyan-400">
                    <Github className="h-4 w-4 text-cyan-400" /> GitHub
                  </a>
                )}
                {profile.email && (
                  <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#060A16] px-3.5 py-2 text-xs text-slate-200">
                    <Mail className="h-4 w-4 text-violet-400" /> {profile.email}
                  </a>
                )}
                {profile.resumeUrl && (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    download={profile.resumeFileName || 'Curriculo-Edmar-Araujo.pdf'}
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300"
                  >
                    <Download className="h-4 w-4" /> Baixar Currículo PDF
                  </a>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Link to="/conquistas" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300">
                Conquistas <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/contato" onClick={() => setActiveBranch(null)} className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300">
                Página de Contato <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </Modal>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
};
