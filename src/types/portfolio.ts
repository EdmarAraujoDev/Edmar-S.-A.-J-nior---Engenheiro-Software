export type FamiliarityLevel =
  | 'Base sólida'
  | 'Prática constante'
  | 'Em desenvolvimento'
  | 'Explorando'
  | 'Não definido';

export type TechCategory =
  | 'Linguagens de programação'
  | 'Frontend'
  | 'Backend'
  | 'Banco de dados'
  | 'Ferramentas e ambiente'
  | 'Fundamentos';

export type CourseStatus = 'Não iniciado' | 'Em andamento' | 'Concluído';
export type CourseCategory = 'Formação' | 'Curso Livre' | 'Treinamento' | 'Certificação';

export type TaskStatus = 'Backlog' | 'A fazer' | 'Em andamento' | 'Em revisão' | 'Concluído';
export type TaskPriority = 'Baixa' | 'Média' | 'Alta' | 'Urgente';
export type TaskCategory =
  | 'Desenvolvimento'
  | 'Estudos'
  | 'Projetos'
  | 'Inteligência Artificial'
  | 'Engenharia de Software'
  | 'Cursos'
  | 'Carreira'
  | 'Inglês'
  | 'Ideias e experimentos';

export interface Profile {
  id: number;
  fullName: string;
  displayName: string;
  title: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  email: string;
  headline: string;
  bioParagraphs: string[];
  careerObjective: string;
  resumeUrl: string;
  resumeFileName: string;
  avatarUrl: string;
  updatedAt: string;
}

export interface Education {
  id: string;
  institution: string;
  course: string;
  level: string;
  startPeriod: string;
  endPeriod: string;
  expectedEnd: string;
  status: string;
  description: string;
  highlights: string[];
  sortOrder: number;
}

export interface Experience {
  id: string;
  organization: string;
  role: string;
  employmentType: string;
  startPeriod: string;
  endPeriod: string;
  isCurrent: boolean;
  summary: string;
  activities: string[];
  skills: string[];
  techImpact: string;
  relatedTechs: string[];
  sortOrder: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  status: string;
  shortDescription: string;
  fullDescription: string;
  objective: string;
  targetAudience: string;
  features: string[];
  technologies: string[];
  developmentSteps: string[];
  nextImprovements: string[];
  technicalHighlights: string[];
  testResults: string;
  liveUrl: string;
  githubUrl: string;
  images: string[];
  featured: boolean;
  sortOrder: number;
}

export interface Technology {
  id: string;
  name: string;
  category: TechCategory;
  familiarity: FamiliarityLevel;
  iconKey: string;
  notes: string;
  sortOrder: number;
}

export interface CourseContentGroup {
  group: string;
  items: string[];
}

export interface Course {
  id: string;
  title: string;
  institution: string;
  category: CourseCategory;
  description: string;
  contents: string[];
  contentGroups: CourseContentGroup[];
  status: CourseStatus;
  startDate: string;
  endDate: string;
  externalUrl: string;
  certificateUrl: string;
  hasCertificate: boolean;
  notes: string;
  sortOrder: number;
}

export interface RoadmapObjective {
  id: string;
  text: string;
  status: 'planejado' | 'em_progresso' | 'concluido';
}

export interface RoadmapPhase {
  id: string;
  yearLabel: string;
  title: string;
  phaseSubtitle: string;
  isFuturePlan: boolean;
  status: 'Em andamento' | 'Planejado' | 'Concluído';
  description: string;
  objectives: RoadmapObjective[];
  sortOrder: number;
}

export interface Pillar {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  iconKey: string;
  objectives: string[];
  activities: string[];
  progressNote: string;
  status: 'Ativo' | 'Em foco' | 'Planejado';
  sortOrder: number;
}

export interface WorkspaceTask {
  id: string;
  title: string;
  description: string;
  notes: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string;
  projectId: string;
  roadmapPhaseId: string;
  roadmapObjectiveId: string;
  pillarId: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string;
}

export interface ActivityLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  summary: string;
  details: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: string;
  achievedDate: string;
  isCompleted: boolean;
  relatedUrl: string;
  sortOrder: number;
}

export interface DashboardMetrics {
  totalProjects: number;
  totalCourses: number;
  coursesInProgress: number;
  coursesCompleted: number;
  tasksCompleted: number;
  tasksInProgress: number;
  tasksPending: number;
  roadmapObjectivesCompleted: number;
  roadmapObjectivesTotal: number;
  totalTechnologies: number;
  totalAchievements: number;
}

export interface PortfolioData {
  profile: Profile;
  education: Education[];
  experiences: Experience[];
  projects: Project[];
  technologies: Technology[];
  courses: Course[];
  roadmapPhases: RoadmapPhase[];
  pillars: Pillar[];
  tasks: WorkspaceTask[];
  achievements: Achievement[];
  activityLogs: ActivityLog[];
  metrics: DashboardMetrics;
}
