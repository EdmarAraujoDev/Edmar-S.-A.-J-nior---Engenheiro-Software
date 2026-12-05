import crypto from 'node:crypto';
import type {
  Achievement,
  ActivityLog,
  Course,
  DashboardMetrics,
  Education,
  Experience,
  Pillar,
  PortfolioData,
  Profile,
  Project,
  RoadmapPhase,
  Technology,
  WorkspaceTask,
} from '../../../src/types/portfolio.js';
import type { DbAdapter } from './database.js';
import {
  SEED_ACHIEVEMENTS,
  SEED_COURSES,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_PILLARS,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_ROADMAP_PHASES,
  SEED_TECHNOLOGIES,
  createSeedLogs,
  createSeedTasks,
} from './seedData.js';

export interface MediaAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  category: string;
  createdAt: string;
}

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function toBool(val: unknown): boolean {
  return val === 1 || val === true || val === '1' || val === 'true';
}

export class PortfolioRepository {
  constructor(private readonly db: DbAdapter) {}

  async seedIfEmpty(): Promise<void> {
    const existingProfile = await this.db.get<{ id: number }>('SELECT id FROM profile WHERE id = 1');
    if (existingProfile) return;

    const now = new Date().toISOString();

    await this.db.execute(
      `INSERT INTO profile (
        id, full_name, display_name, title, location, linkedin_url, github_url, email,
        headline, bio_paragraphs, career_objective, resume_url, resume_file_name, avatar_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO NOTHING`,
      [
        1,
        SEED_PROFILE.fullName,
        SEED_PROFILE.displayName,
        SEED_PROFILE.title,
        SEED_PROFILE.location,
        SEED_PROFILE.linkedinUrl,
        SEED_PROFILE.githubUrl,
        SEED_PROFILE.email,
        SEED_PROFILE.headline,
        JSON.stringify(SEED_PROFILE.bioParagraphs),
        SEED_PROFILE.careerObjective,
        SEED_PROFILE.resumeUrl,
        SEED_PROFILE.resumeFileName,
        SEED_PROFILE.avatarUrl,
        now,
      ]
    );

    for (const item of SEED_EDUCATION) {
      await this.upsertEducation(item, false);
    }
    for (const item of SEED_EXPERIENCES) {
      await this.upsertExperience(item, false);
    }
    for (const item of SEED_PROJECTS) {
      await this.upsertProject(item, false);
    }
    for (const item of SEED_TECHNOLOGIES) {
      await this.upsertTechnology(item, false);
    }
    for (const item of SEED_COURSES) {
      await this.upsertCourse(item, false);
    }
    for (const item of SEED_ROADMAP_PHASES) {
      await this.upsertRoadmapPhase(item, false);
    }
    for (const item of SEED_PILLARS) {
      await this.upsertPillar(item, false);
    }
    for (const item of SEED_ACHIEVEMENTS) {
      await this.upsertAchievement(item, false);
    }
    for (const task of createSeedTasks(now)) {
      await this.upsertTask(task, false);
    }
    for (const log of createSeedLogs(now)) {
      await this.db.execute(
        `INSERT INTO activity_logs (id, entity_type, entity_id, action, summary, details, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [log.id, log.entityType, log.entityId, log.action, log.summary, log.details, log.createdAt]
      );
    }
  }

  async logActivity(entityType: string, entityId: string, action: string, summary: string, details = ''): Promise<void> {
    const id = `log-${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();
    await this.db.execute(
      `INSERT INTO activity_logs (id, entity_type, entity_id, action, summary, details, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, entityType, entityId, action, summary, details, createdAt]
    );
  }

  async getProfile(): Promise<Profile> {
    const row = await this.db.get<Record<string, unknown>>('SELECT * FROM profile WHERE id = 1');
    if (!row) {
      return { ...SEED_PROFILE, updatedAt: new Date().toISOString() };
    }
    return {
      id: Number(row.id),
      fullName: String(row.full_name),
      displayName: String(row.display_name),
      title: String(row.title),
      location: String(row.location),
      linkedinUrl: String(row.linkedin_url),
      githubUrl: String(row.github_url),
      email: String(row.email ?? ''),
      headline: String(row.headline ?? ''),
      bioParagraphs: parseJson<string[]>(row.bio_paragraphs, []),
      careerObjective: String(row.career_objective ?? ''),
      resumeUrl: String(row.resume_url ?? ''),
      resumeFileName: String(row.resume_file_name ?? ''),
      avatarUrl: String(row.avatar_url ?? ''),
      updatedAt: String(row.updated_at),
    };
  }

  async updateProfile(profile: Omit<Profile, 'id' | 'updatedAt'>): Promise<Profile> {
    const now = new Date().toISOString();
    await this.db.execute(
      `UPDATE profile SET
        full_name = ?, display_name = ?, title = ?, location = ?, linkedin_url = ?, github_url = ?,
        email = ?, headline = ?, bio_paragraphs = ?, career_objective = ?, resume_url = ?,
        resume_file_name = ?, avatar_url = ?, updated_at = ?
       WHERE id = 1`,
      [
        profile.fullName,
        profile.displayName,
        profile.title,
        profile.location,
        profile.linkedinUrl,
        profile.githubUrl,
        profile.email,
        profile.headline,
        JSON.stringify(profile.bioParagraphs),
        profile.careerObjective,
        profile.resumeUrl,
        profile.resumeFileName,
        profile.avatarUrl,
        now,
      ]
    );
    await this.logActivity('profile', '1', 'update', 'Perfil profissional atualizado');
    return this.getProfile();
  }

  async listEducation(): Promise<Education[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM education ORDER BY sort_order ASC, institution ASC');
    return rows.map((r) => ({
      id: String(r.id),
      institution: String(r.institution),
      course: String(r.course),
      level: String(r.level),
      startPeriod: String(r.start_period ?? ''),
      endPeriod: String(r.end_period ?? ''),
      expectedEnd: String(r.expected_end ?? ''),
      status: String(r.status),
      description: String(r.description ?? ''),
      highlights: parseJson<string[]>(r.highlights, []),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertEducation(item: Education, log = true): Promise<Education> {
    const existing = await this.db.get('SELECT id FROM education WHERE id = ?', [item.id]);
    if (existing) {
      await this.db.execute(
        `UPDATE education SET institution=?, course=?, level=?, start_period=?, end_period=?, expected_end=?, status=?, description=?, highlights=?, sort_order=? WHERE id=?`,
        [item.institution, item.course, item.level, item.startPeriod, item.endPeriod, item.expectedEnd, item.status, item.description, JSON.stringify(item.highlights), item.sortOrder, item.id]
      );
      if (log) await this.logActivity('education', item.id, 'update', `Formação atualizada: ${item.course} (${item.institution})`);
    } else {
      await this.db.execute(
        `INSERT INTO education (id, institution, course, level, start_period, end_period, expected_end, status, description, highlights, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.institution, item.course, item.level, item.startPeriod, item.endPeriod, item.expectedEnd, item.status, item.description, JSON.stringify(item.highlights), item.sortOrder]
      );
      if (log) await this.logActivity('education', item.id, 'create', `Formação adicionada: ${item.course} (${item.institution})`);
    }
    return item;
  }

  async deleteById(table: string, entityType: string, id: string, label: string): Promise<void> {
    await this.db.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
    await this.logActivity(entityType, id, 'delete', `${label} removido(a)`);
  }

  async listExperiences(): Promise<Experience[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM experiences ORDER BY sort_order ASC, organization ASC');
    return rows.map((r) => ({
      id: String(r.id),
      organization: String(r.organization),
      role: String(r.role),
      employmentType: String(r.employment_type),
      startPeriod: String(r.start_period ?? ''),
      endPeriod: String(r.end_period ?? ''),
      isCurrent: toBool(r.is_current),
      summary: String(r.summary ?? ''),
      activities: parseJson<string[]>(r.activities, []),
      skills: parseJson<string[]>(r.skills, []),
      techImpact: String(r.tech_impact ?? ''),
      relatedTechs: parseJson<string[]>(r.related_techs, []),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertExperience(item: Experience, log = true): Promise<Experience> {
    const existing = await this.db.get('SELECT id FROM experiences WHERE id = ?', [item.id]);
    const isCurrentInt = item.isCurrent ? 1 : 0;
    if (existing) {
      await this.db.execute(
        `UPDATE experiences SET organization=?, role=?, employment_type=?, start_period=?, end_period=?, is_current=?, summary=?, activities=?, skills=?, tech_impact=?, related_techs=?, sort_order=? WHERE id=?`,
        [item.organization, item.role, item.employmentType, item.startPeriod, item.endPeriod, isCurrentInt, item.summary, JSON.stringify(item.activities), JSON.stringify(item.skills), item.techImpact, JSON.stringify(item.relatedTechs), item.sortOrder, item.id]
      );
      if (log) await this.logActivity('experience', item.id, 'update', `Experiência atualizada: ${item.organization}`);
    } else {
      await this.db.execute(
        `INSERT INTO experiences (id, organization, role, employment_type, start_period, end_period, is_current, summary, activities, skills, tech_impact, related_techs, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.organization, item.role, item.employmentType, item.startPeriod, item.endPeriod, isCurrentInt, item.summary, JSON.stringify(item.activities), JSON.stringify(item.skills), item.techImpact, JSON.stringify(item.relatedTechs), item.sortOrder]
      );
      if (log) await this.logActivity('experience', item.id, 'create', `Experiência adicionada: ${item.organization}`);
    }
    return item;
  }

  async listProjects(): Promise<Project[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM projects ORDER BY sort_order ASC, title ASC');
    return rows.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      title: String(r.title),
      subtitle: String(r.subtitle ?? ''),
      category: String(r.category ?? ''),
      status: String(r.status),
      shortDescription: String(r.short_description ?? ''),
      fullDescription: String(r.full_description ?? ''),
      objective: String(r.objective ?? ''),
      targetAudience: String(r.target_audience ?? ''),
      features: parseJson<string[]>(r.features, []),
      technologies: parseJson<string[]>(r.technologies, []),
      developmentSteps: parseJson<string[]>(r.development_steps, []),
      nextImprovements: parseJson<string[]>(r.next_improvements, []),
      technicalHighlights: parseJson<string[]>(r.technical_highlights, []),
      testResults: String(r.test_results ?? ''),
      liveUrl: String(r.live_url ?? ''),
      githubUrl: String(r.github_url ?? ''),
      images: parseJson<string[]>(r.images, []),
      featured: toBool(r.featured),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertProject(item: Project, log = true): Promise<Project> {
    const existing = await this.db.get('SELECT id FROM projects WHERE id = ?', [item.id]);
    const featuredInt = item.featured ? 1 : 0;
    if (existing) {
      await this.db.execute(
        `UPDATE projects SET slug=?, title=?, subtitle=?, category=?, status=?, short_description=?, full_description=?, objective=?, target_audience=?, features=?, technologies=?, development_steps=?, next_improvements=?, technical_highlights=?, test_results=?, live_url=?, github_url=?, images=?, featured=?, sort_order=? WHERE id=?`,
        [item.slug, item.title, item.subtitle, item.category, item.status, item.shortDescription, item.fullDescription, item.objective, item.targetAudience, JSON.stringify(item.features), JSON.stringify(item.technologies), JSON.stringify(item.developmentSteps), JSON.stringify(item.nextImprovements), JSON.stringify(item.technicalHighlights), item.testResults, item.liveUrl, item.githubUrl, JSON.stringify(item.images), featuredInt, item.sortOrder, item.id]
      );
      if (log) await this.logActivity('project', item.id, 'update', `Projeto atualizado: ${item.title}`);
    } else {
      await this.db.execute(
        `INSERT INTO projects (id, slug, title, subtitle, category, status, short_description, full_description, objective, target_audience, features, technologies, development_steps, next_improvements, technical_highlights, test_results, live_url, github_url, images, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.slug, item.title, item.subtitle, item.category, item.status, item.shortDescription, item.fullDescription, item.objective, item.targetAudience, JSON.stringify(item.features), JSON.stringify(item.technologies), JSON.stringify(item.developmentSteps), JSON.stringify(item.nextImprovements), JSON.stringify(item.technicalHighlights), item.testResults, item.liveUrl, item.githubUrl, JSON.stringify(item.images), featuredInt, item.sortOrder]
      );
      if (log) await this.logActivity('project', item.id, 'create', `Projeto cadastrado: ${item.title}`);
    }
    return item;
  }

  async listTechnologies(): Promise<Technology[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM technologies ORDER BY sort_order ASC, name ASC');
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: String(r.category) as Technology['category'],
      familiarity: String(r.familiarity) as Technology['familiarity'],
      iconKey: String(r.icon_key ?? 'code'),
      notes: String(r.notes ?? ''),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertTechnology(item: Technology, log = true): Promise<Technology> {
    const existing = await this.db.get('SELECT id FROM technologies WHERE id = ?', [item.id]);
    if (existing) {
      await this.db.execute(
        `UPDATE technologies SET name=?, category=?, familiarity=?, icon_key=?, notes=?, sort_order=? WHERE id=?`,
        [item.name, item.category, item.familiarity, item.iconKey, item.notes, item.sortOrder, item.id]
      );
      if (log) await this.logActivity('technology', item.id, 'update', `Tecnologia atualizada: ${item.name} (${item.familiarity})`);
    } else {
      await this.db.execute(
        `INSERT INTO technologies (id, name, category, familiarity, icon_key, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.name, item.category, item.familiarity, item.iconKey, item.notes, item.sortOrder]
      );
      if (log) await this.logActivity('technology', item.id, 'create', `Tecnologia adicionada: ${item.name}`);
    }
    return item;
  }

  async listCourses(): Promise<Course[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM courses ORDER BY sort_order ASC, institution ASC');
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      institution: String(r.institution),
      category: String(r.category) as Course['category'],
      description: String(r.description ?? ''),
      contents: parseJson<string[]>(r.contents, []),
      contentGroups: parseJson<Course['contentGroups']>(r.content_groups, []),
      status: String(r.status) as Course['status'],
      startDate: String(r.start_date ?? ''),
      endDate: String(r.end_date ?? ''),
      externalUrl: String(r.external_url ?? ''),
      certificateUrl: String(r.certificate_url ?? ''),
      hasCertificate: toBool(r.has_certificate),
      notes: String(r.notes ?? ''),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertCourse(item: Course, log = true): Promise<Course> {
    const existing = await this.db.get('SELECT id FROM courses WHERE id = ?', [item.id]);
    const hasCertInt = item.hasCertificate || Boolean(item.certificateUrl.trim()) ? 1 : 0;
    if (existing) {
      await this.db.execute(
        `UPDATE courses SET title=?, institution=?, category=?, description=?, contents=?, content_groups=?, status=?, start_date=?, end_date=?, external_url=?, certificate_url=?, has_certificate=?, notes=?, sort_order=? WHERE id=?`,
        [item.title, item.institution, item.category, item.description, JSON.stringify(item.contents), JSON.stringify(item.contentGroups), item.status, item.startDate, item.endDate, item.externalUrl, item.certificateUrl, hasCertInt, item.notes, item.sortOrder, item.id]
      );
      if (log) await this.logActivity('course', item.id, 'update', `Curso atualizado: ${item.institution} — ${item.title} (${item.status})`);
    } else {
      await this.db.execute(
        `INSERT INTO courses (id, title, institution, category, description, contents, content_groups, status, start_date, end_date, external_url, certificate_url, has_certificate, notes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.title, item.institution, item.category, item.description, JSON.stringify(item.contents), JSON.stringify(item.contentGroups), item.status, item.startDate, item.endDate, item.externalUrl, item.certificateUrl, hasCertInt, item.notes, item.sortOrder]
      );
      if (log) await this.logActivity('course', item.id, 'create', `Curso cadastrado: ${item.institution} — ${item.title}`);
    }
    return { ...item, hasCertificate: hasCertInt === 1 };
  }

  async listRoadmapPhases(): Promise<RoadmapPhase[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM roadmap_phases ORDER BY sort_order ASC, year_label ASC');
    return rows.map((r) => ({
      id: String(r.id),
      yearLabel: String(r.year_label),
      title: String(r.title),
      phaseSubtitle: String(r.phase_subtitle ?? ''),
      isFuturePlan: toBool(r.is_future_plan),
      status: String(r.status) as RoadmapPhase['status'],
      description: String(r.description ?? ''),
      objectives: parseJson<RoadmapPhase['objectives']>(r.objectives, []),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertRoadmapPhase(item: RoadmapPhase, log = true): Promise<RoadmapPhase> {
    const existing = await this.db.get('SELECT id FROM roadmap_phases WHERE id = ?', [item.id]);
    const isFutureInt = item.isFuturePlan ? 1 : 0;
    if (existing) {
      await this.db.execute(
        `UPDATE roadmap_phases SET year_label=?, title=?, phase_subtitle=?, is_future_plan=?, status=?, description=?, objectives=?, sort_order=? WHERE id=?`,
        [item.yearLabel, item.title, item.phaseSubtitle, isFutureInt, item.status, item.description, JSON.stringify(item.objectives), item.sortOrder, item.id]
      );
      if (log) await this.logActivity('roadmap', item.id, 'update', `Career Roadmap atualizado: ${item.yearLabel} — ${item.title}`);
    } else {
      await this.db.execute(
        `INSERT INTO roadmap_phases (id, year_label, title, phase_subtitle, is_future_plan, status, description, objectives, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.yearLabel, item.title, item.phaseSubtitle, isFutureInt, item.status, item.description, JSON.stringify(item.objectives), item.sortOrder]
      );
      if (log) await this.logActivity('roadmap', item.id, 'create', `Fase do Career Roadmap adicionada: ${item.yearLabel} — ${item.title}`);
    }
    return item;
  }

  async listPillars(): Promise<Pillar[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM pillars ORDER BY sort_order ASC');
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      subtitle: String(r.subtitle ?? ''),
      description: String(r.description ?? ''),
      iconKey: String(r.icon_key ?? 'layers'),
      objectives: parseJson<string[]>(r.objectives, []),
      activities: parseJson<string[]>(r.activities, []),
      progressNote: String(r.progress_note ?? ''),
      status: String(r.status) as Pillar['status'],
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertPillar(item: Pillar, log = true): Promise<Pillar> {
    const existing = await this.db.get('SELECT id FROM pillars WHERE id = ?', [item.id]);
    if (existing) {
      await this.db.execute(
        `UPDATE pillars SET title=?, subtitle=?, description=?, icon_key=?, objectives=?, activities=?, progress_note=?, status=?, sort_order=? WHERE id=?`,
        [item.title, item.subtitle, item.description, item.iconKey, JSON.stringify(item.objectives), JSON.stringify(item.activities), item.progressNote, item.status, item.sortOrder, item.id]
      );
      if (log) await this.logActivity('pillar', item.id, 'update', `Pilar atualizado: ${item.title}`);
    } else {
      await this.db.execute(
        `INSERT INTO pillars (id, title, subtitle, description, icon_key, objectives, activities, progress_note, status, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.title, item.subtitle, item.description, item.iconKey, JSON.stringify(item.objectives), JSON.stringify(item.activities), item.progressNote, item.status, item.sortOrder]
      );
      if (log) await this.logActivity('pillar', item.id, 'create', `Pilar criado: ${item.title}`);
    }
    return item;
  }

  async listTasks(): Promise<WorkspaceTask[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM workspace_tasks ORDER BY updated_at DESC');
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      description: String(r.description ?? ''),
      notes: String(r.notes ?? ''),
      status: String(r.status) as WorkspaceTask['status'],
      priority: String(r.priority) as WorkspaceTask['priority'],
      category: String(r.category) as WorkspaceTask['category'],
      dueDate: String(r.due_date ?? ''),
      projectId: String(r.project_id ?? ''),
      roadmapPhaseId: String(r.roadmap_phase_id ?? ''),
      roadmapObjectiveId: String(r.roadmap_objective_id ?? ''),
      pillarId: String(r.pillar_id ?? ''),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
      completedAt: String(r.completed_at ?? ''),
    }));
  }

  async upsertTask(item: WorkspaceTask, log = true): Promise<WorkspaceTask> {
    const now = new Date().toISOString();
    const existing = await this.db.get<Record<string, unknown>>('SELECT id, created_at, status, completed_at FROM workspace_tasks WHERE id = ?', [item.id]);
    const completedAt =
      item.status === 'Concluído'
        ? item.completedAt || (existing?.completed_at ? String(existing.completed_at) : now)
        : '';

    if (existing) {
      await this.db.execute(
        `UPDATE workspace_tasks SET title=?, description=?, notes=?, status=?, priority=?, category=?, due_date=?, project_id=?, roadmap_phase_id=?, roadmap_objective_id=?, pillar_id=?, updated_at=?, completed_at=? WHERE id=?`,
        [item.title, item.description, item.notes, item.status, item.priority, item.category, item.dueDate, item.projectId, item.roadmapPhaseId, item.roadmapObjectiveId, item.pillarId, now, completedAt, item.id]
      );
      if (log) {
        const statusChanged = existing.status !== item.status ? ` → ${item.status}` : '';
        await this.logActivity('task', item.id, 'update', `Tarefa atualizada: ${item.title}${statusChanged}`);
      }
      return { ...item, createdAt: String(existing.created_at), updatedAt: now, completedAt };
    } else {
      const createdAt = item.createdAt || now;
      await this.db.execute(
        `INSERT INTO workspace_tasks (id, title, description, notes, status, priority, category, due_date, project_id, roadmap_phase_id, roadmap_objective_id, pillar_id, created_at, updated_at, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.title, item.description, item.notes, item.status, item.priority, item.category, item.dueDate, item.projectId, item.roadmapPhaseId, item.roadmapObjectiveId, item.pillarId, createdAt, now, completedAt]
      );
      if (log) await this.logActivity('task', item.id, 'create', `Tarefa criada: ${item.title} (${item.status})`);
      return { ...item, createdAt, updatedAt: now, completedAt };
    }
  }

  async listAchievements(): Promise<Achievement[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM achievements ORDER BY sort_order ASC, title ASC');
    return rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      description: String(r.description ?? ''),
      category: String(r.category ?? 'Técnica'),
      achievedDate: String(r.achieved_date ?? ''),
      isCompleted: toBool(r.is_completed),
      relatedUrl: String(r.related_url ?? ''),
      sortOrder: Number(r.sort_order ?? 0),
    }));
  }

  async upsertAchievement(item: Achievement, log = true): Promise<Achievement> {
    const existing = await this.db.get('SELECT id FROM achievements WHERE id = ?', [item.id]);
    const isCompletedInt = item.isCompleted ? 1 : 0;
    if (existing) {
      await this.db.execute(
        `UPDATE achievements SET title=?, description=?, category=?, achieved_date=?, is_completed=?, related_url=?, sort_order=? WHERE id=?`,
        [item.title, item.description, item.category, item.achievedDate, isCompletedInt, item.relatedUrl, item.sortOrder, item.id]
      );
      if (log) await this.logActivity('achievement', item.id, 'update', `Conquista atualizada: ${item.title}`);
    } else {
      await this.db.execute(
        `INSERT INTO achievements (id, title, description, category, achieved_date, is_completed, related_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.title, item.description, item.category, item.achievedDate, isCompletedInt, item.relatedUrl, item.sortOrder]
      );
      if (log) await this.logActivity('achievement', item.id, 'create', `Conquista registrada: ${item.title}`);
    }
    return item;
  }

  async listActivityLogs(limit = 40): Promise<ActivityLog[]> {
    const rows = await this.db.query<Record<string, unknown>>(`SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT ?`, [limit]);
    return rows.map((r) => ({
      id: String(r.id),
      entityType: String(r.entity_type),
      entityId: String(r.entity_id ?? ''),
      action: String(r.action),
      summary: String(r.summary),
      details: String(r.details ?? ''),
      createdAt: String(r.created_at),
    }));
  }

  async listMediaAssets(): Promise<MediaAsset[]> {
    const rows = await this.db.query<Record<string, unknown>>('SELECT * FROM media_assets ORDER BY created_at DESC');
    return rows.map((r) => ({
      id: String(r.id),
      filename: String(r.filename),
      originalName: String(r.original_name),
      mimeType: String(r.mime_type),
      sizeBytes: Number(r.size_bytes ?? 0),
      url: String(r.url),
      category: String(r.category ?? 'image'),
      createdAt: String(r.created_at),
    }));
  }

  async addMediaAsset(asset: MediaAsset): Promise<MediaAsset> {
    await this.db.execute(
      `INSERT INTO media_assets (id, filename, original_name, mime_type, size_bytes, url, category, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [asset.id, asset.filename, asset.originalName, asset.mimeType, asset.sizeBytes, asset.url, asset.category, asset.createdAt]
    );
    await this.logActivity('media', asset.id, 'upload', `Arquivo enviado: ${asset.originalName}`);
    return asset;
  }

  async deleteMediaAsset(id: string): Promise<MediaAsset | null> {
    const existing = await this.db.get<Record<string, unknown>>('SELECT * FROM media_assets WHERE id = ?', [id]);
    if (!existing) return null;
    await this.db.execute('DELETE FROM media_assets WHERE id = ?', [id]);
    await this.logActivity('media', id, 'delete', `Arquivo removido: ${String(existing.original_name)}`);
    return {
      id: String(existing.id),
      filename: String(existing.filename),
      originalName: String(existing.original_name),
      mimeType: String(existing.mime_type),
      sizeBytes: Number(existing.size_bytes ?? 0),
      url: String(existing.url),
      category: String(existing.category ?? 'image'),
      createdAt: String(existing.created_at),
    };
  }

  async getFullPortfolio(): Promise<PortfolioData> {
    const [
      profile,
      education,
      experiences,
      projects,
      technologies,
      courses,
      roadmapPhases,
      pillars,
      tasks,
      achievements,
      activityLogs,
    ] = await Promise.all([
      this.getProfile(),
      this.listEducation(),
      this.listExperiences(),
      this.listProjects(),
      this.listTechnologies(),
      this.listCourses(),
      this.listRoadmapPhases(),
      this.listPillars(),
      this.listTasks(),
      this.listAchievements(),
      this.listActivityLogs(40),
    ]);

    const roadmapObjectivesTotal = roadmapPhases.reduce((acc, p) => acc + p.objectives.length, 0);
    const roadmapObjectivesCompleted = roadmapPhases.reduce(
      (acc, p) => acc + p.objectives.filter((o) => o.status === 'concluido').length,
      0
    );

    const metrics: DashboardMetrics = {
      totalProjects: projects.length,
      totalCourses: courses.length,
      coursesInProgress: courses.filter((c) => c.status === 'Em andamento').length,
      coursesCompleted: courses.filter((c) => c.status === 'Concluído').length,
      tasksCompleted: tasks.filter((t) => t.status === 'Concluído').length,
      tasksInProgress: tasks.filter((t) => t.status === 'Em andamento' || t.status === 'Em revisão').length,
      tasksPending: tasks.filter((t) => t.status === 'Backlog' || t.status === 'A fazer').length,
      roadmapObjectivesCompleted,
      roadmapObjectivesTotal,
      totalTechnologies: technologies.length,
      totalAchievements: achievements.filter((a) => a.isCompleted).length,
    };

    return {
      profile,
      education,
      experiences,
      projects,
      technologies,
      courses,
      roadmapPhases,
      pillars,
      tasks,
      achievements,
      activityLogs,
      metrics,
    };
  }
}
