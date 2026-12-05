import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Filter,
  History,
  KanbanSquare,
  ListChecks,
  Lock,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  getStatusTone,
  inputClass,
  InputLabel,
  Modal,
  SectionHeader,
} from '@/components/ui/Primitives';
import type { TaskCategory, TaskPriority, TaskStatus, WorkspaceTask } from '@/types/portfolio';

type ViewMode = 'lista' | 'kanban' | 'calendario' | 'timeline' | 'historico';

const TASK_STATUSES: TaskStatus[] = ['Backlog', 'A fazer', 'Em andamento', 'Em revisão', 'Concluído'];
const STATUS_COL_BORDER: Record<TaskStatus, string> = {
  Backlog: 'border-t-2 border-t-slate-600/70',
  'A fazer': 'border-t-2 border-t-red-500/80',
  'Em andamento': 'border-t-2 border-t-blue-500/80',
  'Em revisão': 'border-t-2 border-t-amber-500/70',
  Concluído: 'border-t-2 border-t-emerald-500/80',
};
const TASK_PRIORITIES: TaskPriority[] = ['Baixa', 'Média', 'Alta', 'Urgente'];
const TASK_CATEGORIES: TaskCategory[] = [
  'Desenvolvimento',
  'Estudos',
  'Projetos',
  'Inteligência Artificial',
  'Engenharia de Software',
  'Cursos',
  'Carreira',
  'Inglês',
  'Ideias e experimentos',
];

function createEmptyTask(): WorkspaceTask {
  return {
    id: '',
    title: '',
    description: '',
    notes: '',
    status: 'A fazer',
    priority: 'Média',
    category: 'Desenvolvimento',
    dueDate: '',
    projectId: '',
    roadmapPhaseId: '',
    roadmapObjectiveId: '',
    pillarId: '',
    createdAt: '',
    updatedAt: '',
    completedAt: '',
  };
}

