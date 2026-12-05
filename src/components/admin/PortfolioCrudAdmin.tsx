import React, { useState } from 'react';
import { Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Button, Card, getStatusTone, inputClass, InputLabel, Modal } from '@/components/ui/Primitives';
import { LinesTextarea } from '@/components/admin/LinesInput';
import type {
  Achievement,
  Course,
  CourseCategory,
  CourseStatus,
  Education,
  Experience,
  FamiliarityLevel,
  Pillar,
  Project,
  RoadmapObjective,
  RoadmapPhase,
  TechCategory,
  Technology,
} from '@/types/portfolio';

type AdminResourceTab =
  | 'education'
  | 'experiences'
  | 'projects'
  | 'technologies'
  | 'courses'
  | 'roadmap'
  | 'pillars'
  | 'achievements';

export const PortfolioCrudAdmin: React.FC<{ tab: AdminResourceTab }> = ({ tab }) => {
  const { data, saveEntity, deleteEntity, uploadFile } = usePortfolio();
  const [modalItem, setModalItem] = useState<Record<string, unknown> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!data) return null;

  const openNew = () => {
    setIsNew(true);
    const defaults: Record<AdminResourceTab, Record<string, unknown>> = {
      education: {
        id: '',
        institution: '',
        course: '',
        level: 'Graduação',
        startPeriod: '',
        endPeriod: '',
        expectedEnd: '',
        status: 'Em andamento',
        description: '',
        highlights: [],
        sortOrder: data.education.length + 1,
      },
      experiences: {
        id: '',
        organization: '',
        role: '',
        employmentType: 'Atuação Independente / Freelancer',
        startPeriod: '',
        endPeriod: '',
        isCurrent: false,
        summary: '',
        activities: [],
        skills: [],
        techImpact: '',
        relatedTechs: [],
        sortOrder: data.experiences.length + 1,
      },
      projects: {
        id: '',
        slug: `projeto-${Date.now().toString().slice(-4)}`,
        title: '',
        subtitle: '',
        category: 'Desenvolvimento Web',
        status: 'Em desenvolvimento',
        shortDescription: '',
        fullDescription: '',
        objective: '',
        targetAudience: '',
        features: [],
        technologies: [],
        developmentSteps: [],
        nextImprovements: [],
        technicalHighlights: [],
        testResults: '',
        liveUrl: '',
        githubUrl: '',
        images: [],
        featured: true,
        sortOrder: data.projects.length + 1,
      },
      technologies: {
        id: '',
        name: '',
        category: 'Linguagens de programação',
        familiarity: 'Em desenvolvimento',
        iconKey: 'code',
        notes: '',
        sortOrder: data.technologies.length + 1,
      },
      courses: {
        id: '',
        title: '',
        institution: '',
        category: 'Formação',
        description: '',
        contents: [],
        contentGroups: [],
        status: 'Não iniciado',
        startDate: '',
        endDate: '',
        externalUrl: '',
        certificateUrl: '',
        hasCertificate: false,
        notes: '',
        sortOrder: data.courses.length + 1,
      },
      roadmap: {
        id: '',
        yearLabel: '2026',
        title: '',
        phaseSubtitle: '',
        isFuturePlan: true,
        status: 'Planejado',
        description: '',
        objectives: [],
        sortOrder: data.roadmapPhases.length + 1,
      },
      pillars: {
        id: '',
        title: '',
        subtitle: '',
        description: '',
        iconKey: 'layers',
        objectives: [],
        activities: [],
        progressNote: '',
        status: 'Ativo',
        sortOrder: data.pillars.length + 1,
      },
      achievements: {
        id: '',
        title: '',
        description: '',
        category: 'Técnica',
        achievedDate: '',
        isCompleted: true,
        relatedUrl: '',
        sortOrder: data.achievements.length + 1,
      },
    };
    setModalItem(defaults[tab]);
  };

  const openEdit = (item: object) => {
    setIsNew(false);
    setModalItem(JSON.parse(JSON.stringify(item)) as Record<string, unknown>);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalItem) return;
    setSaving(true);
    try {
      await saveEntity(tab, modalItem, isNew);
      setModalItem(null);
    } finally {
      setSaving(false);
    }
  };

  const listItems: { id: string; title: string; meta: string; status?: string; raw: object }[] = (() => {
    switch (tab) {
      case 'education':
        return data.education.map((i) => ({
          id: i.id,
          title: `${i.course} — ${i.institution}`,
          meta: `${i.level} · ${i.startPeriod || 'Sem data'}`,
          status: i.status,
          raw: i,
        }));
      case 'experiences':
        return data.experiences.map((i) => ({
          id: i.id,
          title: `${i.organization} — ${i.role}`,
          meta: i.employmentType,
          status: i.isCurrent ? 'Atual' : undefined,
          raw: i,
        }));
      case 'projects':
        return data.projects.map((i) => ({
          id: i.id,
          title: i.title,
          meta: i.category || i.slug,
          status: i.status,
          raw: i,
        }));
      case 'technologies':
        return data.technologies.map((i) => ({
          id: i.id,
          title: i.name,
          meta: i.category,
          status: i.familiarity,
          raw: i,
        }));
      case 'courses':
        return data.courses.map((i) => ({
          id: i.id,
          title: `${i.institution} — ${i.title}`,
          meta: i.category,
          status: i.status,
          raw: i,
        }));
      case 'roadmap':
        return data.roadmapPhases.map((i) => ({
          id: i.id,
          title: `${i.yearLabel} — ${i.title}`,
          meta: `${i.objectives.length} objetivo(s)`,
          status: i.status,
          raw: i,
        }));
      case 'pillars':
        return data.pillars.map((i) => ({
          id: i.id,
          title: i.title,
          meta: i.subtitle,
          status: i.status,
          raw: i,
        }));
      case 'achievements':
        return data.achievements.map((i) => ({
          id: i.id,
          title: i.title,
          meta: `${i.category}${i.achievedDate ? ` · ${i.achievedDate}` : ''}`,
          status: i.isCompleted ? 'Conquistado' : 'Meta futura',
          raw: i,
        }));
    }
  })();

  const TITLES: Record<AdminResourceTab, string> = {
    education: 'Formação Acadêmica',
    experiences: 'Experiências Profissionais',
    projects: 'Projetos',
    technologies: 'Stack Tecnológica',
    courses: 'Cursos & Formações',
    roadmap: 'Career Roadmap',
    pillars: 'Pilares de Desenvolvimento',
    achievements: 'Conquistas',
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">{TITLES[tab]}</h2>
          <p className="text-xs text-slate-400">{listItems.length} registro(s) persistido(s)</p>
        </div>
        <Button onClick={openNew} size="sm">
          <Plus className="h-4 w-4" />
          Adicionar novo
        </Button>
      </div>

      <div className="space-y-2.5">
        {listItems.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-[#060A12] px-4 py-3 sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-medium text-white">{item.title}</p>
                {item.status && <Badge tone={getStatusTone(item.status)}>{item.status}</Badge>}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">{item.meta}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => openEdit(item.raw)}>
                <Edit3 className="h-3.5 w-3.5" />
                Editar
              </Button>
              <Button variant="danger" size="sm" onClick={() => void deleteEntity(tab, item.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Dynamic Modal Editor per Resource */}
      <Modal
        open={Boolean(modalItem)}
        onClose={() => setModalItem(null)}
        title={`${isNew ? 'Novo registro' : 'Editar registro'} — ${TITLES[tab]}`}
        maxWidth="max-w-3xl"
      >
        {modalItem && (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            {tab === 'education' && (
              <EducationForm item={modalItem as unknown as Education} onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)} />
            )}
            {tab === 'experiences' && (
              <ExperienceForm item={modalItem as unknown as Experience} onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)} />
            )}
            {tab === 'projects' && (
              <ProjectForm
                item={modalItem as unknown as Project}
                onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)}
                onUploadImage={async (file) => {
                  const asset = await uploadFile(file, 'project');
                  return asset.url;
                }}
              />
            )}
            {tab === 'technologies' && (
              <TechnologyForm item={modalItem as unknown as Technology} onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)} />
            )}
            {tab === 'courses' && (
              <CourseForm
                item={modalItem as unknown as Course}
                onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)}
                onUploadCertificate={async (file) => {
                  const asset = await uploadFile(file, 'certificate');
                  return asset.url;
                }}
              />
            )}
            {tab === 'roadmap' && (
              <RoadmapForm item={modalItem as unknown as RoadmapPhase} onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)} />
            )}
            {tab === 'pillars' && (
              <PillarForm item={modalItem as unknown as Pillar} onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)} />
            )}
            {tab === 'achievements' && (
              <AchievementForm item={modalItem as unknown as Achievement} onChange={(v) => setModalItem(v as unknown as Record<string, unknown>)} />
            )}

            <div className="flex justify-end gap-2 border-t border-slate-800 pt-4">
              <Button type="button" variant="secondary" onClick={() => setModalItem(null)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </Card>
  );
};

