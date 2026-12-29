import React, { useState } from 'react';
import {
  BarChart3,
  UserPlus,
  Users,
  Box,
  Bell,
  Search,
  ChevronRight,
  Plus,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  ShoppingBag,
  Sparkles,
  Ship,
  X,
  Factory,
  Container,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Cell,
  Tooltip,
} from 'recharts';
import {
  SALES_MONTHLY_HISTORY,
  CHINA_WAREHOUSES,
  TRANSIT_SHIPMENTS,
  formatMoney,
  formatWeight,
} from '../../data/mockData';
import { AgingBadge, StatusBadge } from '../shared/UI';
import { Client360Content, Client360InlineHeader } from '../shared/Client360Panel';

export function SalesManagerApp({
  tab,
  setTab,
  lang,
  currency,
  weightUnit,
  setWeightUnit,
  clients,
  leads,
  alerts,
  onResolveAlert,
  onAddLead,
  onUpdateLeadStatus,
  onAddLeadNote,
  onConvertLead,
  onAddClientNote,
}) {
  const isEs = lang === 'es';
  const [alertCatFilter, setAlertCatFilter] = useState('all');
  const [leadFilter, setLeadFilter] = useState('all');
  const [leadSearch, setLeadSearch] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [newLeadNote, setNewLeadNote] = useState('');
  const [showNewLeadModal, setShowNewLeadModal] = useState(false);

  const [clientFilter, setClientFilter] = useState('all');
  const [clientSearch, setClientSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState(null);

  const [invTab, setInvTab] = useState('stock'); // stock | transit
  const [selectedWhId, setSelectedWhId] = useState('ningbo');

  const [newLead, setNewLead] = useState({
    name: '',
    company: '',
    channel: 'Food Service',
    origin: 'SIAL Shanghai 2026',
    projectedVolume: '10 MT/mes',
    email: '',
    products: 'Pechuga Pollo IQF, Costillar St. Louis',
  });

  const selectedLead = leads.find((l) => l.id === selectedLeadId) || null;
  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;

  const alertCounts = {
    clients: alerts.filter((a) => a.category === 'clients').length,
    plan: alerts.filter((a) => a.category === 'plan').length,
    inventory: alerts.filter((a) => a.category === 'inventory').length,
    leads: alerts.filter((a) => a.category === 'leads').length,
  };

  const filteredAlerts =
    alertCatFilter === 'all'
      ? alerts
      : alerts.filter((a) => a.category === alertCatFilter);

  const filteredLeads = leads.filter((l) => {
    const matchStatus = leadFilter === 'all' || l.status === leadFilter;
    const q = leadSearch.toLowerCase();
    const matchSearch =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      l.origin.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const salesClients = clients.filter(
    (c) =>
      c.officeId === 'chn' ||
      c.id === 'kanto-pork' ||
      c.id === 'busan-hanaro'
  );

  const filteredClients = salesClients.filter((c) => {
    const matchFilter =
      clientFilter === 'all' ||
      (clientFilter === 'alert' && c.status === 'alert') ||
      (clientFilter === 'active' && c.status === 'active') ||
      (clientFilter === 'inactive' && c.lastContactDays > 25);
    const q = clientSearch.toLowerCase();
    const matchSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.channel.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const activeWarehouse =
    CHINA_WAREHOUSES.find((w) => w.id === selectedWhId) || CHINA_WAREHOUSES[0];

  const leadBadgeVariant = (st) => {
    if (st === 'interested') return 'purple';
    if (st === 'contacted') return 'warning';
    if (st === 'converted') return 'success';
    if (st === 'discarded') return 'neutral';
    return 'info';
  };

  const leadStatusLabel = (st) => {
    const map = {
      es: {
        new: 'Nuevo',
        contacted: 'Contactado',
        interested: 'Interesado',
        converted: 'Convertido',
        discarded: 'Descartado',
      },
      en: {
        new: 'New',
        contacted: 'Contacted',
        interested: 'Interested',
        converted: 'Converted',
        discarded: 'Discarded',
      },
    };
    return map[lang][st] || st;
  };

  const handleCreateLead = (e) => {
    e.preventDefault();
    if (!newLead.name.trim() || !newLead.company.trim()) return;
    onAddLead({
      ...newLead,
      id: `lead-${Date.now()}`,
      initials: newLead.name.trim()[0].toUpperCase(),
      color: 'bg-agro-700',
      status: 'new',
      sampleSent: false,
      phone: '+86 21 6000 0000',
      distributor:
        newLead.channel === 'Distribuidor' ? 'Por definir' : 'Prospección directa',
      notes: [],
    });
    setNewLead({
      name: '',
      company: '',
      channel: 'Food Service',
      origin: 'SIAL Shanghai 2026',
      projectedVolume: '10 MT/mes',
      email: '',
      products: 'Pechuga Pollo IQF, Costillar St. Louis',
    });
    setShowNewLeadModal(false);
  };

  const totalColdKg = CHINA_WAREHOUSES.reduce((s, w) => s + w.totalKg, 0);
  const totalUnassignedKg = CHINA_WAREHOUSES.reduce((s, w) => s + w.unassignedKg, 0);
  const totalTransitKg = TRANSIT_SHIPMENTS.reduce((s, x) => s + x.kg, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10 space-y-6">
      {/* ==================== HOME ==================== */}
      {tab === 'home' && (
        <div className="space-y-6">
          {/* Welcome Hero Banner */}
          <div className="bg-gradient-to-br from-agro-700 via-agro-800 to-agro-900 rounded-2xl p-6 text-white shadow-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-agro-200">
                  {isEs ? 'Diciembre 2026 · Vista diaria comercial' : 'December 2026 · Daily commercial view'}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                  {isEs ? 'Hola, Junhao Tan' : 'Welcome, Junhao Tan'}
                </h1>
                <p className="text-sm text-agro-100/90 mt-1">
                  Key Account Manager · {isEs ? 'Oficina China Este (Ningbo / Shanghái)' : 'East China Office (Ningbo / Shanghai)'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setAlertCatFilter('all');
                    setTab('alerts');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  <span>
                    {alerts.length} {isEs ? 'alertas activas' : 'active alerts'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* KPI Grid + Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Monthly Plan Progress */}
            <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Avance mensual vs. plan' : 'Monthly progress vs. plan'}
                </p>
                <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 mt-3">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    <span>{isEs ? 'Diciembre 2026 — En curso' : 'December 2026 — Current'}</span>
                    <span>93% {isEs ? 'del mes' : 'of month'}</span>
                  </div>
                  <div className="flex items-baseline justify-between mt-2">
                    <div className="tabular-nums">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {formatMoney(2740000, currency, true)}
                      </span>
                      <span className="text-sm text-slate-500 font-medium">
                        {' '}/ {formatMoney(3700000, currency, true)}
                      </span>
                    </div>
                    <span className="text-2xl font-extrabold text-amber-600 tabular-nums">74%</span>
                  </div>
                  <div className="mt-3 h-2.5 bg-amber-200/60 rounded-full overflow-hidden">
                    <div className="h-2.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full w-[74%]" />
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-amber-200/70 text-xs">
                    <span className="text-amber-900 font-medium">
                      {isEs ? 'Proyección cierre mensual' : 'Projected month-end'}
                    </span>
                    <span className="font-bold text-amber-700 tabular-nums">
                      {formatMoney(3180000, currency, true)} ({isEs ? 'brecha' : 'gap'} {formatMoney(520000, currency, true)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                  <p className="text-slate-500">{isEs ? 'Cobertura cartera' : 'Wallet coverage'}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">65%</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">34 / 52 {isEs ? 'clientes' : 'clients'}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                  <p className="text-slate-500">{isEs ? 'POs ingresadas' : 'POs booked'}</p>
                  <p className="text-2xl font-bold text-agro-700 mt-1 tabular-nums">19</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">482 MT {isEs ? 'comprometidas' : 'committed'}</p>
                </div>
              </div>
            </div>

            {/* 6-month Bar Chart */}
            <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {isEs ? 'Histórico últimos 6 meses (USD M)' : 'Last 6 months history (USD M)'}
                  </p>
                  <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                    {isEs ? 'Venta real vs. plan mensual asignado' : 'Actual sales vs. monthly target'}
                  </h2>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-agro-700" />
                    {isEs ? 'Bajo meta' : 'Below plan'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                    {isEs ? 'Sobre meta' : 'On/above plan'}
                  </span>
                </div>
              </div>
              <div className="flex-1 min-h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={SALES_MONTHLY_HISTORY} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} domain={[0, 4.0]} />
                    <Tooltip
                      formatter={(val, name) => [`USD ${val}M`, name === 'real' ? (isEs ? 'Real' : 'Actual') : 'Plan']}
                      contentStyle={{ fontSize: 12, borderRadius: 12, border: '1px solid #E2E8F0' }}
                    />
                    <ReferenceLine y={3.4} stroke="#00428A" strokeDasharray="4 4" />
                    <Bar dataKey="plan" name="plan" fill="#E2E8F0" radius={[6, 6, 0, 0]} barSize={22} />
                    <Bar dataKey="real" name="real" radius={[6, 6, 0, 0]} barSize={22}>
                      {SALES_MONTHLY_HISTORY.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={entry.real >= entry.plan ? '#10B981' : '#00428A'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Alerts Summary + Inventory Band */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Resumen de alertas por categoría' : 'Alerts summary by category'}
                </p>
                <button
                  onClick={() => {
                    setAlertCatFilter('all');
                    setTab('alerts');
                  }}
                  className="text-xs font-semibold text-agro-700 hover:underline"
                >
                  {isEs ? 'Ver todas →' : 'View all →'}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'clients', label: isEs ? 'Clientes' : 'Clients', count: alertCounts.clients, icon: Users, color: 'text-red-600', bg: 'bg-red-50' },
                  { id: 'plan', label: 'Plan', count: alertCounts.plan, icon: BarChart3, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { id: 'inventory', label: isEs ? 'Inventario' : 'Stock', count: alertCounts.inventory, icon: Box, color: 'text-violet-600', bg: 'bg-violet-50' },
                  { id: 'leads', label: 'Leads', count: alertCounts.leads, icon: UserPlus, color: 'text-blue-600', bg: 'bg-blue-50' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setAlertCatFilter(item.id);
                        setTab('alerts');
                      }}
                      className="rounded-xl border border-slate-200/80 p-4 flex flex-col items-start gap-2 hover:border-agro-300 hover:bg-slate-50/70 transition-all text-left"
                    >
                      <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 ${item.color}`} />
                      </div>
                      <span className={`text-2xl font-extrabold leading-none tabular-nums ${item.color}`}>
                        {item.count}
                      </span>
                      <span className="text-xs text-slate-600 font-semibold">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Inventario de la oficina' : 'Office inventory'}
                </p>
                <button
                  onClick={() => setTab('inventory')}
                  className="text-xs font-semibold text-agro-700 hover:underline"
                >
                  {isEs ? 'Abrir stock →' : 'Open stock →'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                  <p className="text-xs text-slate-500">{isEs ? 'Frigoríficos China' : 'Cold storage'}</p>
                  <p className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
                    {formatWeight(totalColdKg, weightUnit)}
                  </p>
                  <p className="text-[11px] text-red-600 font-semibold mt-0.5 tabular-nums">
                    {formatWeight(totalUnassignedKg, weightUnit)} {isEs ? 'sin asignar' : 'unassigned'}
                  </p>
                </div>
                <div className="bg-agro-50/70 border border-agro-100 rounded-xl p-3.5">
                  <p className="text-xs text-agro-700 font-medium">{isEs ? 'En tránsito (ETA)' : 'In transit (ETA)'}</p>
                  <p className="text-lg font-bold text-agro-900 mt-1 tabular-nums">
                    {formatWeight(totalTransitKg, weightUnit)}
                  </p>
                  <p className="text-[11px] text-agro-700/80 mt-0.5">
                    {TRANSIT_SHIPMENTS.length} {isEs ? 'contenedores 40\'HC' : '40\'HC reefers'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Priority Alerts Preview */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              {isEs ? 'Acciones prioritarias recomendadas hoy (NBA)' : 'Top recommended actions today (NBA)'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alerts.slice(0, 2).map((al) => (
                <div
                  key={al.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{al.entity}</h3>
                      <StatusBadge variant={al.severity === 'urgent' ? 'danger' : 'warning'}>
                        {al.severity === 'urgent' ? (isEs ? 'Urgente' : 'Urgent') : (isEs ? 'Media' : 'Medium')}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{al.description}</p>
                    <div className="bg-agro-50 border border-agro-100 rounded-xl p-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-agro-700 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Next Best Action
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">{al.recommendation}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                      <Clock className="w-3.5 h-3.5" /> {al.ageDays} {isEs ? 'días' : 'days'}
                    </span>
                    <button
                      onClick={() => onResolveAlert(al.id)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isEs ? 'Marcar como realizada' : 'Mark as done'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ALERTS ==================== */}
      {tab === 'alerts' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {isEs ? 'Centro de alertas y Next Best Action' : 'Alerts & Next Best Action'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {isEs
                  ? 'Señales accionables priorizadas por riesgo, antigüedad de stock y brecha de plan'
                  : 'Actionable signals prioritized by account risk, stock aging and plan gap'}
              </p>
            </div>
            <StatusBadge variant="danger">
              {alerts.length} {isEs ? 'pendientes' : 'pending'}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <button
              onClick={() => setAlertCatFilter('all')}
              className={`rounded-2xl p-3.5 border text-left transition-all ${
                alertCatFilter === 'all'
                  ? 'bg-agro-700 text-white border-agro-700'
                  : 'bg-white border-slate-200/80 hover:border-agro-300 shadow-card'
              }`}
            >
              <span className={`text-2xl font-extrabold tabular-nums ${alertCatFilter === 'all' ? 'text-white' : 'text-slate-900'}`}>
                {alerts.length}
              </span>
              <p className={`text-xs font-semibold mt-1 ${alertCatFilter === 'all' ? 'text-agro-100' : 'text-slate-500'}`}>
                {isEs ? 'Todas' : 'All'}
              </p>
            </button>
            {[
              { id: 'clients', label: isEs ? 'Clientes' : 'Clients', count: alertCounts.clients, activeCls: 'bg-red-600 text-white border-red-600', idleCls: 'text-red-600' },
              { id: 'plan', label: 'Plan', count: alertCounts.plan, activeCls: 'bg-amber-500 text-white border-amber-500', idleCls: 'text-amber-600' },
              { id: 'inventory', label: isEs ? 'Inventario' : 'Stock', count: alertCounts.inventory, activeCls: 'bg-violet-600 text-white border-violet-600', idleCls: 'text-violet-600' },
              { id: 'leads', label: 'Leads', count: alertCounts.leads, activeCls: 'bg-blue-600 text-white border-blue-600', idleCls: 'text-blue-600' },
            ].map((c) => {
              const active = alertCatFilter === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setAlertCatFilter(active ? 'all' : c.id)}
                  className={`rounded-2xl p-3.5 border text-left transition-all ${
                    active ? c.activeCls : 'bg-white border-slate-200/80 hover:border-agro-300 shadow-card'
                  }`}
                >
                  <span className={`text-2xl font-extrabold tabular-nums ${active ? 'text-white' : c.idleCls}`}>
                    {c.count}
                  </span>
                  <p className={`text-xs font-semibold mt-1 ${active ? 'text-white/90' : 'text-slate-500'}`}>
                    {c.label}
                  </p>
                </button>
              );
            })}
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center shadow-card">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">
                {isEs ? '¡No quedan alertas pendientes en esta categoría!' : 'No pending alerts in this category!'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAlerts.map((al) => (
                <div
                  key={al.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">{al.entity}</h3>
                      <StatusBadge
                        variant={
                          al.severity === 'urgent' ? 'danger' : al.severity === 'medium' ? 'warning' : 'neutral'
                        }
                      >
                        {al.severity === 'urgent'
                          ? isEs ? 'Urgente' : 'Urgent'
                          : al.severity === 'medium'
                          ? isEs ? 'Media' : 'Medium'
                          : isEs ? 'Baja' : 'Low'}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{al.description}</p>
                    <div className="bg-agro-50 border border-agro-100 rounded-xl p-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-agro-700 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {isEs ? 'Recomendación (NBA)' : 'Next Best Action'}
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">{al.recommendation}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 tabular-nums">
                      <Clock className="w-3.5 h-3.5" /> {al.ageDays} {isEs ? 'días' : 'days'}
                    </span>
                    <button
                      onClick={() => onResolveAlert(al.id)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isEs ? 'Marcar como realizada' : 'Mark as done'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== LEADS / PROSPECTOS ==================== */}
      {tab === 'leads' && !selectedLead && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {isEs ? 'Prospectos y Ferias Internacionales' : 'Leads & Trade Show Pipeline'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {leads.length} {isEs ? 'oportunidades registradas' : 'tracked leads'} ·{' '}
                {leads.filter((l) => l.status === 'converted').length}{' '}
                {isEs ? 'convertida a cliente SAP' : 'converted to SAP client'}
              </p>
            </div>
            <button
              onClick={() => setShowNewLeadModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-white text-sm font-semibold shadow-sm"
            >
              <Plus className="w-4 h-4" /> {isEs ? 'Nuevo prospecto' : 'New lead'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder={isEs ? 'Buscar por nombre, empresa o feria...' : 'Search name, company or show...'}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['all', 'new', 'contacted', 'interested', 'converted'].map((st) => (
                <button
                  key={st}
                  onClick={() => setLeadFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                    leadFilter === st
                      ? 'bg-agro-700 text-white border-agro-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st === 'all' ? (isEs ? 'Todos' : 'All') : leadStatusLabel(st)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredLeads.map((lead) => (
              <button
                key={lead.id}
                onClick={() => setSelectedLeadId(lead.id)}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card text-left hover:border-agro-300 transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl ${lead.color} text-white font-bold flex items-center justify-center shrink-0`}
                  >
                    {lead.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-900 text-sm truncate">{lead.name}</p>
                      <StatusBadge variant={leadBadgeVariant(lead.status)}>
                        {leadStatusLabel(lead.status)}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{lead.company}</p>
                    <p className="text-[11px] font-medium text-agro-700 mt-1">
                      {lead.origin} · {lead.channel}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 truncate pr-2">{lead.products}</span>
                  <span className="font-bold text-slate-900 tabular-nums shrink-0 inline-flex items-center gap-1">
                    {lead.projectedVolume}
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lead Detail */}
      {tab === 'leads' && selectedLead && (
        <div className="space-y-5 max-w-4xl">
          <button
            onClick={() => setSelectedLeadId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-agro-700 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> {isEs ? 'Volver a prospectos' : 'Back to leads'}
          </button>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-card flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl ${selectedLead.color} text-white font-bold text-lg flex items-center justify-center`}>
                {selectedLead.initials}
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">{selectedLead.name}</h1>
                <p className="text-sm text-slate-500">{selectedLead.company}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <StatusBadge variant="info">{selectedLead.channel}</StatusBadge>
                  <StatusBadge variant="neutral">{selectedLead.origin}</StatusBadge>
                  <span className="text-xs font-bold text-slate-700 tabular-nums">{selectedLead.projectedVolume}</span>
                </div>
              </div>
            </div>
            <StatusBadge variant={leadBadgeVariant(selectedLead.status)}>
              {leadStatusLabel(selectedLead.status)}
            </StatusBadge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-3 text-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Datos de contacto y muestra' : 'Contact & sample details'}
                </p>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>{selectedLead.email || 'sin-correo@cliente.com'}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{selectedLead.phone}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <ShoppingBag className="w-4 h-4 text-slate-400" />
                  <span>{selectedLead.products}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                  {isEs ? 'Vínculo:' : 'Channel:'} <strong>{selectedLead.distributor}</strong> ·{' '}
                  {isEs ? 'Muestra física:' : 'Sample:'}{' '}
                  <strong>{selectedLead.sampleSent ? (isEs ? 'Enviada' : 'Sent') : (isEs ? 'Pendiente' : 'Pending')}</strong>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Actualizar estado' : 'Update status'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {['new', 'contacted', 'interested', 'converted', 'discarded'].map((st) => (
                    <button
                      key={st}
                      onClick={() => onUpdateLeadStatus(selectedLead.id, st)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        selectedLead.status === st
                          ? 'bg-agro-700 text-white border-agro-700'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {leadStatusLabel(st)}
                    </button>
                  ))}
                </div>
                {selectedLead.status !== 'converted' && (
                  <button
                    onClick={() => {
                      onConvertLead(selectedLead);
                      setSelectedLeadId(null);
                      setTab('clients');
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-sm font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isEs ? 'Convertir a cliente activo' : 'Convert lead to active client'}
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEs ? 'Historial de interacciones' : 'Interaction history'}
              </p>
              <ul className="space-y-3">
                {selectedLead.notes.length === 0 ? (
                  <li className="text-xs text-slate-400">
                    {isEs ? 'Sin interacciones aún.' : 'No interactions yet.'}
                  </li>
                ) : (
                  selectedLead.notes.map((n) => (
                    <li key={n.id} className="text-xs text-slate-700 flex items-start gap-2.5 pb-3 border-b border-slate-100 last:border-0">
                      <span className="w-2 h-2 rounded-full bg-agro-600 mt-1 shrink-0" />
                      <span className="flex-1 leading-relaxed">{n.text}</span>
                      <span className="text-slate-400 shrink-0">{n.date}</span>
                    </li>
                  ))
                )}
              </ul>
              <textarea
                rows={3}
                value={newLeadNote}
                onChange={(e) => setNewLeadNote(e.target.value)}
                placeholder={isEs ? 'Registrar nueva llamada, muestra o seguimiento...' : 'Log new call, sample or follow-up...'}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500 resize-none"
              />
              <button
                onClick={() => {
                  if (!newLeadNote.trim()) return;
                  onAddLeadNote(selectedLead.id, newLeadNote.trim());
                  setNewLeadNote('');
                }}
                className="w-full py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-white text-sm font-bold"
              >
                + {isEs ? 'Agregar nota' : 'Add note'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CLIENTS ==================== */}
      {tab === 'clients' && !selectedClient && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEs ? 'Mi cartera de clientes' : 'My client portfolio'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {salesClients.length} {isEs ? 'cuentas asignadas' : 'assigned accounts'} ·{' '}
              {salesClients.filter((c) => c.status === 'alert').length}{' '}
              {isEs ? 'requieren atención' : 'need attention'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                placeholder={isEs ? 'Buscar cliente, ciudad o canal...' : 'Search client, city or channel...'}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'all', label: isEs ? 'Todos' : 'All' },
                { id: 'alert', label: isEs ? 'Con alerta' : 'Alerts' },
                { id: 'active', label: isEs ? 'Activos' : 'Active' },
                { id: 'inactive', label: isEs ? 'Sin contacto >25d' : 'No touch >25d' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setClientFilter(f.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                    clientFilter === f.id
                      ? 'bg-agro-700 text-white border-agro-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredClients.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedClientId(c.id)}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card text-left hover:border-agro-300 transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-11 h-11 rounded-xl ${c.color} text-white font-bold flex items-center justify-center shrink-0`}>
                    {c.code}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-900 text-sm truncate">{c.name}</p>
                      <StatusBadge variant={c.status === 'alert' ? 'danger' : 'success'}>
                        {c.status === 'alert' ? (isEs ? 'Alerta' : 'Alert') : (isEs ? 'Activo' : 'Active')}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.flag} {c.city} · {c.channel}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{c.sapCode} · {c.incoterm}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs tabular-nums">
                  <div>
                    <span className="text-slate-400 block text-[10px]">{isEs ? 'Volumen' : 'Volume'}</span>
                    <span className="font-bold text-slate-800">{c.volumeTons} MT</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">{isEs ? 'Últ. contacto' : 'Last touch'}</span>
                    <span className={`font-bold ${c.lastContactDays > 25 ? 'text-red-600' : 'text-slate-800'}`}>
                      {c.lastContactDays}d
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Goal Price</span>
                    <span className="font-bold text-agro-700">{formatMoney(c.goalPriceAvg, currency)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Client 360 Inline */}
      {tab === 'clients' && selectedClient && (
        <div className="max-w-4xl">
          <Client360InlineHeader
            client={selectedClient}
            lang={lang}
            onBack={() => setSelectedClientId(null)}
          />
          <Client360Content
            client={selectedClient}
            lang={lang}
            currency={currency}
            weightUnit={weightUnit}
            onAddNote={onAddClientNote}
          />
        </div>
      )}

      {/* ==================== INVENTORY ==================== */}
      {tab === 'inventory' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {isEs ? 'Inventario disponible y embarques' : 'Available stock & shipments'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {isEs
                  ? 'Fuente: Data Lake / SAP · Actualización diaria'
                  : 'Source: Data Lake / SAP · Daily sync'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-white border border-slate-200 rounded-xl p-1 flex gap-1">
                <button
                  onClick={() => setInvTab('stock')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    invTab === 'stock' ? 'bg-agro-700 text-white' : 'text-slate-600'
                  }`}
                >
                  {isEs ? 'Frigorífico' : 'Cold storage'}
                </button>
                <button
                  onClick={() => setInvTab('transit')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    invTab === 'transit' ? 'bg-agro-700 text-white' : 'text-slate-600'
                  }`}
                >
                  {isEs ? 'En tránsito (ETA)' : 'In transit (ETA)'}
                </button>
              </div>
              <div className="flex items-center bg-white border border-slate-200 rounded-full p-0.5 text-[11px] font-bold">
                <button
                  onClick={() => setWeightUnit('kg')}
                  className={`px-2.5 py-1 rounded-full ${weightUnit === 'kg' ? 'bg-agro-700 text-white' : 'text-slate-500'}`}
                >
                  kg
                </button>
                <button
                  onClick={() => setWeightUnit('lb')}
                  className={`px-2.5 py-1 rounded-full ${weightUnit === 'lb' ? 'bg-agro-700 text-white' : 'text-slate-500'}`}
                >
                  lb
                </button>
              </div>
            </div>
          </div>

          {invTab === 'stock' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-3 space-y-2.5">
                {CHINA_WAREHOUSES.map((wh) => {
                  const active = wh.id === activeWarehouse.id;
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
                      <p className={`text-[11px] mt-0.5 ${active ? 'text-agro-100' : 'text-slate-400'}`}>
                        {wh.name}
                      </p>
                      <p className={`text-xs font-semibold mt-2 tabular-nums ${active ? 'text-white' : 'text-slate-700'}`}>
                        {formatWeight(wh.totalKg, weightUnit)}
                      </p>
                      <p className={`text-[11px] font-semibold mt-0.5 tabular-nums ${active ? 'text-amber-300' : 'text-red-600'}`}>
                        {formatWeight(wh.unassignedKg, weightUnit)} {isEs ? 'sin comprador' : 'unassigned'}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-9 bg-white border border-slate-200/80 rounded-2xl shadow-card overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 text-sm">{activeWarehouse.name}</h2>
                    <p className="text-xs text-slate-500">
                      {activeWarehouse.lots.length} {isEs ? 'lotes activos' : 'active lots'} · {isEs ? 'Capacidad' : 'Cap.'} {activeWarehouse.capacityPct}%
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatMoney(activeWarehouse.valueUsd, currency, true)}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="text-left px-5 py-3">Lote</th>
                        <th className="text-left px-4 py-3">SKU</th>
                        <th className="text-right px-4 py-3">{isEs ? 'Volumen' : 'Volume'}</th>
                        <th className="text-center px-4 py-3">{isEs ? 'Días frío' : 'Age'}</th>
                        <th className="text-left px-4 py-3">{isEs ? 'Comprador' : 'Buyer'}</th>
                        <th className="text-right px-5 py-3">{isEs ? 'Estado' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeWarehouse.lots.map((lot) => (
                        <tr key={lot.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-600">{lot.id}</td>
                          <td className="px-4 py-3 font-medium text-slate-900">{lot.sku}</td>
                          <td className="px-4 py-3 text-right text-xs tabular-nums text-slate-700">
                            {formatWeight(lot.kg, weightUnit)}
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
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TRANSIT_SHIPMENTS.map((sh) => (
                <div
                  key={sh.id}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-card space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{sh.sku}</p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {sh.id} · {formatWeight(sh.kg, weightUnit)}
                      </p>
                    </div>
                    <StatusBadge variant={sh.status === 'contract' ? 'success' : 'danger'}>
                      {sh.status === 'contract'
                        ? isEs ? 'Contrato' : 'Contract'
                        : isEs ? 'Sin comprador' : 'Unassigned'}
                    </StatusBadge>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Container className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono">{sh.container}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Factory className="w-3.5 h-3.5 text-slate-400" />
                      <span>{isEs ? 'Planta' : 'Plant'} {sh.plant}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Ship className="w-3.5 h-3.5 text-agro-600" />
                      <span>{sh.vessel}</span>
                    </div>
                    <div className="text-right font-semibold text-agro-700 tabular-nums">
                      ETA {sh.eta.slice(5)} ({sh.daysToEta}d)
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span>{isEs ? 'Puerto destino:' : 'Port:'} <strong>{sh.port}</strong></span>
                    <span>{sh.buyer || (isEs ? 'Disponible para venta' : 'Available to sell')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Responsive Mobile Bottom Bar (ONLY on mobile < md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-4 gap-1 z-30 shadow-lg">
        {[
          { id: 'home', label: 'Home', icon: BarChart3 },
          { id: 'leads', label: isEs ? 'Prospectos' : 'Leads', icon: UserPlus },
          { id: 'clients', label: isEs ? 'Clientes' : 'Clients', icon: Users },
          { id: 'inventory', label: isEs ? 'Stock' : 'Stock', icon: Box },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id || (item.id === 'home' && tab === 'alerts');
          return (
            <button
              key={item.id}
              onClick={() => {
                setSelectedClientId(null);
                setSelectedLeadId(null);
                setTab(item.id);
              }}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold ${
                active ? 'bg-agro-50 text-agro-700' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* New Lead Modal (responsive centered dialog) */}
      {showNewLeadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateLead}
            className="w-full max-w-md bg-white rounded-2xl p-6 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {isEs ? 'Registrar nuevo prospecto' : 'Register new lead'}
              </h3>
              <button
                type="button"
                onClick={() => setShowNewLeadModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              placeholder={isEs ? 'Nombre contacto *' : 'Contact name *'}
              value={newLead.name}
              onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder={isEs ? 'Empresa *' : 'Company *'}
              value={newLead.company}
              onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={newLead.channel}
                onChange={(e) => setNewLead({ ...newLead, channel: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option>Food Service</option>
                <option>Importador</option>
                <option>Distribuidor</option>
                <option>Retail</option>
              </select>
              <select
                value={newLead.origin}
                onChange={(e) => setNewLead({ ...newLead, origin: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option>SIAL Shanghai 2026</option>
                <option>Foodex Japan 2026</option>
                <option>Anuga 2026</option>
                <option>Referido</option>
                <option>Prospección directa</option>
              </select>
            </div>
            <input
              placeholder="Email"
              value={newLead.email}
              onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              placeholder={isEs ? 'Productos de interés' : 'Products of interest'}
              value={newLead.products}
              onChange={(e) => setNewLead({ ...newLead, products: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              placeholder={isEs ? 'Volumen proyectado (ej: 15 MT/mes)' : 'Projected volume'}
              value={newLead.projectedVolume}
              onChange={(e) => setNewLead({ ...newLead, projectedVolume: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowNewLeadModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm"
              >
                {isEs ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-white font-bold text-sm"
              >
                {isEs ? 'Guardar' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
