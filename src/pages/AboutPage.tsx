import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Github, Linkedin, Mail, MapPin, Target, Terminal } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, SectionHeader } from '@/components/ui/Primitives';

export const AboutPage: React.FC = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const { profile } = data;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Identidade Profissional"
        title="Sobre mim"
        description="Quem sou, como comecei na tecnologia e como minha bagagem multidisciplinar fortalece minha atuação em Engenharia de Software."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="blue">{profile.title}</Badge>
            <Badge tone="slate">
              <MapPin className="h-3 w-3" />
              {profile.location}
            </Badge>
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            {profile.bioParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
              <Target className="h-4 w-4" />
              Objetivo Profissional
            </div>
            <p className="text-sm leading-relaxed text-slate-200">{profile.careerObjective}</p>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-3">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="h-14 w-14 rounded-xl border border-slate-700 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
                  <Terminal className="h-6 w-6" />
                </div>
              )}
              <div>
                <h2 className="text-base font-semibold text-white">{profile.fullName}</h2>
                <p className="text-xs text-slate-400">Nome profissional: {profile.displayName}</p>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-4 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Localização</span>
                <span className="text-right text-slate-200">{profile.location}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Graduação</span>
                <span className="text-right text-slate-200">Engenharia de Software (2022–2027)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Primeiro contato</span>
                <span className="text-right text-slate-200">CLPs &amp; Automação (SENAI)</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-[#060A12] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-blue-500/40"
                >
                  <span className="flex items-center gap-2">
                    <Linkedin className="h-4 w-4 text-blue-400" />
                    LinkedIn
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                </a>
              )}
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-[#060A12] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-blue-500/40"
                >
                  <span className="flex items-center gap-2">
                    <Github className="h-4 w-4 text-blue-400" />
                    GitHub
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-[#060A12] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-blue-500/40"
                >
                  <span className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-blue-400" />
                    {profile.email}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                </a>
              )}
              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  download={profile.resumeFileName || 'Curriculo-Edmar-Araujo.pdf'}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  <Download className="h-4 w-4" />
                  Baixar Currículo (PDF)
                </a>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold text-white">Continue explorando</h3>
            <div className="space-y-2 text-xs">
              <Link to="/trajetoria" className="block rounded-lg border border-slate-800 bg-[#060A12] p-3 text-slate-300 hover:border-blue-500/40">
                → Formação Acadêmica &amp; 5 Pilares
              </Link>
              <Link to="/experiencias" className="block rounded-lg border border-slate-800 bg-[#060A12] p-3 text-slate-300 hover:border-blue-500/40">
                → Experiências Profissionais &amp; Competências
              </Link>
              <Link to="/roadmap" className="block rounded-lg border border-slate-800 bg-[#060A12] p-3 text-slate-300 hover:border-blue-500/40">
                → Career Roadmap (2026–2030+)
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
