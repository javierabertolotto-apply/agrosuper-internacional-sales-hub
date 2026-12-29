import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export function BrandBadge({ size = 'md', label = 'AS' }) {
  const sizes = {
    sm: 'w-7 h-7 text-[11px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
  };
  return (
    <div
      className={`${sizes[size]} rounded-full bg-agro-700 text-white font-bold flex items-center justify-center shrink-0 tracking-tight shadow-sm`}
    >
      {label}
    </div>
  );
}

export function StatusBadge({ variant = 'neutral', children, className = '' }) {
  const styles = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-agro-50 text-agro-700 border-agro-200',
    purple: 'bg-violet-50 text-violet-700 border-violet-200',
    neutral: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${styles[variant] || styles.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function TrendIndicator({ trend, lang = 'es' }) {
  const labels = {
    es: { up: 'Creciendo', flat: 'Estable', down: 'Bajando' },
    en: { up: 'Growing', flat: 'Stable', down: 'Declining' },
  };
  const label = labels[lang][trend] || labels[lang].flat;
  if (trend === 'up') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
        <TrendingUp className="w-3.5 h-3.5" />
        {label}
      </span>
    );
  }
  if (trend === 'down') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
        <TrendingDown className="w-3.5 h-3.5" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
      <Minus className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}

export function ProgressBar({ value, max = 100, color = 'auto', height = 'h-2' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  let barColor = color;
  if (color === 'auto') {
    if (pct >= 85) barColor = 'bg-emerald-500';
    else if (pct >= 75) barColor = 'bg-amber-500';
    else barColor = 'bg-red-500';
  }
  return (
    <div className={`w-full ${height} bg-slate-100 rounded-full overflow-hidden`}>
      <div
        className={`${height} ${barColor} rounded-full transition-all duration-500`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function AgingBadge({ days }) {
  if (days > 40) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 tabular-nums">
        {days}d
      </span>
    );
  }
  if (days >= 20) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 tabular-nums">
        {days}d
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
      {days}d
    </span>
  );
}

export function KpiCard({ label, value, sub, valueClass = 'text-slate-900', icon }) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>
      <div className="mt-2">
        <div className={`text-3xl font-bold tracking-tight tabular-nums ${valueClass}`}>
          {value}
        </div>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
      </div>
    </div>
  );
}
