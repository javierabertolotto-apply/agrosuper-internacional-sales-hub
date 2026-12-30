import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Users,
  Briefcase,
  AlertTriangle,
  SlidersHorizontal,
  TrendingDown,
  UserPlus,
  CheckCircle2,
  ArrowRight,
  Target,
} from 'lucide-react';
import {
  CHINA_TEAM,
  formatMoney,
} from '../../data/mockData';
import {
  KpiCard,
  ProgressBar,
  StatusBadge,
  TrendIndicator,
} from '../shared/UI';

const SUBTEAM_IDS = ['jt', 'bz', 'xy'];
const KEY_ACCOUNT_IDS = [
  'zhejiang-hengan',
  'kanto-pork',
  'busan-hanaro',
  'shandong-harbor',
];

export function SalesDirectorView({
  tab,
  setTab,
  lang,
  currency,
  clients,
  leads,
  onSelectClient,
}) {
  const isEs = lang === 'es';
  const baseTeam = CHINA_TEAM.filter((m) => SUBTEAM_IDS.includes(m.id));
  const [quotas, setQuotas] = useState(
    Object.fromEntries(baseTeam.map((m) => [m.id, m.planM]))
  );
  const [quotaSaved, setQuotaSaved] = useState(false);

  const subteam = baseTeam.map((m) => {
    const planM = quotas[m.id] ?? m.planM;
    const attainment = Math.round((m.realM / planM) * 100);
    return { ...m, planM, attainment };
  });

  const keyAccounts = clients.filter((c) => KEY_ACCOUNT_IDS.includes(c.id));

  const totalTeamReal = subteam.reduce((s, m) => s + m.realM, 0);
  const totalTeamPlan = subteam.reduce((s, m) => s + m.planM, 0);
  const teamAtt = Math.round((totalTeamReal / totalTeamPlan) * 100);
  const totalTeamAlerts = subteam.reduce((s, m) => s + m.alerts, 0);
  const totalAttended = subteam.reduce((s, m) => s + m.attended, 0);
  const totalAssigned = subteam.reduce((s, m) => s + m.totalClients, 0);
  const teamCoverage = Math.round((totalAttended / totalAssigned) * 100);

  // Director's own Key Accounts attainment (realistic December 2026 numbers)
  const ownRealM = 6.18;
  const ownPlanM = 6.9;
  const ownAtt = Math.round((ownRealM / ownPlanM) * 100);

  const convertedLeads = leads.filter((l) => l.status === 'converted').length;
  const leadConvRate = leads.length ? Math.round((convertedLeads / leads.length) * 100) : 0;

  const priceDeviations = keyAccounts
    .map((c) => ({
      ...c,
      deltaUsd: c.realPriceAvg - c.goalPriceAvg,
      deltaPct: ((c.realPriceAvg - c.goalPriceAvg) / c.goalPriceAvg) * 100,
    }))
    .sort((a, b) => a.deltaPct - b.deltaPct);

  const chartData = subteam.map((m) => ({
    name: m.name.split(' ')[0],
    real: Number(m.realM.toFixed(2)),
    plan: Number(m.planM.toFixed(2)),
  }));

  const handleQuotaChange = (id, val) => {
    setQuotaSaved(false);
    setQuotas((prev) => ({ ...prev, [id]: Number(val) }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* ==================== RESUMEN DUAL ==================== */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {/* Dual-mode header banner */}
          <div className="bg-gradient-to-br from-slate-900 via-agro-900 to-agro-700 rounded-2xl p-6 text-white shadow-card">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-agro-200">
                  Sales Director · {isEs ? 'Modo dual: Gestor de equipo + Cuentas clave' : 'Dual mode: Team manager + Key accounts'}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                  {isEs ? 'Valeria Ibáñez — Región Asia Pacífico' : 'Valeria Ibáñez — Asia Pacific Region'}
                </h1>
                <p className="text-sm text-agro-100/90 mt-1">
                  {isEs
                    ? 'Supervisa 3 ejecutivos comerciales (148 cuentas) y gestiona 4 cuentas Tier 1 directas · Diciembre 2026'
                    : 'Oversees 3 sales reps (148 accounts) and directly owns 4 Tier 1 accounts · December 2026'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 shrink-0">
                <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-3 border border-white/15">
                  <p className="text-[10px] uppercase tracking-wider text-agro-200 font-semibold">
                    {isEs ? 'Mi subequipo' : 'My subteam'}
                  </p>
                  <p className="text-2xl font-extrabold tabular-nums mt-0.5">{teamAtt}%</p>
                  <p className="text-[11px] text-agro-100 tabular-nums">
                    {formatMoney(totalTeamReal * 1_000_000, currency, true)}
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-3 border border-white/15">
                  <p className="text-[10px] uppercase tracking-wider text-agro-200 font-semibold">
                    {isEs ? 'Cuentas propias' : 'Own accounts'}
                  </p>
                  <p className="text-2xl font-extrabold tabular-nums mt-0.5 text-emerald-300">{ownAtt}%</p>
                  <p className="text-[11px] text-agro-100 tabular-nums">
                    {formatMoney(ownRealM * 1_000_000, currency, true)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 5 Exact KPIs from Roles & KPIs doc */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <KpiCard
              label={isEs ? 'Cumplimiento subequipo' : 'Subteam attainment'}
              value={`${teamAtt}%`}
              sub={`${formatMoney(totalTeamReal * 1_000_000, currency, true)} / ${formatMoney(totalTeamPlan * 1_000_000, currency, true)}`}
              valueClass={teamAtt >= 85 ? 'text-emerald-600' : 'text-amber-600'}
              icon={<Users className="w-4 h-4" />}
            />
            <KpiCard
              label={isEs ? 'Cobertura comparativa' : 'Team coverage'}
              value={`${teamCoverage}%`}
              sub={`${totalAttended} / ${totalAssigned} ${isEs ? 'clientes' : 'clients'}`}
              valueClass="text-agro-700"
              icon={<Target className="w-4 h-4" />}
            />
            <KpiCard
              label={isEs ? 'Alertas sin resolver' : 'Unresolved alerts'}
              value={totalTeamAlerts}
              sub={isEs ? 'acumuladas en equipo' : 'across subteam'}
              valueClass="text-red-600"
              icon={<AlertTriangle className="w-4 h-4" />}
            />
            <KpiCard
              label={isEs ? 'Cumplimiento propias' : 'Own key accounts'}
              value={`${ownAtt}%`}
              sub={`${formatMoney(ownRealM * 1_000_000, currency, true)} / ${formatMoney(ownPlanM * 1_000_000, currency, true)}`}
              valueClass="text-emerald-600"
              icon={<Briefcase className="w-4 h-4" />}
            />
            <KpiCard
              label={isEs ? 'Leads del subequipo' : 'Subteam leads'}
              value={leads.length}
              sub={`${leadConvRate}% ${isEs ? 'conversión' : 'conversion'}`}
              valueClass="text-violet-700"
              icon={<UserPlus className="w-4 h-4" />}
            />
          </div>

          {/* Dual Panel: Left Team Control / Right Price Deviation Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">
                    {isEs ? 'Control de subequipo — Real vs. Cuota' : 'Subteam control — Actual vs. Quota'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isEs ? 'Identifica ejecutivos bajo ritmo antes del cierre mensual' : 'Spot lagging reps before month-end close'}
                  </p>
                </div>
                <button
                  onClick={() => setTab('team')}
                  className="text-xs font-semibold text-agro-700 hover:underline inline-flex items-center gap-1"
                >
                  {isEs ? 'Ajustar cuotas' : 'Adjust quotas'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-4">
                {subteam.map((m) => (
                  <div key={m.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-full ${m.color} text-white text-[10px] font-bold flex items-center justify-center`}>
                          {m.initials}
                        </span>
                        <div>
                          <span className="font-bold text-slate-900">{m.name}</span>
                          <span className="text-slate-400 ml-2">{m.attended}/{m.totalClients} {isEs ? 'clientes' : 'clients'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 tabular-nums">
                        <span className="text-slate-500">
                          {formatMoney(m.realM * 1_000_000, currency, true)} / {formatMoney(m.planM * 1_000_000, currency, true)}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-bold text-[10px]">
                          {m.alerts} {isEs ? 'alertas' : 'alerts'}
                        </span>
                        <span className="font-extrabold text-slate-900 w-9 text-right">{m.attainment}%</span>
                      </div>
                    </div>
                    <ProgressBar value={m.attainment} />
                  </div>
                ))}
              </div>
            </div>

            {/* Price Deviation Guardrail (Mapa de flujos: Corregir desvíos vs Goal Price) */}
            <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900 text-sm inline-flex items-center gap-1.5">
                    <TrendingDown className="w-4 h-4 text-red-600" />
                    {isEs ? 'Desvíos de precio vs. Goal Price' : 'Price gap vs. Goal Price'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isEs ? 'Cuentas clave que requieren revisión comercial' : 'Key accounts needing margin review'}
                  </p>
                </div>
                <button
                  onClick={() => setTab('accounts')}
                  className="text-xs font-semibold text-agro-700 hover:underline"
                >
                  {isEs ? 'Ver cuentas' : 'View all'}
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {priceDeviations.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelectClient(c)}
                    className="w-full py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {isEs ? 'Real:' : 'Actual:'} {formatMoney(c.realPriceAvg, currency)}/kg · Goal: {formatMoney(c.goalPriceAvg, currency)}/kg
                      </p>
                    </div>
                    <StatusBadge variant={c.deltaPct < -2 ? 'danger' : c.deltaPct < 0 ? 'warning' : 'success'}>
                      {c.deltaPct >= 0 ? '+' : ''}
                      {c.deltaPct.toFixed(1)}%
                    </StatusBadge>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MI SUBEQUIPO & CUOTAS ==================== */}
      {tab === 'team' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Subequipo y asignación de cuotas' : 'Subteam & quota allocation'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isEs
                ? 'Distribuye volumen objetivo entre ejecutivos y compara cobertura en tiempo real'
                : 'Distribute monthly target across reps and compare live wallet coverage'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Bar chart */}
            <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                {isEs ? 'Real vs. Cuota por ejecutivo (USD M)' : 'Actual vs. Quota by rep (USD M)'}
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barGap={6}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #E2E8F0' }} />
                    <Bar dataKey="real" name={isEs ? 'Real' : 'Actual'} fill="#00428A" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="plan" name={isEs ? 'Cuota' : 'Quota'} fill="#CBD5E1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Interactive Quota Distributor */}
            <div className="lg:col-span-6 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-agro-700" />
                  <h2 className="font-bold text-slate-900 text-sm">
                    {isEs ? 'Simulador de cuotas mensuales' : 'Monthly quota allocator'}
                  </h2>
                </div>
                <span className="text-xs font-bold text-agro-700 tabular-nums">
                  Total: {formatMoney(totalTeamPlan * 1_000_000, currency, true)}
                </span>
              </div>

              <div className="space-y-4">
                {subteam.map((m) => (
                  <div key={m.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{m.name}</span>
                      <span className="tabular-nums font-bold text-slate-900">
                        {formatMoney(m.planM * 1_000_000, currency, true)}{' '}
                        <span className="text-slate-400 font-medium">({m.attainment}%)</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min="2.0"
                      max="5.0"
                      step="0.1"
                      value={m.planM}
                      onChange={(e) => handleQuotaChange(m.id, e.target.value)}
                      className="w-full accent-[#00428A] cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={() => setQuotaSaved(true)}
                className="w-full py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                {quotaSaved
                  ? isEs ? 'Cuotas actualizadas' : 'Quotas updated'
                  : isEs ? 'Guardar distribución de cuotas' : 'Save quota allocation'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subteam.map((m) => (
              <div key={m.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-9 h-9 rounded-full ${m.color} text-white font-bold text-xs flex items-center justify-center`}>
                      {m.initials}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{m.name}</p>
                      <p className="text-[11px] text-slate-500">{m.role}</p>
                    </div>
                  </div>
                  <StatusBadge variant={m.attainment >= 85 ? 'success' : 'warning'}>{m.attainment}%</StatusBadge>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs tabular-nums">
                  <div>
                    <span className="text-slate-400 block text-[10px]">{isEs ? 'Cobertura' : 'Coverage'}</span>
                    <strong>{Math.round((m.attended / m.totalClients) * 100)}%</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">POs</span>
                    <strong>{m.posCount}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">{isEs ? 'Alertas' : 'Alerts'}</span>
                    <strong className="text-red-600">{m.alerts}</strong>
                  </div>
                </div>
                <div className="pt-1 flex items-center justify-between">
                  <TrendIndicator trend={m.trend} lang={lang} />
                  <span className="text-[11px] text-slate-400">{m.noContact} {isEs ? 'sin contacto' : 'no touch'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== CUENTAS CLAVE DIRECTAS ==================== */}
      {tab === 'accounts' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Mis cuentas clave (Tier 1)' : 'My direct key accounts (Tier 1)'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isEs
                ? 'Haz clic en cualquier cuenta para preparar la visita con el Perfil 360°'
                : 'Click any account to prepare your visit with the 360° Profile'}
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">{isEs ? 'Cuenta clave' : 'Key account'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Mercado / Incoterm' : 'Market / Incoterm'}</th>
                    <th className="text-right px-4 py-3">{isEs ? 'Volumen' : 'Volume'}</th>
                    <th className="text-right px-4 py-3">{isEs ? 'Precio real' : 'Actual price'}</th>
                    <th className="text-right px-4 py-3">Goal Price</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Brecha' : 'Gap'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Crédito' : 'Credit'}</th>
                    <th className="text-right px-5 py-3">{isEs ? 'Perfil' : 'Profile'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {priceDeviations.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => onSelectClient(c)}
                      className="hover:bg-agro-50/40 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-8 h-8 rounded-lg ${c.color} text-white text-xs font-bold flex items-center justify-center`}>
                            {c.code}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">{c.name}</p>
                            <p className="text-[11px] text-slate-400">{c.contactName} · {c.segment}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {c.flag} {c.city}
                        <span className="block text-[11px] text-slate-400">{c.incoterm}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs font-semibold tabular-nums">{c.volumeTons} MT</td>
                      <td className="px-4 py-3.5 text-right text-xs font-semibold tabular-nums">
                        {formatMoney(c.realPriceAvg, currency)}/kg
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-slate-500 tabular-nums">
                        {formatMoney(c.goalPriceAvg, currency)}/kg
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <StatusBadge variant={c.deltaPct < -2 ? 'danger' : c.deltaPct < 0 ? 'warning' : 'success'}>
                          {c.deltaPct >= 0 ? '+' : ''}
                          {c.deltaPct.toFixed(1)}%
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge variant={c.creditStatus.toLowerCase().includes('mora') ? 'danger' : 'success'}>
                          {c.creditStatus}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs font-semibold text-agro-700 whitespace-nowrap">
                        {isEs ? 'Ver 360° →' : 'View 360° →'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PIPELINE LEADS DEL SUBEQUIPO ==================== */}
      {tab === 'leads' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {isEs ? 'Pipeline agregado del subequipo' : 'Aggregated subteam lead pipeline'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {isEs
                  ? 'Seguimiento consolidado de prospecciones y ferias internacionales'
                  : 'Consolidated tracking of trade show and B2B prospects'}
              </p>
            </div>
            <StatusBadge variant="info">
              {leadConvRate}% {isEs ? 'tasa de conversión' : 'conversion rate'}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { id: 'new', label: isEs ? 'Nuevos' : 'New', cls: 'text-agro-700' },
              { id: 'contacted', label: isEs ? 'Contactados' : 'Contacted', cls: 'text-amber-600' },
              { id: 'interested', label: isEs ? 'Interesados' : 'Interested', cls: 'text-violet-700' },
              { id: 'converted', label: isEs ? 'Convertidos' : 'Converted', cls: 'text-emerald-600' },
            ].map((s) => (
              <KpiCard
                key={s.id}
                label={s.label}
                value={leads.filter((l) => l.status === s.id).length}
                valueClass={s.cls}
              />
            ))}
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">{isEs ? 'Prospecto' : 'Lead'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Empresa' : 'Company'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Origen' : 'Source'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Productos' : 'Products'}</th>
                    <th className="text-right px-4 py-3">{isEs ? 'Volumen est.' : 'Est. volume'}</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Muestra' : 'Sample'}</th>
                    <th className="text-right px-5 py-3">{isEs ? 'Estado' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leads.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-slate-900">{l.name}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{l.company}</td>
                      <td className="px-4 py-3 text-xs text-agro-700 font-medium">{l.origin}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{l.products}</td>
                      <td className="px-4 py-3 text-right text-xs font-semibold tabular-nums">{l.projectedVolume}</td>
                      <td className="px-4 py-3 text-center text-xs">
                        {l.sampleSent ? (isEs ? 'Enviada' : 'Sent') : '—'}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <StatusBadge
                          variant={
                            l.status === 'converted'
                              ? 'success'
                              : l.status === 'interested'
                              ? 'purple'
                              : l.status === 'contacted'
                              ? 'warning'
                              : 'info'
                          }
                        >
                          {l.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
