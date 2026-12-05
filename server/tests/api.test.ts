import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { ensureAdminUser } from '../src/auth/auth.js';
import { createDatabase } from '../src/db/database.js';

async function startTestServer(dbPath: string, uploadsDir: string) {
  const db = await createDatabase(dbPath);
  const { app, repo } = createApp(db, uploadsDir);
  await repo.seedIfEmpty();
  await ensureAdminUser(db);

  const server = await new Promise<import('node:http').Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  assert(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    close: async () => {
      await new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
      await db.close();
    },
  };
}

test('Portfolio API: seed integrity, auth protection, CRUD and real persistence', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'edmar-portfolio-test-'));
  const dbPath = path.join(tmpDir, 'test.db');
  const uploadsDir = path.join(tmpDir, 'uploads');

  const srv1 = await startTestServer(dbPath, uploadsDir);
  try {
    // 1. Public portfolio snapshot & seed checks
    const portfolioRes = await fetch(`${srv1.baseUrl}/api/portfolio`);
    assert.equal(portfolioRes.status, 200);
    const portfolio = (await portfolioRes.json()) as {
      profile: { fullName: string; displayName: string; githubUrl: string; linkedinUrl: string };
      education: unknown[];
      experiences: unknown[];
      projects: { title: string }[];
      courses: { institution: string; title: string }[];
      roadmapPhases: { yearLabel: string }[];
      pillars: unknown[];
      technologies: unknown[];
      metrics: { totalProjects: number; totalCourses: number; tasksCompleted: number };
    };

    assert.equal(portfolio.profile.fullName, 'Edmar Souza Araújo Junior');
    assert.equal(portfolio.profile.displayName, 'Edmar Araújo');
    assert.equal(portfolio.education.length, 3);
    assert.equal(portfolio.experiences.length, 3);
    assert.equal(portfolio.projects.length, 4);
    assert.equal(portfolio.courses.length, 5);
    assert.equal(portfolio.roadmapPhases.length, 5);
    assert.equal(portfolio.pillars.length, 5);
    assert.equal(portfolio.technologies.length, 29);

    // Ensure Coddy Tech courses are separated
    const coddyCourses = portfolio.courses.filter((c) => c.institution === 'Coddy Tech');
    assert.equal(coddyCourses.length, 2);

    // Ensure metrics reflect real DB counts
    assert.equal(portfolio.metrics.totalProjects, 4);
    assert.equal(portfolio.metrics.totalCourses, 5);

    // 2. Unauthenticated write must fail with 401
    const unauthTaskRes = await fetch(`${srv1.baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Should fail' }),
    });
    assert.equal(unauthTaskRes.status, 401);

    // 3. Invalid login fails with 401
    const badLoginRes = await fetch(`${srv1.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'edmar', password: 'wrong-password' }),
    });
    assert.equal(badLoginRes.status, 401);

    // 4. Valid login returns cookie
    const loginRes = await fetch(`${srv1.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'edmar', password: 'dev-edmar-admin' }),
    });
    assert.equal(loginRes.status, 200);
    const cookieHeader = loginRes.headers.get('set-cookie');
    assert(cookieHeader && cookieHeader.includes('edmar_admin_token='));
    const cookie = cookieHeader.split(';')[0];

    // 5. Create a completed task & verify metrics update
    const createTaskRes = await fetch(`${srv1.baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Tarefa de teste automatizado',
        status: 'Concluído',
        priority: 'Alta',
        category: 'Engenharia de Software',
      }),
    });
    assert.equal(createTaskRes.status, 201);
    const createdTask = (await createTaskRes.json()) as { id: string; completedAt: string };
    assert(createdTask.id);
    assert(createdTask.completedAt);

    // 6. Update SaaS project details
    const updateProjRes = await fetch(`${srv1.baseUrl}/api/projects/proj-saas-agendamento`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        id: 'proj-saas-agendamento',
        slug: 'sistema-saas-agendamento',
        title: 'Sistema SaaS de Agendamento',
        status: 'Em desenvolvimento',
        objective: 'Automatizar agendamentos de serviços',
        technologies: ['React', 'TypeScript', 'PostgreSQL'],
      }),
    });
    assert.equal(updateProjRes.status, 200);
  } finally {
    await srv1.close();
  }

  // 7. Reopen DB on a fresh server instance to verify persistence
  const srv2 = await startTestServer(dbPath, uploadsDir);
  try {
    const res = await fetch(`${srv2.baseUrl}/api/portfolio`);
    const reloaded = (await res.json()) as {
      tasks: { title: string }[];
      projects: { id: string; objective: string; technologies: string[] }[];
      metrics: { tasksCompleted: number };
    };
    assert(reloaded.tasks.some((t) => t.title === 'Tarefa de teste automatizado'));
    assert.equal(reloaded.metrics.tasksCompleted, 1);

    const saas = reloaded.projects.find((p) => p.id === 'proj-saas-agendamento');
    assert.equal(saas?.objective, 'Automatizar agendamentos de serviços');
    assert.deepEqual(saas?.technologies, ['React', 'TypeScript', 'PostgreSQL']);
  } finally {
    await srv2.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
