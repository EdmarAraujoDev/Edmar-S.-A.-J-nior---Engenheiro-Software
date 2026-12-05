import React, { useMemo, useState } from 'react';
import { Award, Calendar, CheckCircle2, ExternalLink, Clock } from 'lucide-react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, EmptyState, SectionHeader } from '@/components/ui/Primitives';

export const AchievementsPage: React.FC = () => {
  const { data } = usePortfolio();
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  const achievements = data?.achievements || [];
  const categories = useMemo(() => {
    const cats = Array.from(new Set(achievements.map((a) => a.category).filter(Boolean)));
    return ['Todas', ...cats];
  }, [achievements]);

  const filtered = useMemo(() => {
    if (categoryFilter === 'Todas') return achievements;
    return achievements.filter((a) => a.category === categoryFilter);
  }, [achievements, categoryFilter]);

  if (!data) return null;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Marcos Reais"
        title="Conquistas"
        description="Registro manual de conquistas profissionais, técnicas e acadêmicas já alcançadas. Marcos futuros permanecem planejados no Career Roadmap sem serem marcados como concluídos."
      />

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              categoryFilter === cat
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                : 'border-slate-800 bg-[#0D131F] text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhuma conquista registrada nesta categoria"
          description="Você pode cadastrar novas conquistas manualmente pelo Painel Administrativo."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Badge tone="slate">{item.category}</Badge>
                  {item.isCompleted ? (
                    <Badge tone="emerald">
                      <CheckCircle2 className="h-3 w-3" />
                      Conquistado
                    </Badge>
                  ) : (
                    <Badge tone="amber">
                      <Clock className="h-3 w-3" />
                      Meta futura
                    </Badge>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg border border-blue-500/30 bg-blue-500/10 p-2 text-blue-400">
                    <Award className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-white">{item.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{item.description}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {item.achievedDate || 'Data não informada'}
                </span>
                {item.relatedUrl && (
                  <a
                    href={item.relatedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                  >
                    Ver evidência <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
