import React, { useState } from 'react';
import {
  Box,
  Bell,
  BarChart3,
  UserCheck,
  AlertTriangle,
  ArrowRight,
  Warehouse,
} from 'lucide-react';
import {
  CHINA_TEAM,
  CHINA_WAREHOUSES,
  formatMoney,
  formatWeight,
} from '../../data/mockData';
import {
  AgingBadge,
  KpiCard,
  ProgressBar,
  StatusBadge,
  TrendIndicator,
} from '../shared/UI';
import { AlertsRulesManager } from '../shared/AlertsRulesManager';

export function CountryManagerView({
  tab,
  setTab,
  lang,
  currency,
  weightUnit,
  setWeightUnit,
  clients,
  onSelectClient,
  rules,
  onToggleRule,
  onDeleteRule,
  onCreateRule,
}) {
  const isEs = lang === 'es';
  const [smFilter, setSmFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [selectedWhId, setSelectedWhId] = useState('ningbo');
  const [lotFilter, setLotFilter] = useState('all');

  const chinaClients = clients.filter((c) => c.officeId === 'chn');

  const filteredClients = chinaClients.filter((c) => {
    const matchSm = smFilter === 'all' || c.seller === smFilter;
    const matchRisk = riskFilter === 'all' || c.risk === riskFilter;
    return matchSm && matchRisk;
  });

  const highRiskCount = chinaClients.filter((c) => c.risk === 'high').length;
  const medRiskCount = chinaClients.filter((c) => c.risk === 'medium').length;
  const lowRiskCount = chinaClients.filter((c) => c.risk === 'low').length;

  const selectedWh = CHINA_WAREHOUSES.find((w) => w.id === selectedWhId) || CHINA_WAREHOUSES[0];
  const filteredLots = selectedWh.lots.filter(
    (l) => lotFilter === 'all' || l.status === lotFilter
  );

  const totalWhUsd = CHINA_WAREHOUSES.reduce((acc, w) => acc + w.valueUsd, 0);
  const totalWhKg = CHINA_WAREHOUSES.reduce((acc, w) => acc + w.totalKg, 0);
  const totalUnassignedKg = CHINA_WAREHOUSES.reduce((acc, w) => acc + w.unassignedKg, 0);
  const criticalLots = CHINA_WAREHOUSES.flatMap((w) => w.lots).filter((l) => l.days > 30).length;

  const totalRealM = CHINA_TEAM.reduce((s, x) => s + x.realM, 0);
  const totalPlanM = CHINA_TEAM.reduce((s, x) => s + x.planM, 0);
  const officeAtt = Math.round((totalRealM / totalPlanM) * 100);
  const totalAttended = CHINA_TEAM.reduce((s, x) => s + x.attended, 0);
  const totalAssigned = CHINA_TEAM.reduce((s, x) => s + x.totalClients, 0);
  const coveragePct = Math.round((totalAttended / totalAssigned) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* ==================== RESUMEN ==================== */}
      {tab === 'summary' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                🇨🇳 {isEs ? 'Oficina China — Resumen ejecutivo' : 'China Office — Executive Summary'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {isEs
                  ? 'Country Manager: Sebastián Valdivieso · Ningbo, Tianjin & Qingdao · Dic 2026'
                  : 'Country Manager: Sebastián Valdivieso · Ningbo, Tianjin & Qingdao · Dec 2026'}
              </p>
            </div>
            <StatusBadge variant="warning">
              {officeAtt}% {isEs ? 'del plan mensual' : 'of monthly plan'}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label={isEs ? 'Cumplimiento oficina' : 'Office attainment'}
              value={`${officeAtt}%`}
              sub={`${formatMoney(totalRealM * 1_000_000, currency, true)} / ${formatMoney(totalPlanM * 1_000_000, currency, true)}`}
              valueClass="text-amber-600"
              icon={<BarChart3 className="w-4 h-4" />}
            />
            <KpiCard
              label={isEs ? 'Cobertura de cartera' : 'Wallet coverage'}
              value={`${coveragePct}%`}
              sub={`${totalAttended} / ${totalAssigned} ${isEs ? 'clientes con venta' : 'active clients'}`}
              valueClass="text-agro-700"
              icon={<UserCheck className="w-4 h-4" />}
            />
            <KpiCard
              label={isEs ? 'Stock sin comprador' : 'Unassigned stock'}
              value={formatWeight(totalUnassignedKg, weightUnit)}
              sub={`${criticalLots} ${isEs ? 'lotes > 30 días' : 'lots > 30 days'}`}
              valueClass="text-red-600"
              icon={<Box className="w-4 h-4" />}
            />
            <KpiCard
              label={isEs ? 'Alertas escaladas' : 'Escalated alerts'}
              value="9"
              sub={isEs ? 'sin resolver en el equipo' : 'unresolved across team'}
              valueClass="text-amber-600"
              icon={<Bell className="w-4 h-4" />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900 text-sm">
                  {isEs ? 'Avance del equipo comercial' : 'Sales team progress'}
                </h2>
                <button
                  onClick={() => setTab('team')}
                  className="text-xs font-semibold text-agro-700 hover:underline inline-flex items-center gap-1"
                >
                  {isEs ? 'Ver equipo' : 'View team'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-3">
                {CHINA_TEAM.map((sm) => (
                  <div key={sm.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{sm.name}</span>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="text-slate-500">{sm.posCount} POs</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-bold">
                          {sm.alerts} {isEs ? 'alertas' : 'alerts'}
                        </span>
                        <span className="font-bold text-slate-900 w-9 text-right">{sm.attainment}%</span>
                      </div>
                    </div>
                    <ProgressBar value={sm.attainment} color={sm.attainment >= 75 ? 'bg-amber-500' : 'bg-red-500'} />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900 text-sm">
                  {isEs ? 'Clientes prioritarios hoy' : 'Priority clients today'}
                </h2>
                <button
                  onClick={() => setTab('clients')}
                  className="text-xs font-semibold text-agro-700 hover:underline inline-flex items-center gap-1"
                >
                  {isEs ? 'Ver todos' : 'View all'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {chinaClients.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelectClient(c)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
                      <p className="text-xs text-slate-500">
                        {c.seller} · {c.reason}
                      </p>
                    </div>
                    <StatusBadge variant={c.risk === 'high' ? 'danger' : c.risk === 'medium' ? 'warning' : 'success'}>
                      {c.risk === 'high' ? (isEs ? 'Alto' : 'High') : c.risk === 'medium' ? (isEs ? 'Medio' : 'Medium') : (isEs ? 'Bajo' : 'Low')}
                    </StatusBadge>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== EQUIPO ==================== */}
      {tab === 'team' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Mi equipo de ventas · China' : 'My sales team · China'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isEs
                ? 'Rendimiento, POs ingresadas y cobertura de cartera — Diciembre 2026'
                : 'Attainment, booked POs and wallet coverage — December 2026'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CHINA_TEAM.map((sm) => (
              <div
                key={sm.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full ${sm.color} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                    >
                      {sm.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{sm.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{sm.role}</p>
                    </div>
                  </div>
                  <StatusBadge variant="warning" className="tabular-nums">{sm.attainment}%</StatusBadge>
                </div>

                <div>
                  <ProgressBar value={sm.attainment} color={sm.attainment >= 75 ? 'bg-amber-500' : 'bg-red-500'} />
                  <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    {formatMoney(sm.realM * 1_000_000, currency, true)} / {formatMoney(sm.planM * 1_000_000, currency, true)}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                  <div>
                    <p className="text-[10px] text-slate-400">{isEs ? 'Clientes' : 'Clients'}</p>
                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                      {sm.attended}/{sm.totalClients}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">{isEs ? 'Sin ct.' : 'No touch'}</p>
                    <p className="text-sm font-bold text-amber-600 tabular-nums">{sm.noContact}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">{isEs ? 'Alertas' : 'Alerts'}</p>
                    <p className="text-sm font-bold text-red-600 tabular-nums">{sm.alerts}</p>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between">
                  <TrendIndicator trend={sm.trend} lang={lang} />
                  <span className="text-[11px] text-slate-400 tabular-nums">{sm.posCount} POs</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-900 text-sm">
                {isEs ? 'Comparativo de equipo — Diciembre 2026' : 'Team comparison — December 2026'}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">Sales Manager</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Plan cumplido' : 'Attainment'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Real / Plan' : 'Actual / Plan'}</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Atendidos' : 'Attended'}</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Sin contacto' : 'No contact'}</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Alertas' : 'Alerts'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Tendencia' : 'Trend'}</th>
                    <th className="text-right px-5 py-3">{isEs ? 'Estado' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CHINA_TEAM.map((sm) => (
                    <tr key={sm.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-7 h-7 rounded-full ${sm.color} text-white text-[10px] font-bold flex items-center justify-center`}>
                            {sm.initials}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">{sm.name}</p>
                            <p className="text-[11px] text-slate-400">{sm.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 w-40">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={sm.attainment} color={sm.attainment >= 75 ? 'bg-amber-500' : 'bg-red-500'} />
                          <span className="text-xs font-bold tabular-nums text-amber-700 w-9">{sm.attainment}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatMoney(sm.realM * 1_000_000, currency, true)} / {formatMoney(sm.planM * 1_000_000, currency, true)}
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs font-semibold tabular-nums">
                        {sm.attended}/{sm.totalClients}
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs font-semibold text-amber-600 tabular-nums">
                        {sm.noContact}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="inline-flex w-6 h-6 rounded-full bg-amber-50 text-amber-700 border border-amber-200 items-center justify-center text-xs font-bold tabular-nums">
                          {sm.alerts}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <TrendIndicator trend={sm.trend} lang={lang} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <StatusBadge variant="warning">{isEs ? 'Rezagado' : 'Lagging'}</StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CLIENTES EN RIESGO ==================== */}
      {tab === 'clients' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Clientes en riesgo · China' : 'Clients at risk · China'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isEs ? 'Monitoreo de inactividad, mora y caída de volumen' : 'Monitoring inactivity, credit arrears and volume drops'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard
              label={isEs ? 'Riesgo alto' : 'High risk'}
              value={highRiskCount}
              sub={isEs ? 'Acción inmediata' : 'Immediate action'}
              valueClass="text-red-600"
              icon={<AlertTriangle className="w-4 h-4 text-red-500" />}
            />
            <KpiCard
              label={isEs ? 'Riesgo medio' : 'Medium risk'}
              value={medRiskCount}
              sub={isEs ? 'Seguimiento activo' : 'Active follow-up'}
              valueClass="text-amber-600"
              icon={<AlertTriangle className="w-4 h-4 text-amber-500" />}
            />
            <KpiCard
              label={isEs ? 'Sin alerta' : 'Low / No alert'}
              value={lowRiskCount}
              sub={isEs ? 'Monitoreo estándar' : 'Standard monitoring'}
              valueClass="text-emerald-600"
              icon={<UserCheck className="w-4 h-4 text-emerald-500" />}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 mr-1">SM:</span>
              {['all', 'Junhao Tan', 'Meiling Liu', 'Bowen Zhou', 'Xinyi Yang'].map((sm) => (
                <button
                  key={sm}
                  onClick={() => setSmFilter(sm)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    smFilter === sm
                      ? 'bg-agro-700 text-white border-agro-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {sm === 'all' ? (isEs ? 'Todos' : 'All') : sm}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 mr-1">
                {isEs ? 'Riesgo:' : 'Risk:'}
              </span>
              {[
                { id: 'all', label: isEs ? 'Todos' : 'All' },
                { id: 'high', label: isEs ? 'Alto' : 'High' },
                { id: 'medium', label: isEs ? 'Medio' : 'Medium' },
                { id: 'low', label: isEs ? 'Bajo' : 'Low' },
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRiskFilter(r.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    riskFilter === r.id
                      ? 'bg-agro-700 text-white border-agro-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                {filteredClients.length} {isEs ? 'clientes' : 'clients'}
              </span>
              <span className="text-slate-400">
                {isEs ? 'Clic en una fila para ver el perfil 360°' : 'Click a row to open 360° profile'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">{isEs ? 'Cliente' : 'Client'}</th>
                    <th className="text-left px-4 py-3">Sales Manager</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Últ. contacto' : 'Last touch'}</th>
                    <th className="text-right px-4 py-3">{isEs ? 'Volumen' : 'Volume'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Tendencia' : 'Trend'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Motivo' : 'Reason'}</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Riesgo' : 'Risk'}</th>
                    <th className="text-right px-5 py-3">{isEs ? 'Acción' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredClients.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => onSelectClient(c)}
                      className="hover:bg-agro-50/40 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-7 h-7 rounded-full ${c.color} text-white text-[11px] font-bold flex items-center justify-center shrink-0`}>
                            {c.code}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">{c.name}</p>
                            <p className="text-[11px] text-slate-400">{c.city} · {c.incoterm}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{c.seller}</td>
                      <td className="px-4 py-3 text-center text-xs font-semibold tabular-nums text-slate-700">
                        {c.lastContactDays}d
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold tabular-nums text-slate-700">
                        {c.volumeTons} MT
                      </td>
                      <td className="px-4 py-3">
                        <TrendIndicator trend={c.trend} lang={lang} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{c.reason}</td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge
                          variant={c.risk === 'high' ? 'danger' : c.risk === 'medium' ? 'warning' : 'success'}
                        >
                          {c.risk === 'high'
                            ? isEs ? 'Alto' : 'High'
                            : c.risk === 'medium'
                            ? isEs ? 'Medio' : 'Medium'
                            : isEs ? 'Bajo' : 'Low'}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="text-xs font-semibold text-agro-700 whitespace-nowrap">
                          {isEs ? 'Ver 360° →' : 'View 360° →'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STOCK ==================== */}
      {tab === 'stock' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {isEs ? 'Stock de la oficina · China' : 'Office inventory · China'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {isEs
                  ? 'Frigoríficos en Ningbo, Tianjin y Qingdao por antigüedad de lote'
                  : 'Cold storage hubs in Ningbo, Tianjin & Qingdao by lot aging'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span>{isEs ? 'Unidad de peso' : 'Weight unit'}</span>
              <div className="flex items-center bg-white border border-slate-200 rounded-full p-0.5">
                <button
                  onClick={() => setWeightUnit('kg')}
                  className={`px-3 py-1 rounded-full ${weightUnit === 'kg' ? 'bg-agro-700 text-white' : 'text-slate-500'}`}
                >
                  kg
                </button>
                <button
                  onClick={() => setWeightUnit('lb')}
                  className={`px-3 py-1 rounded-full ${weightUnit === 'lb' ? 'bg-agro-700 text-white' : 'text-slate-500'}`}
                >
                  lbs
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label={isEs ? 'Total en frigoríficos' : 'Total in cold storage'}
              value={formatMoney(totalWhUsd, currency, true)}
              sub={formatWeight(totalWhKg, weightUnit)}
            />
            <KpiCard
              label={isEs ? 'Sin comprador asignado' : 'Unassigned stock'}
              value={formatWeight(totalUnassignedKg, weightUnit)}
              sub={isEs ? 'requieren acción' : 'require action'}
              valueClass="text-red-600"
            />
            <KpiCard
              label={isEs ? 'Lotes con >30 días' : 'Lots >30 days'}
              value={criticalLots}
              sub={isEs ? 'lotes críticos' : 'critical lots'}
              valueClass="text-amber-600"
            />
            <KpiCard
              label={isEs ? 'Frigoríficos activos' : 'Active warehouses'}
              value={CHINA_WAREHOUSES.length}
              sub="Ningbo · Tianjin · Qingdao"
            />
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isEs ? 'Distribución de stock por frigorífico' : 'Stock distribution by warehouse'}
            </p>
            <div className="space-y-4">
              {CHINA_WAREHOUSES.map((wh) => {
                const contractPct = Math.round((wh.contractKg / wh.totalKg) * 100);
                return (
                  <div key={wh.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Warehouse className="w-3.5 h-3.5 text-agro-700" />
                        <span className="font-bold text-slate-900">{wh.name}</span>
                        <span className="text-slate-400">{wh.city}</span>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="text-slate-600 font-medium">{formatWeight(wh.totalKg, weightUnit)} total</span>
                        <span className="text-red-600 font-semibold">{formatWeight(wh.unassignedKg, weightUnit)} {isEs ? 'sin asignar' : 'unassigned'}</span>
                        <span className="text-slate-400">{isEs ? 'Capacidad:' : 'Cap:'} {wh.capacityPct}%</span>
                        <span className="font-bold text-slate-900">{formatMoney(wh.valueUsd, currency, true)}</span>
                      </div>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                      <div className="h-3 bg-agro-700" style={{ width: `${contractPct}%` }} />
                      <div className="h-3 bg-amber-400" style={{ width: `${100 - contractPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-3 space-y-2.5">
              {CHINA_WAREHOUSES.map((wh) => {
                const active = wh.id === selectedWh.id;
                return (
                  <button
                    key={wh.id}
                    onClick={() => setSelectedWhId(wh.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      active
                        ? 'bg-agro-700 text-white border-agro-700 shadow-sm'
                        : 'bg-white text-slate-900 border-slate-200/80 hover:border-agro-300 shadow-card'
                    }`}
                  >
                    <p className="font-bold text-sm">{wh.city}</p>
                    <p className={`text-xs mt-1 tabular-nums ${active ? 'text-agro-100' : 'text-slate-500'}`}>
                      {formatWeight(wh.totalKg, weightUnit)}
                    </p>
                    <p className={`text-[11px] font-semibold mt-0.5 tabular-nums ${active ? 'text-amber-300' : 'text-red-600'}`}>
                      {formatWeight(wh.unassignedKg, weightUnit)} {isEs ? 'sin asignar' : 'unassigned'}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-9 bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{selectedWh.name}</h2>
                  <p className="text-xs text-slate-500">
                    {selectedWh.city} · {filteredLots.length} {isEs ? 'lotes' : 'lots'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'all', label: isEs ? 'Todos' : 'All' },
                    { id: 'contract', label: isEs ? 'Contrato' : 'Contract' },
                    { id: 'unassigned', label: isEs ? 'Sin comprador' : 'Unassigned' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setLotFilter(f.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                        lotFilter === f.id
                          ? 'bg-agro-700 text-white border-agro-700'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="text-left px-5 py-3">Lote</th>
                      <th className="text-left px-4 py-3">SKU / Producto</th>
                      <th className="text-right px-4 py-3">{isEs ? 'Volumen' : 'Volume'}</th>
                      <th className="text-right px-4 py-3">{isEs ? 'Valor' : 'Value'}</th>
                      <th className="text-center px-4 py-3">{isEs ? 'Días frío' : 'Age'}</th>
                      <th className="text-left px-4 py-3">{isEs ? 'Comprador' : 'Buyer'}</th>
                      <th className="text-right px-5 py-3">{isEs ? 'Estado' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLots.map((lot) => (
                      <tr key={lot.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-600">{lot.id}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">{lot.sku}</td>
                        <td className="px-4 py-3 text-right text-xs tabular-nums text-slate-700">
                          {formatWeight(lot.kg, weightUnit)}
                        </td>
                        <td className="px-4 py-3 text-right text-xs font-semibold tabular-nums text-slate-800">
                          {formatMoney(lot.valueUsd, currency, true)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <AgingBadge days={lot.days} />
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {lot.buyer || <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <StatusBadge variant={lot.status === 'contract' ? 'success' : 'danger'}>
                            {lot.status === 'contract'
                              ? isEs ? 'Contrato' : 'Contract'
                              : isEs ? 'Sin comprador' : 'Unassigned'}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ALERTAS ==================== */}
      {tab === 'alerts' && (
        <AlertsRulesManager
          title={isEs ? 'Alertas de la oficina' : 'Office alert rules'}
          subtitle={
            isEs
              ? 'Reglas de alerta configuradas para China (Ningbo / Tianjin / Qingdao)'
              : 'Alert rules configured for China office'
          }
          scopeLabel={isEs ? 'Oficina China' : 'China Office'}
          rules={rules}
          onToggleRule={onToggleRule}
          onDeleteRule={onDeleteRule}
          onCreateRule={onCreateRule}
          assignOptions={['Toda la oficina', 'Junhao Tan', 'Meiling Liu', 'Bowen Zhou', 'Xinyi Yang']}
          lang={lang}
        />
      )}
    </div>
  );
}
