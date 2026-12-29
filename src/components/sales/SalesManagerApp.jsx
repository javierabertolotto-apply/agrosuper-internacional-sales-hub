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
  ShoppingBag,
  Sparkles,
  Ship,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ReferenceLine,
  Cell,
  Tooltip,
} from 'recharts';
import {
  SALES_MONTHLY_HISTORY,
  CHINA_WAREHOUSES,
  TRANSIT_SHIPMENTS,
  formatWeight,
} from '../../data/mockData';
import { AgingBadge, BrandBadge, StatusBadge } from '../shared/UI';
import { Client360Content, Client360InlineHeader } from '../shared/Client360Panel';

export function SalesManagerApp({
  lang,
  setLang,
  currency,
  weightUnit,
  setWeightUnit,
  onSwitchRole,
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
  const [tab, setTab] = useState('home'); // home | leads | clients | inventory | alerts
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

  // New Lead form state
  const [newLead, setNewLead] = useState({
    name: '',
    company: '',
    channel: 'Directo',
    origin: 'Feria Internacional',
    projectedVolume: '400 kg/mes',
    email: '',
    products: 'Pechuga IQF 2kg',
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
      l.company.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const salesClients = clients.filter(
    (c) =>
      c.officeId === 'chn' ||
      c.id === 'pacific-hk' ||
      c.id === 'osaka-meats' ||
      c.id === 'seoul-fresh'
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
      c.country.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const shanghaiLots = CHINA_WAREHOUSES[0].lots.slice(0, 6);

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
      phone: '+00 000 000 000',
      distributor: newLead.channel === 'Distribuidor' ? 'Por definir' : 'Prospección directa',
      notes: [],
    });
    setNewLead({
      name: '',
      company: '',
      channel: 'Directo',
      origin: 'Feria Internacional',
      projectedVolume: '400 kg/mes',
      email: '',
      products: 'Pechuga IQF 2kg',
    });
    setShowNewLeadModal(false);
  };

  return (
    <div className="py-4 sm:py-8 px-2 sm:px-4 flex flex-col items-center">
      {/* Subtle hint above phone frame */}
      <p className="hidden sm:block text-xs text-slate-500 mb-3">
        {isEs
          ? 'Vista mobile-first del Sales Manager (uso diario en terreno)'
          : 'Mobile-first Sales Manager view (daily field workflow)'}
      </p>

      {/* Phone Shell */}
      <div className="w-full max-w-[412px] bg-[#F3F5F8] sm:rounded-[38px] sm:border-[10px] sm:border-slate-900 shadow-phone overflow-hidden flex flex-col min-h-[760px] sm:h-[820px] relative">
        {/* Mobile Top App Bar */}
        <header className="bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandBadge size="sm" label="AS" />
            <div className="leading-tight min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">Sales Hub</p>
              <p className="text-[11px] text-slate-500 truncate">
                {isEs ? 'Agrosuper Internacional' : 'Agrosuper International'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center bg-slate-100 rounded-full p-0.5 text-[11px] font-bold">
              <button
                onClick={() => setLang('es')}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  lang === 'es' ? 'bg-agro-700 text-white' : 'text-slate-500'
                }`}
              >
                ES
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded-full transition-colors ${
                  lang === 'en' ? 'bg-agro-700 text-white' : 'text-slate-500'
                }`}
              >
                EN
              </button>
            </div>
            <div className="w-7 h-7 rounded-full bg-agro-700 text-white text-[11px] font-bold flex items-center justify-center">
              AR
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-6">
          {/* ==================== HOME ==================== */}
          {tab === 'home' && (
            <>
              {/* Hero Blue Card with Role Switcher */}
              <div className="bg-gradient-to-br from-agro-700 to-agro-900 rounded-2xl p-4 text-white shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider uppercase text-agro-200">
                      KPIs · MAYO 2025
                    </p>
                    <h1 className="text-lg font-bold tracking-tight mt-0.5">
                      {isEs ? 'Mi Plan — Mayo 2025' : 'My Plan — May 2025'}
                    </h1>
                    <p className="text-xs text-agro-100/90 mt-0.5">
                      Andrea Rivas · {isEs ? 'Oficina Shanghái' : 'Shanghai Office'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setAlertCatFilter('all');
                      setTab('alerts');
                    }}
                    className="relative p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors"
                    aria-label="Alertas"
                  >
                    <Bell className="w-5 h-5 text-white" />
                    {alerts.length > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {alerts.length}
                      </span>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1.5 mt-3.5">
                  <button className="px-2.5 py-1 rounded-full bg-white text-agro-800 text-[11px] font-bold">
                    {isEs ? 'Vendedor' : 'Sales'}
                  </button>
                  <button
                    onClick={() => onSwitchRole('country')}
                    className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold transition-colors"
                  >
                    Country
                  </button>
                  <button
                    onClick={() => onSwitchRole('central')}
                    className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold transition-colors"
                  >
                    Central
                  </button>
                </div>
              </div>

              {/* Monthly Progress Card */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Avance mensual vs. plan (USD M)' : 'Monthly progress vs. plan (USD M)'}
                </p>
                <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-card space-y-4">
                  <div className="bg-[#FDF4D7] border border-amber-200/80 rounded-xl p-3.5">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      <span>{isEs ? 'Mayo 2025 — Mes en curso' : 'May 2025 — Current month'}</span>
                    </div>
                    <div className="flex items-baseline justify-between mt-1">
                      <div className="tabular-nums">
                        <span className="text-2xl font-extrabold text-slate-900">1.42M</span>
                        <span className="text-sm text-slate-500 font-medium"> / 2M</span>
                      </div>
                      <span className="text-2xl font-extrabold text-amber-600 tabular-nums">71%</span>
                    </div>
                    <div className="mt-2.5 h-2.5 bg-amber-200/60 rounded-full overflow-hidden">
                      <div className="h-2.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full w-[71%]" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-amber-900/80 mt-2">
                      <span>{isEs ? '44% del mes transcurrido · Ritmo adecuado' : '44% of month elapsed · On pace'}</span>
                      <span className="font-semibold">| {isEs ? 'proyectado' : 'projected'}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-amber-200/70 text-xs">
                      <span className="text-amber-900 font-medium">
                        {isEs ? 'Venta proyectada al cierre' : 'Projected month-end'}
                      </span>
                      <span className="font-bold text-amber-700 tabular-nums">3.2M</span>
                    </div>
                  </div>

                  {/* 6-month mini chart */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      {isEs ? 'Histórico 6 meses anteriores' : 'Previous 6 months'}
                    </p>
                    <div className="h-36 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={SALES_MONTHLY_HISTORY} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                          <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} domain={[0, 2.3]} />
                          <Tooltip
                            formatter={(val) => [`USD ${val}M`, isEs ? 'Real' : 'Actual']}
                            contentStyle={{ fontSize: 11, borderRadius: 10, border: '1px solid #E2E8F0' }}
                          />
                          <ReferenceLine y={2.0} stroke="#00428A" strokeDasharray="3 3" />
                          <Bar dataKey="real" radius={[4, 4, 0, 0]} barSize={14}>
                            {SALES_MONTHLY_HISTORY.map((entry, idx) => (
                              <Cell
                                key={idx}
                                fill={entry.real >= entry.plan ? '#22C55E' : '#2563EB'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex items-center justify-center gap-4 text-[10px] text-slate-500 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-blue-600" /> {isEs ? 'Real' : 'Actual'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" /> {isEs ? 'Sobre meta' : 'Above plan'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Alerts Summary */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {isEs ? 'Resumen de alertas' : 'Alerts summary'}
                  </p>
                  <button
                    onClick={() => {
                      setAlertCatFilter('all');
                      setTab('alerts');
                    }}
                    className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold tabular-nums"
                  >
                    {alerts.length} total
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'clients', label: isEs ? 'Clientes' : 'Clients', count: alertCounts.clients, icon: Users, color: 'text-red-600' },
                    { id: 'plan', label: 'Plan', count: alertCounts.plan, icon: BarChart3, color: 'text-amber-600' },
                    { id: 'inventory', label: isEs ? 'Inventario' : 'Stock', count: alertCounts.inventory, icon: Box, color: 'text-violet-600' },
                    { id: 'leads', label: 'Leads', count: alertCounts.leads, icon: UserPlus, color: 'text-blue-600' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setAlertCatFilter(item.id);
                          setTab('alerts');
                        }}
                        className="bg-white border border-slate-200/80 rounded-2xl p-2.5 shadow-card flex flex-col items-center gap-1 hover:border-agro-300 transition-colors"
                      >
                        <Icon className={`w-4 h-4 ${item.color}`} />
                        <span className={`text-lg font-extrabold leading-none tabular-nums ${item.color}`}>
                          {item.count}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Inventory Band (MVP Req) */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-card">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {isEs ? 'Cobertura e inventario' : 'Coverage & inventory'}
                  </p>
                  <button
                    onClick={() => setTab('inventory')}
                    className="text-[11px] font-semibold text-agro-700"
                  >
                    {isEs ? 'Ver todo →' : 'View all →'}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-slate-50 rounded-xl p-2.5">
                    <span className="text-slate-500 block">{isEs ? 'Frigorífico local' : 'Cold storage'}</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {formatWeight(312000, weightUnit)}
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2.5">
                    <span className="text-slate-500 block">{isEs ? 'En tránsito (ETA)' : 'In transit (ETA)'}</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {formatWeight(130000, weightUnit)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ==================== ALERTS ==================== */}
          {tab === 'alerts' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <button
                    onClick={() => setTab('home')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-agro-700 mb-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Home
                  </button>
                  <h1 className="text-lg font-bold text-slate-900">
                    {isEs ? 'Todas las alertas' : 'All alerts'}
                  </h1>
                </div>
                <StatusBadge variant="danger">
                  {alerts.length} {isEs ? 'pendientes' : 'pending'}
                </StatusBadge>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'clients', label: isEs ? 'Clientes' : 'Clients', count: alertCounts.clients, icon: Users, activeCls: 'bg-red-600 text-white border-red-600', idleCls: 'text-red-600' },
                  { id: 'plan', label: 'Plan', count: alertCounts.plan, icon: BarChart3, activeCls: 'bg-amber-500 text-white border-amber-500', idleCls: 'text-amber-600' },
                  { id: 'inventory', label: isEs ? 'Stock' : 'Stock', count: alertCounts.inventory, icon: Box, activeCls: 'bg-violet-600 text-white border-violet-600', idleCls: 'text-violet-600' },
                  { id: 'leads', label: 'Leads', count: alertCounts.leads, icon: UserPlus, activeCls: 'bg-blue-600 text-white border-blue-600', idleCls: 'text-blue-600' },
                ].map((c) => {
                  const Icon = c.icon;
                  const active = alertCatFilter === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setAlertCatFilter(active ? 'all' : c.id)}
                      className={`rounded-2xl p-2.5 border flex flex-col items-center gap-1 transition-all ${
                        active
                          ? c.activeCls
                          : 'bg-white border-slate-200/80 shadow-card'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-white' : c.idleCls}`} />
                      <span className={`text-lg font-extrabold leading-none tabular-nums ${active ? 'text-white' : c.idleCls}`}>
                        {c.count}
                      </span>
                      <span className={`text-[10px] font-medium ${active ? 'text-white/90' : 'text-slate-500'}`}>
                        {c.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {filteredAlerts.length === 0 ? (
                <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-800">
                    {isEs ? '¡Todo al día en esta categoría!' : 'All caught up in this category!'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAlerts.map((al) => (
                    <div
                      key={al.id}
                      className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-slate-900 text-sm leading-snug">
                          {al.entity}
                        </h3>
                        <StatusBadge
                          variant={
                            al.severity === 'urgent'
                              ? 'danger'
                              : al.severity === 'medium'
                              ? 'warning'
                              : 'neutral'
                          }
                        >
                          {al.severity === 'urgent'
                            ? isEs ? 'Urgente' : 'Urgent'
                            : al.severity === 'medium'
                            ? isEs ? 'Media' : 'Medium'
                            : isEs ? 'Baja' : 'Low'}
                        </StatusBadge>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {al.description}
                      </p>
                      <div className="bg-agro-50 border border-agro-100 rounded-xl p-3 space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-agro-700 inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {isEs ? 'Recomendación (NBA)' : 'Next Best Action'}
                        </p>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {al.recommendation}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-red-600 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {al.ageDays} {isEs ? 'días' : 'days'}
                        </span>
                      </div>
                      <button
                        onClick={() => onResolveAlert(al.id)}
                        className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {isEs ? 'Marcar como realizada' : 'Mark as done'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== LEADS / PROSPECTOS ==================== */}
          {tab === 'leads' && !selectedLead && (
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {isEs ? 'Prospectos' : 'Leads'}
                  </h1>
                  <p className="text-xs text-slate-500">
                    {leads.length} {isEs ? 'registrados' : 'tracked'} ·{' '}
                    {leads.filter((l) => l.status === 'converted').length}{' '}
                    {isEs ? 'convertido' : 'converted'}
                  </p>
                </div>
                <button
                  onClick={() => setShowNewLeadModal(true)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" /> {isEs ? 'Nuevo' : 'New'}
                </button>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder={isEs ? 'Buscar prospecto o empresa...' : 'Search lead or company...'}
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

              <div className="space-y-2.5">
                {filteredLeads.map((lead) => (
                  <button
                    key={lead.id}
                    onClick={() => setSelectedLeadId(lead.id)}
                    className="w-full bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-card flex items-center gap-3 text-left hover:border-agro-300 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${lead.color} text-white font-bold flex items-center justify-center shrink-0`}
                    >
                      {lead.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{lead.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {lead.company} · {lead.channel}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <StatusBadge variant={leadBadgeVariant(lead.status)}>
                          {leadStatusLabel(lead.status)}
                        </StatusBadge>
                        {lead.notes.length > 0 && (
                          <span className="text-[11px] text-slate-400">
                            {lead.notes.length} {lead.notes.length === 1 ? 'nota' : 'notas'}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold text-slate-500 tabular-nums">
                        {lead.projectedVolume}
                      </p>
                      <ChevronRight className="w-4 h-4 text-slate-400 ml-auto mt-1" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Lead Detail */}
          {tab === 'leads' && selectedLead && (
            <div className="space-y-3.5">
              <button
                onClick={() => setSelectedLeadId(null)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-agro-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {isEs ? 'Prospectos' : 'Leads'}
              </button>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">{selectedLead.name}</h1>
                  <p className="text-sm text-slate-500">{selectedLead.company}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <StatusBadge variant="info">{selectedLead.channel}</StatusBadge>
                    <span className="text-xs font-semibold text-slate-600 tabular-nums">
                      {selectedLead.projectedVolume}
                    </span>
                  </div>
                </div>
                <StatusBadge variant={leadBadgeVariant(selectedLead.status)}>
                  {leadStatusLabel(selectedLead.status)}
                </StatusBadge>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-2.5 text-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Datos de contacto' : 'Contact details'}
                </p>
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>{selectedLead.email || 'sin-correo@cliente.com'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <ShoppingBag className="w-4 h-4 text-slate-400" />
                  <span>{selectedLead.products}</span>
                </div>
                <div className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                  {isEs ? 'Origen:' : 'Origin:'} <strong>{selectedLead.origin}</strong> ·{' '}
                  {isEs ? 'Muestra:' : 'Sample:'}{' '}
                  <strong>{selectedLead.sampleSent ? (isEs ? 'Enviada' : 'Sent') : (isEs ? 'Pendiente' : 'Pending')}</strong>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Actualizar estado' : 'Update status'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['contacted', 'interested', 'converted', 'discarded'].map((st) => (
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
                    className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isEs ? 'Marcar como convertido a cliente' : 'Convert lead to client'}
                  </button>
                )}
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {isEs ? 'Historial de interacciones' : 'Interaction history'}
                </p>
                <ul className="space-y-2">
                  {selectedLead.notes.length === 0 ? (
                    <li className="text-xs text-slate-400">
                      {isEs ? 'Sin interacciones aún.' : 'No interactions yet.'}
                    </li>
                  ) : (
                    selectedLead.notes.map((n) => (
                      <li key={n.id} className="text-xs text-slate-700 flex items-start gap-2 pb-2 border-b border-slate-100 last:border-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-agro-600 mt-1.5 shrink-0" />
                        <span className="flex-1">{n.text}</span>
                        <span className="text-slate-400 shrink-0">{n.date}</span>
                      </li>
                    ))
                  )}
                </ul>
                <textarea
                  rows={2}
                  value={newLeadNote}
                  onChange={(e) => setNewLeadNote(e.target.value)}
                  placeholder={isEs ? 'Registrar nueva interacción...' : 'Log new interaction...'}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500 resize-none"
                />
                <button
                  onClick={() => {
                    if (!newLeadNote.trim()) return;
                    onAddLeadNote(selectedLead.id, newLeadNote.trim());
                    setNewLeadNote('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold"
                >
                  + {isEs ? 'Agregar nota' : 'Add note'}
                </button>
              </div>
            </div>
          )}

          {/* ==================== CLIENTS ==================== */}
          {tab === 'clients' && !selectedClient && (
            <div className="space-y-3.5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  {isEs ? 'Clientes' : 'Clients'}
                </h1>
                <p className="text-xs text-slate-500">
                  {salesClients.length} {isEs ? 'asignados' : 'assigned'} ·{' '}
                  {salesClients.filter((c) => c.lastContactDays <= 20).length}{' '}
                  {isEs ? 'atendidos este mes' : 'active this month'}
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder={isEs ? 'Buscar cliente...' : 'Search client...'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: isEs ? 'Todos' : 'All' },
                  { id: 'alert', label: isEs ? 'Con alerta' : 'Alerts' },
                  { id: 'active', label: isEs ? 'Activos' : 'Active' },
                  { id: 'inactive', label: isEs ? 'Inactivos' : 'Inactive' },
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

              <div className="space-y-2.5">
                {filteredClients.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedClientId(c.id)}
                    className="w-full bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-card flex items-center gap-3 text-left hover:border-agro-300 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${c.color} text-white font-bold flex items-center justify-center shrink-0`}
                    >
                      {c.code}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{c.name}</p>
                      <p className="text-xs text-slate-500 truncate">{c.channel}</p>
                      <p className="text-[11px] font-semibold mt-1">
                        <span
                          className={
                            c.trend === 'up'
                              ? 'text-emerald-600'
                              : c.trend === 'down'
                              ? 'text-red-600'
                              : 'text-slate-500'
                          }
                        >
                          {c.trend === 'up' ? '↑ Creciendo' : c.trend === 'down' ? '↓ Bajando' : '→ Estable'}
                        </span>
                        {c.status === 'alert' && (
                          <span className="text-red-600"> · Alerta</span>
                        )}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Client 360 Inline */}
          {tab === 'clients' && selectedClient && (
            <div>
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
                compact
              />
            </div>
          )}

          {/* ==================== INVENTORY ==================== */}
          {tab === 'inventory' && (
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    {isEs ? 'Inventario' : 'Inventory'}
                  </h1>
                  <p className="text-[11px] text-slate-500">
                    {isEs ? 'Fuente: Data Lake · Actualizado hoy' : 'Source: Data Lake · Updated today'}
                  </p>
                </div>
                <div className="flex items-center bg-white border border-slate-200 rounded-full p-0.5 text-[11px] font-bold">
                  <button
                    onClick={() => setWeightUnit('kg')}
                    className={`px-2.5 py-1 rounded-full ${
                      weightUnit === 'kg' ? 'bg-agro-700 text-white' : 'text-slate-500'
                    }`}
                  >
                    kg
                  </button>
                  <button
                    onClick={() => setWeightUnit('lb')}
                    className={`px-2.5 py-1 rounded-full ${
                      weightUnit === 'lb' ? 'bg-agro-700 text-white' : 'text-slate-500'
                    }`}
                  >
                    lb
                  </button>
                </div>
              </div>

              <div className="bg-slate-200/70 p-1 rounded-xl grid grid-cols-2 gap-1">
                <button
                  onClick={() => setInvTab('stock')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    invTab === 'stock' ? 'bg-white text-agro-700 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {isEs ? 'Frigorífico' : 'Cold storage'}
                </button>
                <button
                  onClick={() => setInvTab('transit')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    invTab === 'transit' ? 'bg-white text-agro-700 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {isEs ? 'En tránsito' : 'In transit'}
                </button>
              </div>

              {invTab === 'stock' ? (
                <>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {isEs ? 'Stock en frigorífico · Antigüedad por lote' : 'Cold storage stock · Lot aging'}
                  </p>
                  <div className="space-y-2.5">
                    {shanghaiLots.map((lot) => (
                      <div
                        key={lot.id}
                        className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-card flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">{lot.sku}</p>
                          <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                            {lot.id} · {formatWeight(lot.kg, weightUnit)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <AgingBadge days={lot.days} />
                          <StatusBadge variant={lot.status === 'contract' ? 'success' : 'danger'}>
                            {lot.status === 'contract'
                              ? isEs ? 'Contrato' : 'Contract'
                              : isEs ? 'Sin comprador' : 'Unassigned'}
                          </StatusBadge>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-card">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      {isEs ? 'Referencia de antigüedad' : 'Aging reference'}
                    </p>
                    <div className="flex items-center gap-4 text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" /> &lt; 20 {isEs ? 'días' : 'd'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500" /> 20–40 {isEs ? 'días' : 'd'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-red-500" /> &gt; 40 {isEs ? 'días' : 'd'}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {isEs ? 'Embarques en tránsito · ETA por puerto' : 'In-transit shipments · Port ETA'}
                  </p>
                  <div className="space-y-2.5">
                    {TRANSIT_SHIPMENTS.map((sh) => (
                      <div
                        key={sh.id}
                        className="bg-white border border-slate-200/80 rounded-2xl p-3.5 shadow-card space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{sh.sku}</p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {sh.id} · {formatWeight(sh.kg, weightUnit)}
                            </p>
                          </div>
                          <StatusBadge variant={sh.status === 'contract' ? 'success' : 'danger'}>
                            {sh.status === 'contract'
                              ? isEs ? 'Contrato' : 'Contract'
                              : isEs ? 'Sin comprador' : 'Unassigned'}
                          </StatusBadge>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Ship className="w-3.5 h-3.5 text-agro-600" />
                            {sh.port}
                          </span>
                          <span className="font-semibold text-agro-700 tabular-nums">
                            ETA {sh.eta.slice(5)} ({sh.daysToEta}d)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="bg-white border-t border-slate-200/90 px-2 py-2 grid grid-cols-4 gap-1 shrink-0 z-20">
          {[
            { id: 'home', label: isEs ? 'Home' : 'Home', icon: BarChart3 },
            { id: 'leads', label: isEs ? 'Prospectos' : 'Leads', icon: UserPlus },
            { id: 'clients', label: isEs ? 'Clientes' : 'Clients', icon: Users },
            { id: 'inventory', label: isEs ? 'Inventario' : 'Stock', icon: Box },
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
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-semibold transition-colors ${
                  active ? 'bg-agro-50 text-agro-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* New Lead Modal inside mobile shell */}
        {showNewLeadModal && (
          <div className="absolute inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] flex items-end">
            <form
              onSubmit={handleCreateLead}
              className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[90%] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">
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
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newLead.channel}
                  onChange={(e) => setNewLead({ ...newLead, channel: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  <option>Directo</option>
                  <option>Distribuidor</option>
                  <option>Food Service</option>
                  <option>Retail</option>
                </select>
                <select
                  value={newLead.origin}
                  onChange={(e) => setNewLead({ ...newLead, origin: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  <option>Feria Internacional</option>
                  <option>Referido</option>
                  <option>Prospección propia</option>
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
                placeholder={isEs ? 'Volumen proyectado (ej: 500 kg/mes)' : 'Projected volume'}
                value={newLead.projectedVolume}
                onChange={(e) => setNewLead({ ...newLead, projectedVolume: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-agro-700 hover:bg-agro-800 text-white font-bold text-sm"
              >
                {isEs ? 'Guardar prospecto' : 'Save lead'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
