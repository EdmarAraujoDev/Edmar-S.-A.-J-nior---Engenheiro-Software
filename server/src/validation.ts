import { z } from 'zod';

const stringArray = z.array(z.string()).default([]);

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Nome completo obrigatório'),
  displayName: z.string().min(2, 'Nome profissional obrigatório'),
  title: z.string().min(2, 'Título profissional obrigatório'),
  location: z.string().min(2, 'Localização obrigatória'),
  linkedinUrl: z.string().default(''),
  githubUrl: z.string().default(''),
  email: z.string().default(''),
  headline: z.string().default(''),
  bioParagraphs: z.array(z.string()).default([]),
  careerObjective: z.string().default(''),
  resumeUrl: z.string().default(''),
  resumeFileName: z.string().default(''),
  avatarUrl: z.string().default(''),
});

export const educationSchema = z.object({
  id: z.string().min(1),
  institution: z.string().min(2, 'Instituição obrigatória'),
  course: z.string().min(2, 'Curso obrigatório'),
  level: z.string().min(1, 'Nível obrigatório'),
  startPeriod: z.string().default(''),
  endPeriod: z.string().default(''),
  expectedEnd: z.string().default(''),
  status: z.string().min(1),
  description: z.string().default(''),
  highlights: stringArray,
  sortOrder: z.number().int().default(0),
});

export const experienceSchema = z.object({
  id: z.string().min(1),
  organization: z.string().min(2, 'Organização obrigatória'),
  role: z.string().min(2, 'Cargo ou atuação obrigatório'),
  employmentType: z.string().min(1),
  startPeriod: z.string().default(''),
  endPeriod: z.string().default(''),
  isCurrent: z.boolean().default(false),
  summary: z.string().default(''),
  activities: stringArray,
  skills: stringArray,
  techImpact: z.string().default(''),
  relatedTechs: stringArray,
  sortOrder: z.number().int().default(0),
});

export const projectSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(2, 'Título obrigatório'),
  subtitle: z.string().default(''),
  category: z.string().default(''),
  status: z.string().min(1),
  shortDescription: z.string().default(''),
  fullDescription: z.string().default(''),
  objective: z.string().default(''),
  targetAudience: z.string().default(''),
  features: stringArray,
  technologies: stringArray,
  developmentSteps: stringArray,
  nextImprovements: stringArray,
  technicalHighlights: stringArray,
  testResults: z.string().default(''),
  liveUrl: z.string().default(''),
  githubUrl: z.string().default(''),
  images: stringArray,
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export const technologySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Nome obrigatório'),
  category: z.enum([
    'Linguagens de programação',
    'Frontend',
    'Backend',
    'Banco de dados',
    'Ferramentas e ambiente',
    'Fundamentos',
  ]),
  familiarity: z.enum([
    'Base sólida',
    'Prática constante',
    'Em desenvolvimento',
    'Explorando',
    'Não definido',
  ]),
  iconKey: z.string().default('code'),
  notes: z.string().default(''),
  sortOrder: z.number().int().default(0),
});

export const courseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2, 'Nome do curso obrigatório'),
  institution: z.string().min(2, 'Instituição obrigatória'),
  category: z.enum(['Formação', 'Curso Livre', 'Treinamento', 'Certificação']),
  description: z.string().default(''),
  contents: stringArray,
  contentGroups: z
    .array(
      z.object({
        group: z.string(),
        items: z.array(z.string()),
      })
    )
    .default([]),
  status: z.enum(['Não iniciado', 'Em andamento', 'Concluído']),
  startDate: z.string().default(''),
  endDate: z.string().default(''),
  externalUrl: z.string().default(''),
  certificateUrl: z.string().default(''),
  hasCertificate: z.boolean().default(false),
  notes: z.string().default(''),
  sortOrder: z.number().int().default(0),
});

export const roadmapSchema = z.object({
  id: z.string().min(1),
  yearLabel: z.string().min(2, 'Ano obrigatório'),
  title: z.string().min(2, 'Título da fase obrigatório'),
  phaseSubtitle: z.string().default(''),
  isFuturePlan: z.boolean().default(true),
  status: z.enum(['Em andamento', 'Planejado', 'Concluído']),
  description: z.string().default(''),
  objectives: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
        status: z.enum(['planejado', 'em_progresso', 'concluido']),
      })
    )
    .default([]),
  sortOrder: z.number().int().default(0),
});

export const pillarSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  subtitle: z.string().default(''),
  description: z.string().default(''),
  iconKey: z.string().default('layers'),
  objectives: stringArray,
  activities: stringArray,
  progressNote: z.string().default(''),
  status: z.enum(['Ativo', 'Em foco', 'Planejado']),
  sortOrder: z.number().int().default(0),
});

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2, 'Título da tarefa obrigatório'),
  description: z.string().default(''),
  notes: z.string().default(''),
  status: z.enum(['Backlog', 'A fazer', 'Em andamento', 'Em revisão', 'Concluído']),
  priority: z.enum(['Baixa', 'Média', 'Alta', 'Urgente']),
  category: z.enum([
    'Desenvolvimento',
    'Estudos',
    'Projetos',
    'Inteligência Artificial',
    'Engenharia de Software',
    'Cursos',
    'Carreira',
    'Inglês',
    'Ideias e experimentos',
  ]),
  dueDate: z.string().default(''),
  projectId: z.string().default(''),
  roadmapPhaseId: z.string().default(''),
  roadmapObjectiveId: z.string().default(''),
  pillarId: z.string().default(''),
  createdAt: z.string().default(''),
  updatedAt: z.string().default(''),
  completedAt: z.string().default(''),
});

export const achievementSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2, 'Título obrigatório'),
  description: z.string().default(''),
  category: z.string().default('Técnica'),
  achievedDate: z.string().default(''),
  isCompleted: z.boolean().default(true),
  relatedUrl: z.string().default(''),
  sortOrder: z.number().int().default(0),
});

export const loginSchema = z.object({
  username: z.string().min(1, 'Usuário obrigatório'),
  password: z.string().min(1, 'Senha obrigatória'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, 'Nova senha deve ter pelo menos 6 caracteres'),
});
