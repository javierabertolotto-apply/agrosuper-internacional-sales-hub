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
  OFFICES,
  PENDING_STOCK_ASSIGNMENTS,
  formatMoney,
  formatTons,
} from '../../data/mockData';
import {
  AgingBadge,
  KpiCard,
  ProgressBar,
  StatusBadge,
  TrendIndicator,
} from '../shared/UI';
import { AlertsRulesManager } from '../shared/AlertsRulesManager';

export function OficinaCentralView({
  tab,
  setTab,
  lang,
  currency,
  weightUnit,
  clients,
  onSelectClient,
  rules,
  onToggleRule,
  onDeleteRule,
  onCreateRule,
}) {
  const isEs = lang === 'es';
  const [selectedOfficeId, setSelectedOfficeId] = useState('chn');
  const [clientOfficeFilter, setClientOfficeFilter] = useState('all');
  const [onlyAlerts, setOnlyAlerts] = useState(false);

  const selectedOffice = OFFICES.find((o) => o.id === selectedOfficeId) || OFFICES[0];

  const totalRealM = OFFICES.reduce((a, o) => a + o.realM, 0);
  const totalPlanM = OFFICES.reduce((a, o) => a + o.planM, 0);
  const globalAttainment = Math.round((totalRealM / totalPlanM) * 100);
  const totalAttended = OFFICES.reduce((a, o) => a + o.attended, 0);
  const totalClients = OFFICES.reduce((a, o) => a + o.totalClients, 0);
  const globalCoverage = Math.round((totalAttended / totalClients) * 100);
  const laggingOffices = OFFICES.filter((o) => o.attainment < 80).length;
  const totalAlerts = OFFICES.reduce((a, o) => a + o.alerts, 0);
  const totalSellers = OFFICES.reduce((a, o) => a + o.sellers.length, 0);

  const filteredClients = clients.filter((c) => {
    const matchOffice = clientOfficeFilter === 'all' || c.officeId === clientOfficeFilter;
    const matchAlert = !onlyAlerts || c.status === 'alert';
    return matchOffice && matchAlert;
  });

  const openOfficeDetail = (officeId) => {
    setSelectedOfficeId(officeId);
    setTab('offices');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* ==================== RESUMEN GLOBAL ==================== */}
      {tab === 'summary' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Resumen Global · Diciembre 2026' : 'Global Summary · December 2026'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {OFFICES.length} {isEs ? 'oficinas' : 'offices'} · {totalSellers}{' '}
              {isEs ? 'ejecutivos comerciales · consolidado internacional' : 'sales reps · international consolidation'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label={isEs ? 'Presupuesto global' : 'Global sales plan'}
              value={`${globalAttainment}%`}
              sub={`${formatMoney(totalRealM * 1_000_000, currency, true)} / ${formatMoney(totalPlanM * 1_000_000, currency, true)}`}
              valueClass={globalAttainment >= 85 ? 'text-emerald-600' : 'text-amber-600'}
            />
            <KpiCard
              label={isEs ? 'Cobertura cartera' : 'Wallet coverage'}
              value={`${globalCoverage}%`}
              sub={`${totalAttended} / ${totalClients} ${isEs ? 'clientes' : 'clients'}`}
              valueClass="text-agro-700"
            />
            <KpiCard
              label={isEs ? 'Oficinas bajo 80%' : 'Offices below 80%'}
              value={laggingOffices}
              sub={`${isEs ? 'de' : 'of'} ${OFFICES.length} ${isEs ? 'oficinas' : 'offices'}`}
              valueClass="text-red-600"
            />
            <KpiCard
              label={isEs ? 'Alertas activas' : 'Active alerts'}
              value={totalAlerts}
              sub={isEs ? 'en mercados internacionales' : 'across global markets'}
              valueClass="text-amber-500"
            />
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900 text-sm">
                {isEs ? 'Rendimiento por oficina — Diciembre 2026' : 'Performance by office — December 2026'}
              </h2>
              <span className="text-xs text-slate-400">
                {isEs ? 'Clic en una oficina para profundizar' : 'Click an office to drill down'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">{isEs ? 'Oficina / Mercado' : 'Office / Market'}</th>
                    <th className="text-left px-4 py-3 hidden lg:table-cell">{isEs ? 'Proteína foco' : 'Core protein'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Real / Plan' : 'Actual / Plan'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Avance' : 'Progress'}</th>
                    <th className="text-center px-4 py-3">{isEs ? 'Atendidos' : 'Attended'}</th>
                    <th className="text-right px-4 py-3">{isEs ? 'Inmovilizado' : 'Aged stock'}</th>
                    <th className="text-center px-5 py-3">{isEs ? 'Alertas' : 'Alerts'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {OFFICES.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => openOfficeDetail(o.id)}
                      className="hover:bg-agro-50/40 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="text-base">{o.flag}</span>
                          <div>
                            <p className="font-semibold text-slate-900">{o.name[lang]}</p>
                            <p className="text-[11px] text-slate-400">{o.countryManager}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 hidden lg:table-cell">{o.mainProtein}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatMoney(o.realM * 1_000_000, currency, true)} / {formatMoney(o.planM * 1_000_000, currency, true)}
                      </td>
                      <td className="px-4 py-3.5 w-44">
                        <div className="flex items-center gap-2.5">
                          <ProgressBar value={o.attainment} />
                          <span
                            className={`text-xs font-bold tabular-nums w-9 ${
                              o.attainment >= 85
                                ? 'text-emerald-600'
                                : o.attainment >= 75
                                ? 'text-amber-600'
                                : 'text-red-600'
                            }`}
                          >
                            {o.attainment}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs font-medium text-slate-600 tabular-nums">
                        {o.attended} / {o.totalClients}
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs font-medium text-slate-600 tabular-nums">
                        {formatTons(o.immobilizedTons, weightUnit)}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="inline-flex w-6 h-6 rounded-full bg-red-50 text-red-600 border border-red-200 items-center justify-center text-xs font-bold tabular-nums">
                          {o.alerts}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEs ? 'Inventario valorizado por mercado' : 'Cold storage value by market'}
              </p>
              <div className="space-y-3.5">
                {OFFICES.slice(0, 5).map((o) => {
                  const pct = Math.min(100, Math.round((o.warehouseUsd / 1_800_000) * 100));
                  return (
                    <div key={o.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">
                          {o.flag} {o.shortName[lang]}
                        </span>
                        <span className="text-slate-500 tabular-nums">
                          {formatTons(Math.round(o.warehouseKg / 1000), weightUnit)}{' '}
                          <strong className="text-slate-900 ml-1">
                            {formatMoney(o.warehouseUsd, currency, true)}
                          </strong>
                        </span>
                      </div>
                      <ProgressBar value={pct} color="bg-agro-700" />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEs ? 'Lotes críticos sin comprador' : 'Aged unassigned lots'}
              </p>
              <div className="divide-y divide-slate-100">
                {PENDING_STOCK_ASSIGNMENTS.map((item) => (
                  <div key={item.lotId} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">
                        {item.office} · <span className="font-medium text-slate-600">{item.sku}</span>
                      </p>
                      <p className="text-slate-400 font-mono text-[11px]">{item.lotId}</p>
                    </div>
                    <div className="flex items-center gap-2.5 tabular-nums">
                      <span className="font-bold text-slate-800">{formatTons(item.tons, weightUnit)}</span>
                      <AgingBadge days={item.days} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== VISTA POR OFICINA ==================== */}
      {tab === 'offices' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Vista por oficina' : 'View by office'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isEs
                ? 'Rendimiento mensual, ejecutivos e inventario por mercado'
                : 'Monthly attainment, reps and inventory by market'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden divide-y divide-slate-100">
              {OFFICES.map((o) => {
                const active = o.id === selectedOffice.id;
                return (
                  <button
                    key={o.id}
                    onClick={() => setSelectedOfficeId(o.id)}
                    className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors ${
                      active ? 'bg-agro-700 text-white' : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span className="text-lg">{o.flag}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm truncate">{o.shortName[lang]}</p>
                      <p className={`text-[11px] tabular-nums ${active ? 'text-agro-100' : 'text-slate-400'}`}>
                        {o.attainment}% plan · {o.region}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-9 space-y-5">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {selectedOffice.flag} {selectedOffice.name[lang]} · {selectedOffice.region}
                  </p>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                    {isEs ? 'Rendimiento Diciembre 2026' : 'December 2026 Performance'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    CM: {selectedOffice.countryManager} · {selectedOffice.sellers.length} {isEs ? 'ejecutivos' : 'reps'} · {selectedOffice.mainProtein}
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-extrabold tabular-nums ${selectedOffice.attainment >= 85 ? 'text-emerald-600' : 'text-amber-500'}`}>
                    {selectedOffice.attainment}%
                  </div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {formatMoney(selectedOffice.realM * 1_000_000, currency, true)} / {formatMoney(selectedOffice.planM * 1_000_000, currency, true)}
                  </p>
                  <div className="mt-1">
                    <StatusBadge variant={selectedOffice.attainment >= 85 ? 'success' : 'warning'}>
                      {selectedOffice.attainment >= 85 ? (isEs ? 'En plan' : 'On plan') : (isEs ? 'Rezagado' : 'Lagging')}
                    </StatusBadge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                    {isEs ? 'Avance mensual vs. plan (USD M)' : 'Monthly actual vs. plan (USD M)'}
                  </p>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={selectedOffice.monthly} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #E2E8F0' }} />
                        <Bar dataKey="real" name={isEs ? 'Real' : 'Actual'} fill="#00428A" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="plan" name="Plan" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="xl:col-span-5 grid grid-cols-2 gap-3.5">
                  <KpiCard
                    label={isEs ? 'Clientes atendidos' : 'Clients attended'}
                    value={`${selectedOffice.attended}/${selectedOffice.totalClients}`}
                    sub={`${Math.round((selectedOffice.attended / selectedOffice.totalClients) * 100)}% ${isEs ? 'cobertura' : 'coverage'}`}
                  />
                  <KpiCard
                    label={isEs ? 'Sin contacto' : 'No contact'}
                    value={selectedOffice.noContact}
                    sub={isEs ? 'clientes' : 'clients'}
                    valueClass="text-amber-600"
                  />
                  <KpiCard
                    label={isEs ? 'Inmovilizado' : 'Aged stock'}
                    value={formatTons(selectedOffice.immobilizedTons, weightUnit)}
                    sub={isEs ? 'en frigorífico' : 'in cold storage'}
                  />
                  <KpiCard
                    label={isEs ? 'Alertas activas' : 'Active alerts'}
                    value={selectedOffice.alerts}
                    sub={isEs ? 'requieren atención' : 'need attention'}
                    valueClass="text-red-600"
                  />
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-sm">
                    {isEs ? 'Ejecutivos de la oficina' : 'Office sales reps'}
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="text-left px-5 py-2.5">{isEs ? 'Ejecutivo' : 'Rep'}</th>
                        <th className="text-left px-4 py-2.5">{isEs ? 'Avance plan' : 'Attainment'}</th>
                        <th className="text-center px-4 py-2.5">{isEs ? 'Clientes' : 'Clients'}</th>
                        <th className="text-center px-4 py-2.5">{isEs ? 'Alertas' : 'Alerts'}</th>
                        <th className="text-right px-5 py-2.5">{isEs ? 'Estado' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedOffice.sellers.map((s) => (
                        <tr key={s.name}>
                          <td className="px-5 py-3 font-semibold text-slate-900">
                            <span className="inline-flex w-7 h-7 rounded-full bg-agro-700 text-white text-[11px] font-bold items-center justify-center mr-2.5">
                              {s.initials}
                            </span>
                            {s.name}
                          </td>
                          <td className="px-4 py-3 w-44">
                            <div className="flex items-center gap-2">
                              <ProgressBar value={s.attainment} />
                              <span className="text-xs font-bold tabular-nums">{s.attainment}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center text-xs font-semibold tabular-nums">{s.clients}</td>
                          <td className="px-4 py-3 text-center">
                            <span className="inline-flex w-6 h-6 rounded-full bg-amber-50 text-amber-700 border border-amber-200 items-center justify-center text-xs font-bold tabular-nums">
                              {s.alerts}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <StatusBadge variant={s.status === 'onPlan' ? 'success' : 'warning'}>
                              {s.status === 'onPlan' ? (isEs ? 'En plan' : 'On plan') : (isEs ? 'Rezagado' : 'Lagging')}
                            </StatusBadge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Inventario de la oficina' : 'Office inventory'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4">
                    <p className="text-xs text-slate-500">{isEs ? 'Frigorífico' : 'Cold storage'}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                      {formatMoney(selectedOffice.warehouseUsd, currency, true)}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {formatTons(Math.round(selectedOffice.warehouseKg / 1000), weightUnit)}
                    </p>
                  </div>
                  <div className="bg-agro-50 border border-agro-100 rounded-xl p-4">
                    <p className="text-xs text-agro-700 font-medium">{isEs ? 'En tránsito (Reefer)' : 'In transit (Reefer)'}</p>
                    <p className="text-2xl font-bold text-agro-900 mt-1 tabular-nums">
                      {formatMoney(selectedOffice.transitUsd, currency, true)}
                    </p>
                    <p className="text-xs text-agro-700/80 mt-0.5 tabular-nums">
                      {formatTons(selectedOffice.transitTons, weightUnit)}
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {selectedOffice.lots.map((l) => (
                    <div key={l.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{l.sku}</p>
                        <p className="text-slate-400 font-mono text-[11px]">{l.id}</p>
                      </div>
                      <div className="flex items-center gap-2.5 tabular-nums">
                        <span className="font-bold text-slate-800">{formatTons(l.tons, weightUnit)}</span>
                        <AgingBadge days={l.days} />
                        <StatusBadge variant={l.status === 'contract' ? 'success' : 'danger'}>
                          {l.status === 'contract' ? (isEs ? 'Contrato' : 'Contract') : (isEs ? 'Sin comprador' : 'Unassigned')}
                        </StatusBadge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CLIENTES GLOBALES ==================== */}
      {tab === 'clients' && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Asignaciones y cobertura global de clientes' : 'Global client assignments & coverage'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isEs
                ? 'Cobertura de cartera y estado de contacto por mercado'
                : 'Wallet coverage and contact status by market'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {OFFICES.map((o) => (
              <div
                key={o.id}
                onClick={() => setClientOfficeFilter(clientOfficeFilter === o.id ? 'all' : o.id)}
                className={`bg-white border rounded-2xl p-3.5 shadow-card cursor-pointer transition-all ${
                  clientOfficeFilter === o.id ? 'border-agro-600 ring-2 ring-agro-500/20' : 'border-slate-200/80 hover:border-agro-300'
                }`}
              >
                <p className="text-xs font-bold text-slate-900 mb-2">
                  {o.flag} {o.shortName[lang]}
                </p>
                <div className="space-y-1 text-[11px] tabular-nums">
                  <div className="flex justify-between text-slate-500">
                    <span>{isEs ? 'Total' : 'Total'}</span>
                    <strong className="text-slate-900">{o.totalClients}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>{isEs ? 'Atend.' : 'Active'}</span>
                    <strong className="text-emerald-600">{o.attended}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>{isEs ? 'Sin ct.' : 'No touch'}</span>
                    <strong className="text-red-600">{o.noContact}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 mr-1">
                {isEs ? 'Oficina:' : 'Office:'}
              </span>
              <button
                onClick={() => setClientOfficeFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  clientOfficeFilter === 'all'
                    ? 'bg-agro-700 text-white border-agro-700'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {isEs ? 'Todas' : 'All'}
              </button>
              {OFFICES.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setClientOfficeFilter(o.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    clientOfficeFilter === o.id
                      ? 'bg-agro-700 text-white border-agro-700'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {o.shortName[lang]}
                </button>
              ))}
            </div>

            <button
              onClick={() => setOnlyAlerts(!onlyAlerts)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                onlyAlerts
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isEs ? 'Solo con alerta' : 'Alerts only'}
            </button>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                {filteredClients.length} {isEs ? 'clientes' : 'clients'} ·{' '}
                {filteredClients.filter((c) => c.status === 'alert').length}{' '}
                {isEs ? 'con alerta' : 'with alert'}
              </span>
              <span className="text-slate-400">
                {isEs ? 'Clic en un cliente para abrir su perfil 360°' : 'Click a client to open 360° profile'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">{isEs ? 'Cliente' : 'Client'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'País / Ciudad' : 'Country / City'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Canal' : 'Channel'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Ejecutivo' : 'Rep'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Tendencia' : 'Trend'}</th>
                    <th className="text-left px-4 py-3">{isEs ? 'Último contacto' : 'Last touch'}</th>
                    <th className="text-right px-5 py-3">{isEs ? 'Estado' : 'Status'}</th>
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
                            <p className="text-[11px] text-slate-400">{c.sapCode} · {c.incoterm}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {c.flag} {c.city}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{c.channel}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{c.seller}</td>
                      <td className="px-4 py-3">
                        <TrendIndicator trend={c.trend} lang={lang} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{c.lastContactLabel}</td>
                      <td className="px-5 py-3 text-right">
                        <StatusBadge variant={c.status === 'alert' ? 'danger' : 'success'}>
                          {c.status === 'alert' ? (isEs ? 'Con alerta' : 'Alert') : (isEs ? 'Activo' : 'Active')}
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

      {/* ==================== ALERTAS PERSONALIZADAS ==================== */}
      {tab === 'alerts' && (
        <AlertsRulesManager
          title={isEs ? 'Alertas personalizadas' : 'Custom alert rules'}
          subtitle={
            isEs
              ? 'Crea y gestiona reglas de alerta para monitorear oficinas internacionales'
              : 'Create and manage alert rules across international offices'
          }
          rules={rules}
          onToggleRule={onToggleRule}
          onDeleteRule={onDeleteRule}
          onCreateRule={onCreateRule}
          assignOptions={['Todas', 'EE.UU.', 'Japón', 'China', 'Corea', 'México', 'Europa', 'LatAm']}
          lang={lang}
        />
      )}
    </div>
  );
}
