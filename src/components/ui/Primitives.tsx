import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export type BadgeTone = 'blue' | 'emerald' | 'amber' | 'slate' | 'rose' | 'cyan';

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
  cyan: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  rose: 'bg-red-500/15 text-red-300 border-red-500/40',
  slate: 'bg-slate-800/80 text-slate-300 border-slate-700/80',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}> = ({ children, tone = 'slate', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium tracking-wide ${TONE_CLASSES[tone]} ${className}`}
  >
    {children}
  </span>
);

export function getStatusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (s.includes('conclu') || s.includes('publicado')) return 'emerald';
  if (s.includes('andamento') || s.includes('foco') || s.includes('ativo') || s.includes('progresso'))
    return 'blue';
  if (s.includes('fazer')) return 'rose';
  if (s.includes('revis') || s.includes('planejado')) return 'amber';
  if (s.includes('urgente')) return 'rose';
  return 'slate';
}

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}> = ({ children, className = '', hover = false, onClick }) => (
  <div
    onClick={onClick}
    className={`min-w-0 rounded-xl border border-slate-800/80 bg-[#0A1020]/75 backdrop-blur-md shadow-lg shadow-black/30 ${
      hover ? 'transition-all duration-300 hover:border-violet-400/40 hover:bg-[#0F172D]/85' : ''
    } ${onClick ? 'cursor-pointer' : ''} ${className}`}
  >
    {children}
  </div>
);

export const SectionHeader: React.FC<{
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ eyebrow, title, description, action }) => (
  <div className="mb-6 flex flex-col gap-3 border-b border-slate-800/70 pb-5 sm:flex-row sm:items-end sm:justify-between">
    <div>
      {eyebrow && (
        <p className="zero-g-2 mb-1.5 font-mono text-xs font-medium uppercase tracking-widest text-cyan-400">
          {eyebrow}
        </p>
      )}
      <h1 className="zero-g-1 text-2xl font-semibold tracking-tight text-cosmic-gradient sm:text-3xl">
        {title}
      </h1>
      {description && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-300/90">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0B101B] px-6 py-10 text-center">
    <p className="text-sm font-medium text-slate-200">{title}</p>
    <p className="mt-1 max-w-md text-xs text-slate-400">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-3xl', children }) => {
  if (!open) return null;
  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`max-h-[90vh] w-full ${maxWidth} overflow-hidden rounded-2xl border border-slate-800 bg-[#0B111E] shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 transition hover:border-slate-700 hover:bg-slate-800/70 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[calc(90vh-76px)] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md';
  }
> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-500 border border-blue-500/40 shadow-sm shadow-blue-950/50',
    secondary: 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80 border border-slate-700',
    ghost: 'bg-transparent text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent',
    danger: 'bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-500/30',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

export const InputLabel: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({
  label,
  hint,
  children,
}) => (
  <label className="block space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
    </div>
    {children}
  </label>
);

export const inputClass =
  'w-full rounded-lg border border-slate-800 bg-[#060A12] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40';
