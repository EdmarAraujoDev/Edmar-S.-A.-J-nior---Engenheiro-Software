import React from 'react';
import { Download, ExternalLink, Github, Linkedin, Mail, MapPin, Target } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, SectionHeader } from '@/components/ui/Primitives';

export const ContactPage: React.FC = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  const { profile } = data;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Conexão Profissional"
        title="Contato"
        description="Canais diretos para recrutadores, desenvolvedores e oportunidades na área de Engenharia e Desenvolvimento de Software."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">Disponível para Estágio / Júnior</Badge>
            <Badge tone="slate">
              <MapPin className="h-3 w-3" />
              {profile.location}
            </Badge>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-white">{profile.fullName}</h2>
            <p className="mt-1 font-mono text-sm text-blue-400">{profile.title}</p>
          </div>

          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-300">
              <Target className="h-4 w-4" />
              Foco atual
            </p>
            <p className="text-sm leading-relaxed text-slate-300">{profile.careerObjective}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl border border-slate-800 bg-[#060A12] p-4 transition hover:border-blue-500/40"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5 text-blue-400">
                    <Linkedin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">LinkedIn</p>
                    <p className="text-xs text-slate-400">in/edmarasajunior</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-slate-500 group-hover:text-blue-400" />
              </a>
            )}

            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl border border-slate-800 bg-[#060A12] p-4 transition hover:border-blue-500/40"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5 text-blue-400">
                    <Github className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">GitHub</p>
                    <p className="text-xs text-slate-400">EdmarAraujoDev</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-slate-500 group-hover:text-blue-400" />
              </a>
            )}
          </div>

          {profile.email ? (
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#060A12] p-4 transition hover:border-blue-500/40"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-2.5 text-blue-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">E-mail direto</p>
                  <p className="text-xs text-slate-400">{profile.email}</p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 text-slate-500" />
            </a>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#060A12] p-4 text-xs text-slate-500">
              E-mail direto ainda não cadastrado — pode ser adicionado a qualquer momento pelo Painel Administrativo.
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-blue-400">Currículo</p>
            <h3 className="text-lg font-semibold text-white">Download em PDF</h3>
            <p className="text-sm leading-relaxed text-slate-400">
              Para facilitar processos seletivos, o currículo em PDF fica disponível aqui assim que o arquivo é enviado pelo painel administrativo.
            </p>
          </div>

          <div className="mt-6">
            {profile.resumeUrl ? (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                download={profile.resumeFileName || 'Curriculo-Edmar-Araujo.pdf'}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-500"
              >
                <Download className="h-4 w-4" />
                Baixar Currículo (PDF)
              </a>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-800 bg-[#060A12] p-4 text-center text-xs text-slate-500">
                Nenhum arquivo PDF anexado no momento. Faça o upload no Painel Admin → Perfil &amp; Currículo.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