export const DeveloperWorkspacePage: React.FC = () => {
  const { data, isAuthenticated, saveEntity, deleteEntity } = usePortfolio();

  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('Todas');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterPriority, setFilterPriority] = useState('Todas');
  const [filterProject, setFilterProject] = useState('Todos');
  const [filterPeriod, setFilterPeriod] = useState('Todos');

  const [editingTask, setEditingTask] = useState<WorkspaceTask | null>(null);
  const [isNewTask, setIsNewTask] = useState(false);
  const [saving, setSaving] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const tasks = data?.tasks || [];
  const projects = data?.projects || [];
  const phases = data?.roadmapPhases || [];
  const pillars = data?.pillars || [];
  const logs = data?.activityLogs || [];

  const filteredTasks = useMemo(() => {
    const now = Date.now();
    return tasks.filter((task) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${task.title} ${task.description} ${task.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterCategory !== 'Todas' && task.category !== filterCategory) return false;
      if (filterStatus !== 'Todos' && task.status !== filterStatus) return false;
      if (filterPriority !== 'Todas' && task.priority !== filterPriority) return false;
      if (filterProject !== 'Todos' && task.projectId !== filterProject) return false;
      if (filterPeriod === 'Com prazo' && !task.dueDate) return false;
      if (filterPeriod === 'Sem prazo' && Boolean(task.dueDate)) return false;
      if (filterPeriod === 'Últimos 7 dias') {
        const diff = now - new Date(task.updatedAt).getTime();
        if (diff > 7 * 24 * 60 * 60 * 1000) return false;
      }
      return true;
    });
  }, [tasks, search, filterCategory, filterStatus, filterPriority, filterProject, filterPeriod]);

  if (!data) return null;

  const projectMap = new Map(projects.map((p) => [p.id, p.title]));
  const phaseMap = new Map(phases.map((p) => [p.id, `${p.yearLabel} · ${p.title}`]));

  const openCreateModal = () => {
    setIsNewTask(true);
    setEditingTask(createEmptyTask());
  };

  const openEditModal = (task: WorkspaceTask) => {
    setIsNewTask(false);
    setEditingTask({ ...task });
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editingTask.title.trim()) return;
    setSaving(true);
    try {
      await saveEntity('tasks', editingTask, isNewTask);
      setEditingTask(null);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (task: WorkspaceTask, status: TaskStatus) => {
    if (!isAuthenticated) return;
    await saveEntity('tasks', { ...task, status });
  };

  const handleDelete = async (id: string) => {
    if (!isAuthenticated) return;
    await deleteEntity('tasks', id);
  };

  // Calendar grid helper
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();
  const calendarDays = Array.from({ length: firstWeekday + daysInMonth }, (_, i) =>
    i < firstWeekday ? null : i - firstWeekday + 1
  );

  const monthLabel = calendarMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Produtividade & Evolução"
        title="Developer Workspace"
        description="Painel pessoal para registrar atividades técnicas, estudos, projetos, ideias e metas conectadas ao Career Roadmap — com visualizações em Lista, Kanban, Calendário, Timeline e Histórico."
        action={
          isAuthenticated ? (
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Nova Tarefa
            </Button>
          ) : (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-lg border border-blue-500/40 bg-blue-500/10 px-4 py-2 text-xs font-medium text-blue-300 hover:bg-blue-500/20"
            >
              <Lock className="h-3.5 w-3.5" />
              Entrar no Admin para gerenciar tarefas
            </Link>
          )
        }
      />

      {/* View Switcher & Filters */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'lista', label: 'Lista', icon: ListChecks },
                { id: 'kanban', label: 'Kanban', icon: KanbanSquare },
                { id: 'calendario', label: 'Calendário', icon: CalendarIcon },
                { id: 'timeline', label: 'Timeline', icon: Clock },
                { id: 'historico', label: 'Histórico', icon: History },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    viewMode === tab.id
                      ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                      : 'border-slate-800 bg-[#060A12] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs text-slate-400">
            {filteredTasks.length} de {tasks.length} tarefa(s)
          </span>
        </div>

        {/* Filter Controls */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tarefas ou observações..."
              className={`${inputClass} pl-9`}
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className={inputClass}
            aria-label="Filtrar por categoria"
          >
            <option value="Todas">Todas as categorias</option>
            {TASK_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={inputClass}
            aria-label="Filtrar por status"
          >
            <option value="Todos">Todos os status</option>
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className={inputClass}
            aria-label="Filtrar por prioridade"
          >
            <option value="Todas">Todas as prioridades</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className={inputClass}
            aria-label="Filtrar por projeto"
          >
            <option value="Todos">Todos os projetos</option>
            {projects.map((proj) => (
              <option key={proj.id} value={proj.id}>
                {proj.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Filter className="h-3 w-3" /> Período:
          </span>
          {['Todos', 'Com prazo', 'Sem prazo', 'Últimos 7 dias'].map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setFilterPeriod(period)}
              className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
                filterPeriod === period
                  ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                  : 'border-slate-800 bg-[#060A12] text-slate-400 hover:text-slate-200'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </Card>

      {/* VIEW 1: LISTA */}
      {viewMode === 'lista' && (
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <EmptyState
              title="Nenhuma tarefa encontrada"
              description="Ajuste os filtros ou crie uma nova tarefa no Developer Workspace."
            />
          ) : (
            filteredTasks.map((task) => (
              <Card key={task.id} className="p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={getStatusTone(task.status)}>{task.status}</Badge>
                      <Badge tone={getStatusTone(task.priority)}>{task.priority}</Badge>
                      <Badge tone="slate">{task.category}</Badge>
                      {task.projectId && projectMap.get(task.projectId) && (
                        <Badge tone="cyan">{projectMap.get(task.projectId)}</Badge>
                      )}
                      {task.roadmapPhaseId && phaseMap.get(task.roadmapPhaseId) && (
                        <Badge tone="blue">{phaseMap.get(task.roadmapPhaseId)}</Badge>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-white">{task.title}</h3>
                    {task.description && <p className="text-sm text-slate-400">{task.description}</p>}
                    {task.notes && (
                      <p className="text-xs italic text-slate-500">Obs.: {task.notes}</p>
                    )}
                    {task.dueDate && (
                      <p className="font-mono text-[11px] text-slate-400">Prazo: {task.dueDate}</p>
                    )}
                  </div>

                  {isAuthenticated && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <select
                        value={task.status}
                        onChange={(e) => void handleQuickStatus(task, e.target.value as TaskStatus)}
                        className="rounded-lg border border-slate-700 bg-[#060A12] px-2.5 py-1.5 text-xs text-slate-200"
                        aria-label="Alterar status"
                      >
                        {TASK_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <Button variant="secondary" size="sm" onClick={() => openEditModal(task)}>
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => void handleDelete(task.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* VIEW 2: KANBAN */}
      {viewMode === 'kanban' && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {TASK_STATUSES.map((statusCol) => {
            const colTasks = filteredTasks.filter((t) => t.status === statusCol);
            return (
              <div
                key={statusCol}
                className={`flex min-h-[340px] flex-col rounded-xl border border-slate-800/90 bg-[#090F1B] p-3 ${STATUS_COL_BORDER[statusCol]}`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <Badge tone={getStatusTone(statusCol)}>{statusCol}</Badge>
                  <span className="font-mono text-xs text-slate-500">{colTasks.length}</span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {colTasks.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-600">Sem tarefas</p>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-slate-800 bg-[#060A12] p-3 transition hover:border-blue-500/40"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <Badge tone={getStatusTone(task.priority)}>{task.priority}</Badge>
                          <span className="truncate font-mono text-[10px] text-slate-500">
                            {task.category}
                          </span>
                        </div>
                        <p className="text-xs font-semibold leading-snug text-slate-100">{task.title}</p>
                        {task.dueDate && (
                          <p className="mt-1.5 font-mono text-[10px] text-slate-500">
                            Prazo: {task.dueDate}
                          </p>
                        )}
                        {isAuthenticated && (
                          <div className="mt-3 flex items-center justify-between gap-1 border-t border-slate-800/80 pt-2">
                            <select
                              value={task.status}
                              onChange={(e) =>
                                void handleQuickStatus(task, e.target.value as TaskStatus)
                              }
                              className="w-full rounded border border-slate-800 bg-[#0B111E] px-1.5 py-1 text-[11px] text-slate-300"
                            >
                              {TASK_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => openEditModal(task)}
                              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                              aria-label="Editar tarefa"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 3: CALENDÁRIO */}
      {viewMode === 'calendario' && (
        <div className="space-y-4">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold capitalize text-white">{monthLabel}</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[560px]">
                <div className="grid grid-cols-7 gap-2 text-center font-mono text-[11px] uppercase text-slate-500">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
                    <div key={d} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-2">
                  {calendarDays.map((day, idx) => {
                    if (day === null) {
                      return <div key={`empty-${idx}`} className="min-h-[84px] rounded-lg bg-[#070B13]/40" />;
                    }
                    const isoDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dayTasks = filteredTasks.filter((t) => t.dueDate === isoDate);
                    return (
                      <div
                        key={isoDate}
                        className="min-h-[84px] rounded-lg border border-slate-800/80 bg-[#060A12] p-1.5"
                      >
                        <span className="font-mono text-[11px] text-slate-400">{day}</span>
                        <div className="mt-1 space-y-1">
                          {dayTasks.map((t) => (
                            <div
                              key={t.id}
                              onClick={() => isAuthenticated && openEditModal(t)}
                              className="truncate rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-200 cursor-pointer"
                              title={t.title}
                            >
                              {t.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tarefas sem data de prazo definida ({filteredTasks.filter((t) => !t.dueDate).length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {filteredTasks
                .filter((t) => !t.dueDate)
                .map((t) => (
                  <span
                    key={t.id}
                    onClick={() => isAuthenticated && openEditModal(t)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#060A12] px-2.5 py-1 text-xs text-slate-300 cursor-pointer"
                  >
                    {t.title}
                    <Badge tone={getStatusTone(t.status)}>{t.status}</Badge>
                  </span>
                ))}
            </div>
          </Card>
        </div>
      )}

      {/* VIEW 4: TIMELINE */}
      {viewMode === 'timeline' && (
        <Card className="p-6">
          <h2 className="mb-4 text-base font-semibold text-white">Timeline de Tarefas e Entregas</h2>
          {filteredTasks.length === 0 ? (
            <EmptyState title="Sem registros" description="Nenhuma tarefa corresponde aos filtros atuais." />
          ) : (
            <div className="space-y-4 border-l border-slate-800 pl-5">
              {filteredTasks.map((task) => (
                <div key={task.id} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-400" />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500">
                      {new Date(task.updatedAt).toLocaleString('pt-BR')}
                    </span>
                    <Badge tone={getStatusTone(task.status)}>{task.status}</Badge>
                    <Badge tone="slate">{task.category}</Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-100">{task.title}</p>
                  {task.completedAt && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Concluída em {new Date(task.completedAt).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* VIEW 5: HISTÓRICO */}
      {viewMode === 'historico' && (
        <Card className="p-6">
          <h2 className="mb-4 text-base font-semibold text-white">Histórico de Atividades do Sistema</h2>
          {logs.length === 0 ? (
            <EmptyState
              title="Histórico vazio"
              description="Alterações realizadas nas tarefas e módulos ficam registradas aqui."
            />
          ) : (
            <div className="space-y-2.5">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800/80 bg-[#060A12] px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone="blue">{log.entityType}</Badge>
                      <span className="font-mono text-[11px] uppercase text-slate-500">{log.action}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-200">{log.summary}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-500">
                    {new Date(log.createdAt).toLocaleString('pt-BR')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Task Editor Modal */}
      <Modal
        open={Boolean(editingTask)}
        onClose={() => setEditingTask(null)}
        title={isNewTask ? 'Nova Tarefa no Developer Workspace' : 'Editar Tarefa'}
        maxWidth="max-w-2xl"
      >
        {editingTask && (
          <form onSubmit={(e) => void handleSaveTask(e)} className="space-y-4">
            <InputLabel label="Título da tarefa">
              <input
                type="text"
                required
                value={editingTask.title}
                onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                placeholder="Ex.: Implementar endpoints CRUD com validação Zod"
                className={inputClass}
              />
            </InputLabel>

            <div className="grid gap-3 sm:grid-cols-3">
              <InputLabel label="Status">
                <select
                  value={editingTask.status}
                  onChange={(e) =>
                    setEditingTask({ ...editingTask, status: e.target.value as TaskStatus })
                  }
                  className={inputClass}
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </InputLabel>

              <InputLabel label="Prioridade">
                <select
                  value={editingTask.priority}
                  onChange={(e) =>
                    setEditingTask({ ...editingTask, priority: e.target.value as TaskPriority })
                  }
                  className={inputClass}
                >
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </InputLabel>

              <InputLabel label="Categoria">
                <select
                  value={editingTask.category}
                  onChange={(e) =>
                    setEditingTask({ ...editingTask, category: e.target.value as TaskCategory })
                  }
                  className={inputClass}
                >
                  {TASK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </InputLabel>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <InputLabel label="Prazo" hint="Opcional">
                <input
                  type="date"
                  value={editingTask.dueDate}
                  onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                  className={inputClass}
                />
              </InputLabel>

              <InputLabel label="Projeto associado">
                <select
                  value={editingTask.projectId}
                  onChange={(e) => setEditingTask({ ...editingTask, projectId: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Nenhum</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </InputLabel>

              <InputLabel label="Fase do Career Roadmap">
                <select
                  value={editingTask.roadmapPhaseId}
                  onChange={(e) =>
                    setEditingTask({ ...editingTask, roadmapPhaseId: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="">Nenhuma</option>
                  {phases.map((ph) => (
                    <option key={ph.id} value={ph.id}>
                      {ph.yearLabel} — {ph.title}
                    </option>
                  ))}
                </select>
              </InputLabel>
            </div>

            <InputLabel label="Pilar de Desenvolvimento">
              <select
                value={editingTask.pillarId}
                onChange={(e) => setEditingTask({ ...editingTask, pillarId: e.target.value })}
                className={inputClass}
              >
                <option value="">Nenhum</option>
                {pillars.map((pil) => (
                  <option key={pil.id} value={pil.id}>
                    {pil.title}
                  </option>
                ))}
              </select>
            </InputLabel>

            <InputLabel label="Descrição">
              <textarea
                rows={3}
                value={editingTask.description}
                onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                className={inputClass}
              />
            </InputLabel>

            <InputLabel label="Observações técnicas">
              <textarea
                rows={2}
                value={editingTask.notes}
                onChange={(e) => setEditingTask({ ...editingTask, notes: e.target.value })}
                className={inputClass}
              />
            </InputLabel>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setEditingTask(null)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar tarefa'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
