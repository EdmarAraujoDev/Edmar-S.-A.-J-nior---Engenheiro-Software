import React, { useMemo, useState } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { Badge, Card, SectionHeader } from '@/components/ui/Primitives';
import { TechIcon } from '@/components/ui/TechIcon';
import type { BadgeTone } from '@/components/ui/Primitives';
import type { FamiliarityLevel, TechCategory } from '@/types/portfolio';

const CATEGORIES: TechCategory[] = [
  'Linguagens de programação',
  'Frontend',
  'Backend',
  'Banco de dados',
  'Ferramentas e ambiente',
  'Fundamentos',
];

function getFamiliarityTone(level: FamiliarityLevel): BadgeTone {
  switch (level) {
    case 'Base sólida':
      return 'emerald';
    case 'Prática constante':
      return 'blue';
    case 'Em desenvolvimento':
      return 'cyan';
    case 'Explorando':
      return 'amber';
    default:
      return 'slate';
  }
}

export const TechnologiesPage: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  const technologies = data?.technologies || [];

  const visibleCategories = useMemo(() => {
    if (selectedCategory === 'Todas') return CATEGORIES;
    return CATEGORIES.filter((c) => c === selectedCategory);
  }, [selectedCategory]);

  if (!data) return null;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Conhecimentos Técnicos"
        title="Stack Tecnológica"
        description="Tecnologias, ferramentas e fundamentos organizados por categoria com indicadores qualitativos de familiaridade — atualizáveis pelo painel administrativo, sem percentuais arbitrários."
      />

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['Todas', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              selectedCategory === cat
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                : 'border-slate-800 bg-[#0D131F] text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Groups */}
      <div className="space-y-8">
        {visibleCategories.map((category) => {
          const items = technologies.filter((t) => t.category === category);
          if (items.length === 0) return null;

          return (
            <section key={category} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white sm:text-lg">{category}</h2>
                <span className="font-mono text-xs text-slate-500">{items.length} item(ns)</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((tech) => (
                  <Card key={tech.id} className="flex items-start justify-between gap-3 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#060A12] text-blue-400">
                        <TechIcon iconKey={tech.iconKey} className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-100">{tech.name}</p>
                        <div className="mt-1.5">
                          <Badge tone={getFamiliarityTone(tech.familiarity)}>{tech.familiarity}</Badge>
                        </div>
                        {tech.notes && <p className="mt-2 text-xs text-slate-400">{tech.notes}</p>}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