const EducationForm: React.FC<{ item: Education; onChange: (v: Education) => void }> = ({ item, onChange }) => (
  <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Instituição">
        <input required value={item.institution} onChange={(e) => onChange({ ...item, institution: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Curso">
        <input required value={item.course} onChange={(e) => onChange({ ...item, course: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <InputLabel label="Nível">
        <select value={item.level} onChange={(e) => onChange({ ...item, level: e.target.value })} className={inputClass}>
          <option value="Graduação">Graduação</option>
          <option value="Técnico">Técnico</option>
          <option value="Pós-graduação">Pós-graduação</option>
          <option value="Outro">Outro</option>
        </select>
      </InputLabel>
      <InputLabel label="Status">
        <select value={item.status} onChange={(e) => onChange({ ...item, status: e.target.value })} className={inputClass}>
          <option value="Em andamento">Em andamento</option>
          <option value="Concluído">Concluído</option>
          <option value="Planejado">Planejado</option>
        </select>
      </InputLabel>
      <InputLabel label="Ordem">
        <input type="number" value={item.sortOrder} onChange={(e) => onChange({ ...item, sortOrder: Number(e.target.value) })} className={inputClass} />
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <InputLabel label="Início">
        <input value={item.startPeriod} onChange={(e) => onChange({ ...item, startPeriod: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Fim">
        <input value={item.endPeriod} onChange={(e) => onChange({ ...item, endPeriod: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Previsão de conclusão">
        <input value={item.expectedEnd} onChange={(e) => onChange({ ...item, expectedEnd: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <InputLabel label="Descrição">
      <textarea rows={3} value={item.description} onChange={(e) => onChange({ ...item, description: e.target.value })} className={inputClass} />
    </InputLabel>
    <LinesTextarea label="Destaques" value={item.highlights} onChange={(highlights) => onChange({ ...item, highlights })} />
  </div>
);

const ExperienceForm: React.FC<{ item: Experience; onChange: (v: Experience) => void }> = ({ item, onChange }) => (
  <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Organização / Área">
        <input required value={item.organization} onChange={(e) => onChange({ ...item, organization: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Cargo / Atuação">
        <input required value={item.role} onChange={(e) => onChange({ ...item, role: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <InputLabel label="Natureza">
        <select value={item.employmentType} onChange={(e) => onChange({ ...item, employmentType: e.target.value })} className={inputClass}>
          <option value="Sócio / Empreendedor">Sócio / Empreendedor</option>
          <option value="Atuação Independente / Freelancer">Atuação Independente / Freelancer</option>
          <option value="Estágio">Estágio</option>
          <option value="CLT">CLT</option>
          <option value="Outro">Outro</option>
        </select>
      </InputLabel>
      <InputLabel label="Período inicial">
        <input value={item.startPeriod} onChange={(e) => onChange({ ...item, startPeriod: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Período final">
        <input value={item.endPeriod} onChange={(e) => onChange({ ...item, endPeriod: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <label className="flex items-center gap-2 text-xs text-slate-300">
      <input type="checkbox" checked={item.isCurrent} onChange={(e) => onChange({ ...item, isCurrent: e.target.checked })} />
      Atuação em andamento
    </label>
    <InputLabel label="Resumo">
      <textarea rows={2} value={item.summary} onChange={(e) => onChange({ ...item, summary: e.target.value })} className={inputClass} />
    </InputLabel>
    <LinesTextarea label="Principais atividades" value={item.activities} onChange={(activities) => onChange({ ...item, activities })} />
    <LinesTextarea label="Competências desenvolvidas" value={item.skills} onChange={(skills) => onChange({ ...item, skills })} />
    <InputLabel label="Contribuição para atuação em tecnologia">
      <textarea rows={2} value={item.techImpact} onChange={(e) => onChange({ ...item, techImpact: e.target.value })} className={inputClass} />
    </InputLabel>
    <LinesTextarea label="Tecnologias relacionadas" value={item.relatedTechs} onChange={(relatedTechs) => onChange({ ...item, relatedTechs })} />
  </div>
);

const ProjectForm: React.FC<{
  item: Project;
  onChange: (v: Project) => void;
  onUploadImage: (file: File) => Promise<string>;
}> = ({ item, onChange, onUploadImage }) => (
  <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Título">
        <input required value={item.title} onChange={(e) => onChange({ ...item, title: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Slug">
        <input required value={item.slug} onChange={(e) => onChange({ ...item, slug: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <InputLabel label="Categoria">
        <input value={item.category} onChange={(e) => onChange({ ...item, category: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Status">
        <select value={item.status} onChange={(e) => onChange({ ...item, status: e.target.value })} className={inputClass}>
          <option value="Publicado">Publicado</option>
          <option value="Concluído">Concluído</option>
          <option value="Em desenvolvimento">Em desenvolvimento</option>
          <option value="Conceito">Conceito</option>
        </select>
      </InputLabel>
      <InputLabel label="Ordem">
        <input type="number" value={item.sortOrder} onChange={(e) => onChange({ ...item, sortOrder: Number(e.target.value) })} className={inputClass} />
      </InputLabel>
    </div>
    <InputLabel label="Subtítulo">
      <input value={item.subtitle} onChange={(e) => onChange({ ...item, subtitle: e.target.value })} className={inputClass} />
    </InputLabel>
    <InputLabel label="Descrição curta">
      <textarea rows={2} value={item.shortDescription} onChange={(e) => onChange({ ...item, shortDescription: e.target.value })} className={inputClass} />
    </InputLabel>
    <InputLabel label="Descrição completa">
      <textarea rows={3} value={item.fullDescription} onChange={(e) => onChange({ ...item, fullDescription: e.target.value })} className={inputClass} />
    </InputLabel>
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Objetivo do sistema">
        <textarea rows={2} value={item.objective} onChange={(e) => onChange({ ...item, objective: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Público-alvo">
        <textarea rows={2} value={item.targetAudience} onChange={(e) => onChange({ ...item, targetAudience: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Link de demonstração / Site">
        <input value={item.liveUrl} onChange={(e) => onChange({ ...item, liveUrl: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Repositório GitHub">
        <input value={item.githubUrl} onChange={(e) => onChange({ ...item, githubUrl: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <InputLabel label="Resultado de testes (opcional)">
      <input value={item.testResults} onChange={(e) => onChange({ ...item, testResults: e.target.value })} placeholder="Ex.: 5 testes aprovados (Pytest)" className={inputClass} />
    </InputLabel>
    <div className="grid gap-3 sm:grid-cols-2">
      <LinesTextarea label="Tecnologias utilizadas" value={item.technologies} onChange={(technologies) => onChange({ ...item, technologies })} />
      <LinesTextarea label="Funcionalidades" value={item.features} onChange={(features) => onChange({ ...item, features })} />
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <LinesTextarea label="Etapas de desenvolvimento" value={item.developmentSteps} onChange={(developmentSteps) => onChange({ ...item, developmentSteps })} />
      <LinesTextarea label="Próximas melhorias" value={item.nextImprovements} onChange={(nextImprovements) => onChange({ ...item, nextImprovements })} />
    </div>
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-300">Imagens do projeto</span>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700">
          <Upload className="h-3.5 w-3.5" />
          Upload imagem
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const url = await onUploadImage(file);
              onChange({ ...item, images: [...item.images, url] });
            }}
          />
        </label>
      </div>
      <LinesTextarea label="URLs das imagens" value={item.images} onChange={(images) => onChange({ ...item, images })} rows={2} />
    </div>
    <label className="flex items-center gap-2 text-xs text-slate-300">
      <input type="checkbox" checked={item.featured} onChange={(e) => onChange({ ...item, featured: e.target.checked })} />
      Exibir como projeto em destaque na Home
    </label>
  </div>
);

const TechnologyForm: React.FC<{ item: Technology; onChange: (v: Technology) => void }> = ({ item, onChange }) => (
  <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Nome da tecnologia">
        <input required value={item.name} onChange={(e) => onChange({ ...item, name: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Categoria">
        <select value={item.category} onChange={(e) => onChange({ ...item, category: e.target.value as TechCategory })} className={inputClass}>
          <option value="Linguagens de programação">Linguagens de programação</option>
          <option value="Frontend">Frontend</option>
          <option value="Backend">Backend</option>
          <option value="Banco de dados">Banco de dados</option>
          <option value="Ferramentas e ambiente">Ferramentas e ambiente</option>
          <option value="Fundamentos">Fundamentos</option>
        </select>
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <InputLabel label="Familiaridade (sem percentuais)">
        <select value={item.familiarity} onChange={(e) => onChange({ ...item, familiarity: e.target.value as FamiliarityLevel })} className={inputClass}>
          <option value="Base sólida">Base sólida</option>
          <option value="Prática constante">Prática constante</option>
          <option value="Em desenvolvimento">Em desenvolvimento</option>
          <option value="Explorando">Explorando</option>
          <option value="Não definido">Não definido</option>
        </select>
      </InputLabel>
      <InputLabel label="Ícone">
        <input value={item.iconKey} onChange={(e) => onChange({ ...item, iconKey: e.target.value })} placeholder="code, database, server..." className={inputClass} />
      </InputLabel>
      <InputLabel label="Ordem">
        <input type="number" value={item.sortOrder} onChange={(e) => onChange({ ...item, sortOrder: Number(e.target.value) })} className={inputClass} />
      </InputLabel>
    </div>
    <InputLabel label="Observações">
      <textarea rows={2} value={item.notes} onChange={(e) => onChange({ ...item, notes: e.target.value })} className={inputClass} />
    </InputLabel>
  </div>
);

const CourseForm: React.FC<{
  item: Course;
  onChange: (v: Course) => void;
  onUploadCertificate: (file: File) => Promise<string>;
}> = ({ item, onChange, onUploadCertificate }) => (
  <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Nome do curso / formação">
        <input required value={item.title} onChange={(e) => onChange({ ...item, title: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Instituição">
        <input required value={item.institution} onChange={(e) => onChange({ ...item, institution: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <InputLabel label="Tipo">
        <select value={item.category} onChange={(e) => onChange({ ...item, category: e.target.value as CourseCategory })} className={inputClass}>
          <option value="Formação">Formação</option>
          <option value="Curso Livre">Curso Livre</option>
          <option value="Treinamento">Treinamento</option>
          <option value="Certificação">Certificação</option>
        </select>
      </InputLabel>
      <InputLabel label="Status">
        <select value={item.status} onChange={(e) => onChange({ ...item, status: e.target.value as CourseStatus })} className={inputClass}>
          <option value="Não iniciado">Não iniciado</option>
          <option value="Em andamento">Em andamento</option>
          <option value="Concluído">Concluído</option>
        </select>
      </InputLabel>
      <InputLabel label="Ordem">
        <input type="number" value={item.sortOrder} onChange={(e) => onChange({ ...item, sortOrder: Number(e.target.value) })} className={inputClass} />
      </InputLabel>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Data de início">
        <input type="date" value={item.startDate} onChange={(e) => onChange({ ...item, startDate: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Data de conclusão">
        <input type="date" value={item.endDate} onChange={(e) => onChange({ ...item, endDate: e.target.value })} className={inputClass} />
      </InputLabel>
    </div>
    <InputLabel label="Descrição">
      <textarea rows={2} value={item.description} onChange={(e) => onChange({ ...item, description: e.target.value })} className={inputClass} />
    </InputLabel>
    <LinesTextarea label="Conteúdos estudados" value={item.contents} onChange={(contents) => onChange({ ...item, contents })} />
    <InputLabel label="Link externo">
      <input value={item.externalUrl} onChange={(e) => onChange({ ...item, externalUrl: e.target.value })} className={inputClass} />
    </InputLabel>
    <div className="space-y-2 rounded-lg border border-slate-800 bg-[#060A12] p-3">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" checked={item.hasCertificate} onChange={(e) => onChange({ ...item, hasCertificate: e.target.checked })} />
          Possui certificado formal cadastrado
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700">
          <Upload className="h-3.5 w-3.5" />
          Upload certificado
          <input
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const url = await onUploadCertificate(file);
              onChange({ ...item, certificateUrl: url, hasCertificate: true });
            }}
          />
        </label>
      </div>
      <InputLabel label="Link / URL do certificado">
        <input value={item.certificateUrl} onChange={(e) => onChange({ ...item, certificateUrl: e.target.value, hasCertificate: Boolean(e.target.value.trim()) })} className={inputClass} />
      </InputLabel>
    </div>
    <InputLabel label="Observações">
      <textarea rows={2} value={item.notes} onChange={(e) => onChange({ ...item, notes: e.target.value })} className={inputClass} />
    </InputLabel>
  </div>
);

const RoadmapForm: React.FC<{ item: RoadmapPhase; onChange: (v: RoadmapPhase) => void }> = ({ item, onChange }) => {
  const updateObjective = (idx: number, patch: Partial<RoadmapObjective>) => {
    const next = item.objectives.map((o, i) => (i === idx ? { ...o, ...patch } : o));
    onChange({ ...item, objectives: next });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <InputLabel label="Ano / Marco">
          <input required value={item.yearLabel} onChange={(e) => onChange({ ...item, yearLabel: e.target.value })} className={inputClass} />
        </InputLabel>
        <InputLabel label="Título da fase">
          <input required value={item.title} onChange={(e) => onChange({ ...item, title: e.target.value })} className={inputClass} />
        </InputLabel>
        <InputLabel label="Status">
          <select value={item.status} onChange={(e) => onChange({ ...item, status: e.target.value as RoadmapPhase['status'] })} className={inputClass}>
            <option value="Em andamento">Em andamento</option>
            <option value="Planejado">Planejado</option>
            <option value="Concluído">Concluído</option>
          </select>
        </InputLabel>
      </div>
      <InputLabel label="Subtítulo da fase">
        <input value={item.phaseSubtitle} onChange={(e) => onChange({ ...item, phaseSubtitle: e.target.value })} className={inputClass} />
      </InputLabel>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" checked={item.isFuturePlan} onChange={(e) => onChange({ ...item, isFuturePlan: e.target.checked })} />
        Marcar como planejamento futuro (não concluído)
      </label>
      <InputLabel label="Descrição">
        <textarea rows={2} value={item.description} onChange={(e) => onChange({ ...item, description: e.target.value })} className={inputClass} />
      </InputLabel>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-300">Objetivos da fase</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              onChange({
                ...item,
                objectives: [...item.objectives, { id: `obj-${Date.now()}`, text: '', status: 'planejado' }],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Objetivo
          </Button>
        </div>
        {item.objectives.map((obj, idx) => (
          <div key={obj.id} className="flex items-center gap-2">
            <input
              value={obj.text}
              onChange={(e) => updateObjective(idx, { text: e.target.value })}
              placeholder="Descrição do objetivo..."
              className={inputClass}
            />
            <select
              value={obj.status}
              onChange={(e) => updateObjective(idx, { status: e.target.value as RoadmapObjective['status'] })}
              className="rounded-lg border border-slate-800 bg-[#060A12] px-2.5 py-2 text-xs text-slate-200"
            >
              <option value="planejado">Planejado</option>
              <option value="em_progresso">Em progresso</option>
              <option value="concluido">Concluído</option>
            </select>
            <button
              type="button"
              onClick={() => onChange({ ...item, objectives: item.objectives.filter((_, i) => i !== idx) })}
              className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const PillarForm: React.FC<{ item: Pillar; onChange: (v: Pillar) => void }> = ({ item, onChange }) => (
  <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Título">
        <input required value={item.title} onChange={(e) => onChange({ ...item, title: e.target.value })} className={inputClass} />
      </InputLabel>
      <InputLabel label="Status">
        <select value={item.status} onChange={(e) => onChange({ ...item, status: e.target.value as Pillar['status'] })} className={inputClass}>
          <option value="Em foco">Em foco</option>
          <option value="Ativo">Ativo</option>
          <option value="Planejado">Planejado</option>
        </select>
      </InputLabel>
    </div>
    <InputLabel label="Subtítulo">
      <input value={item.subtitle} onChange={(e) => onChange({ ...item, subtitle: e.target.value })} className={inputClass} />
    </InputLabel>
    <InputLabel label="Descrição">
      <textarea rows={2} value={item.description} onChange={(e) => onChange({ ...item, description: e.target.value })} className={inputClass} />
    </InputLabel>
    <LinesTextarea label="Objetivos" value={item.objectives} onChange={(objectives) => onChange({ ...item, objectives })} />
    <LinesTextarea label="Atividades" value={item.activities} onChange={(activities) => onChange({ ...item, activities })} />
    <InputLabel label="Nota de progresso">
      <input value={item.progressNote} onChange={(e) => onChange({ ...item, progressNote: e.target.value })} className={inputClass} />
    </InputLabel>
  </div>
);

const AchievementForm: React.FC<{ item: Achievement; onChange: (v: Achievement) => void }> = ({ item, onChange }) => (
  <div className="space-y-4">
    <InputLabel label="Título da conquista">
      <input required value={item.title} onChange={(e) => onChange({ ...item, title: e.target.value })} className={inputClass} />
    </InputLabel>
    <div className="grid gap-3 sm:grid-cols-2">
      <InputLabel label="Categoria">
        <input value={item.category} onChange={(e) => onChange({ ...item, category: e.target.value })} placeholder="Projeto, Técnica, Acadêmica..." className={inputClass} />
      </InputLabel>
      <InputLabel label="Data">
        <input value={item.achievedDate} onChange={(e) => onChange({ ...item, achievedDate: e.target.value })} placeholder="Ex.: Março de 2026" className={inputClass} />
      </InputLabel>
    </div>
    <InputLabel label="Descrição">
      <textarea rows={3} value={item.description} onChange={(e) => onChange({ ...item, description: e.target.value })} className={inputClass} />
    </InputLabel>
    <InputLabel label="Link de evidência (opcional)">
      <input value={item.relatedUrl} onChange={(e) => onChange({ ...item, relatedUrl: e.target.value })} className={inputClass} />
    </InputLabel>
    <label className="flex items-center gap-2 text-xs text-slate-300">
      <input type="checkbox" checked={item.isCompleted} onChange={(e) => onChange({ ...item, isCompleted: e.target.checked })} />
      Conquista já realizada (desmarque se for uma meta futura)
    </label>
  </div>
);
