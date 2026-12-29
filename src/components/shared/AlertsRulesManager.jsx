import React, { useState } from 'react';
import { Plus, Trash2, X, Bell } from 'lucide-react';
import { StatusBadge } from './UI';

export function AlertsRulesManager({
  title,
  subtitle,
  scopeLabel,
  rules,
  onToggleRule,
  onDeleteRule,
  onCreateRule,
  assignOptions = ['Todas', 'EE.UU.', 'Japón', 'China', 'México', 'Sudamérica', 'Europa', 'Asia'],
  lang = 'es',
}) {
  const isEs = lang === 'es';
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [condition, setCondition] = useState('Días sin compra');
  const [threshold, setThreshold] = useState('30');
  const [severity, setSeverity] = useState('urgent');
  const [channel, setChannel] = useState('Solo panel');
  const [selectedOffices, setSelectedOffices] = useState([assignOptions[0]]);

  const activeCount = rules.filter((r) => r.active).length;
  const pausedCount = rules.length - activeCount;

  const toggleOffice = (opt) => {
    if (opt === assignOptions[0]) {
      setSelectedOffices([assignOptions[0]]);
      return;
    }
    setSelectedOffices((prev) => {
      const clean = prev.filter((x) => x !== assignOptions[0]);
      if (clean.includes(opt)) {
        const next = clean.filter((x) => x !== opt);
        return next.length ? next : [assignOptions[0]];
      }
      return [...clean, opt];
    });
  };

  const getUnit = (cond) => {
    if (cond === 'Días sin compra' || cond === 'Stock inmovilizado') return 'días';
    if (cond === 'Avance bajo de plan') return '% plan';
    return '%';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateRule({
      id: `rule-${Date.now()}`,
      name: name.trim(),
      condition,
      threshold: Number(threshold) || 30,
      unit: getUnit(condition),
      severity,
      channel,
      offices: selectedOffices.join(', '),
      active: true,
    });
    setName('');
    setThreshold('30');
    setSeverity('urgent');
    setChannel('Solo panel');
    setSelectedOffices([assignOptions[0]]);
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-white text-sm font-semibold shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {isEs ? 'Nueva alerta' : 'New alert'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Rules List */}
        <div className={`${showForm ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden`}>
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-slate-900 text-sm">{title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeCount} {isEs ? 'activas' : 'active'}
                {pausedCount > 0 ? ` · ${pausedCount} ${isEs ? 'pausadas' : 'paused'}` : ''}
                {scopeLabel ? ` · ${scopeLabel}` : ''}
              </p>
            </div>
            <Bell className="w-4 h-4 text-slate-400" />
          </div>

          <div className="divide-y divide-slate-100">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <button
                    onClick={() => onToggleRule(rule.id)}
                    className={`mt-1 w-9 h-5 rounded-full transition-colors relative shrink-0 ${
                      rule.active ? 'bg-agro-700' : 'bg-slate-300'
                    }`}
                    aria-label="Toggle rule"
                  >
                    <span
                      className={`w-3.5 h-3.5 bg-white rounded-full absolute top-[3px] transition-transform shadow-sm ${
                        rule.active ? 'translate-x-[19px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-semibold text-sm ${rule.active ? 'text-slate-900' : 'text-slate-400'}`}>
                        {rule.name}
                      </span>
                      <StatusBadge
                        variant={
                          rule.severity === 'urgent'
                            ? 'danger'
                            : rule.severity === 'medium'
                            ? 'warning'
                            : 'neutral'
                        }
                      >
                        {rule.severity === 'urgent'
                          ? isEs ? 'Urgente' : 'Urgent'
                          : rule.severity === 'medium'
                          ? isEs ? 'Media' : 'Medium'
                          : isEs ? 'Baja' : 'Low'}
                      </StatusBadge>
                      {!rule.active && (
                        <StatusBadge variant="neutral">
                          {isEs ? 'Pausada' : 'Paused'}
                        </StatusBadge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {rule.condition} · {isEs ? 'umbral:' : 'threshold:'}{' '}
                      <strong className="text-slate-700 tabular-nums">
                        {rule.threshold} {rule.unit}
                      </strong>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {rule.channel} · {rule.offices}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onDeleteRule(rule.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                  aria-label="Eliminar regla"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* New Alert Form Side Panel */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl shadow-card p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {isEs ? 'Nueva alerta' : 'New alert'}
              </h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {isEs ? 'Nombre de la alerta *' : 'Alert name *'}
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEs ? 'ej: Clientes sin contacto — Shanghái' : 'e.g. Inactive clients — Shanghai'}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {isEs ? 'Condición que activa la alerta' : 'Trigger condition'}
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
              >
                <option value="Días sin compra">Días sin compra</option>
                <option value="Caída de volumen">Caída de volumen</option>
                <option value="Stock inmovilizado">Stock inmovilizado</option>
                <option value="Avance bajo de plan">Avance bajo de plan</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {isEs ? 'Umbral de activación' : 'Threshold'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
                />
                <span className="text-xs font-medium text-slate-500">{getUnit(condition)}</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                {isEs ? 'Severidad' : 'Severity'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'urgent', label: isEs ? 'Urgente' : 'Urgent', cls: 'bg-red-600 text-white border-red-600' },
                  { id: 'medium', label: isEs ? 'Media' : 'Medium', cls: 'bg-amber-500 text-white border-amber-500' },
                  { id: 'low', label: isEs ? 'Baja' : 'Low', cls: 'bg-slate-600 text-white border-slate-600' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSeverity(opt.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                      severity === opt.id
                        ? opt.cls
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                {isEs ? 'Canal de notificación' : 'Notification channel'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Solo panel', 'Solo email', 'Panel + Email'].map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                      channel === ch
                        ? 'bg-agro-700 text-white border-agro-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                {isEs ? 'Aplicar a' : 'Apply to'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {assignOptions.map((opt) => {
                  const active = selectedOffices.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleOffice(opt)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                        active
                          ? 'bg-agro-700 text-white border-agro-700'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                {isEs ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-sm font-semibold text-white transition-colors"
              >
                {isEs ? 'Crear alerta' : 'Create alert'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
