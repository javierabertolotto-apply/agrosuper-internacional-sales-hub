import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  Bell,
  Box,
  UserCheck,
  UserPlus,
  BarChart3,
  Briefcase,
} from 'lucide-react';
import {
  GLOBAL_CLIENTS,
  INITIAL_LEADS,
  INITIAL_ALERTS,
  INITIAL_ALERT_RULES_GLOBAL,
  INITIAL_ALERT_RULES_CHINA,
} from './data/mockData';
import { BrandBadge } from './components/shared/UI';
import { Client360Drawer } from './components/shared/Client360Panel';
import { SalesManagerApp } from './components/sales/SalesManagerApp';
import { SalesDirectorView } from './components/director/SalesDirectorView';
import { CountryManagerView } from './components/country/CountryManagerView';
import { OficinaCentralView } from './components/central/OficinaCentralView';

export default function App() {
  const [role, setRole] = useState('director'); // central | country | director | sales
  const [lang, setLang] = useState('es'); // es | en
  const [currency, setCurrency] = useState('USD'); // USD | CNY | MXN | JPY
  const [weightUnit, setWeightUnit] = useState('kg'); // kg | lb

  const [salesTab, setSalesTab] = useState('home');
  const [directorTab, setDirectorTab] = useState('overview');
  const [countryTab, setCountryTab] = useState('summary');
  const [centralTab, setCentralTab] = useState('summary');

  const [clients, setClients] = useState(GLOBAL_CLIENTS);
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [globalRules, setGlobalRules] = useState(INITIAL_ALERT_RULES_GLOBAL);
  const [chinaRules, setChinaRules] = useState(INITIAL_ALERT_RULES_CHINA);
  const [drawerClientId, setDrawerClientId] = useState(null);

  const isEs = lang === 'es';
  const drawerClient = clients.find((c) => c.id === drawerClientId) || null;

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setDrawerClientId(null);
  };

  const handleResolveAlert = (alertId) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };

  const handleAddLead = (lead) => {
    setLeads((prev) => [lead, ...prev]);
  };

  const handleUpdateLeadStatus = (leadId, status) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
  };

  const handleAddLeadNote = (leadId, text) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              notes: [
                { id: `ln-${Date.now()}`, text, date: isEs ? 'Hoy' : 'Today' },
                ...l.notes,
              ],
            }
          : l
      )
    );
  };

  const handleConvertLead = (lead) => {
    handleUpdateLeadStatus(lead.id, 'converted');
    const exists = clients.some(
      (c) => c.name.toLowerCase() === lead.company.toLowerCase()
    );
    if (!exists) {
      const newClient = {
        id: `conv-${Date.now()}`,
        code: lead.company.slice(0, 2).toUpperCase(),
        color: 'bg-emerald-600',
        name: lead.company,
        country: 'China',
        flag: '🌐',
        office: 'China',
        officeId: 'chn',
        seller: 'Junhao Tan',
        channel: lead.channel,
        segment: 'Cliente Nuevo',
        relation: 'Spot',
        deliveryMode: 'Venta directa (FCL)',
        contactName: lead.name,
        contactRole: 'Comprador',
        phone: lead.phone,
        email: lead.email || 'contacto@cliente.com',
        city: 'Por definir',
        trend: 'up',
        lastContactDays: 0,
        lastContactLabel: isEs ? 'Hoy' : 'Today',
        status: 'active',
        risk: 'low',
        volumeTons: 12,
        reason: isEs ? 'Convertido desde Lead' : 'Converted from Lead',
        sapCode: 'SAP-PEND',
        frequencyDays: 30,
        avgVolumeTons: 12,
        activeSkus: 1,
        possibleSkus: 5,
        goalPriceAvg: 3.95,
        realPriceAvg: 3.95,
        creditTerm: 'Prepago',
        creditStatus: 'Al día',
        creditLimitUsd: 250000,
        incoterm: 'CIF',
        orders: [],
        skuPrices: [
          {
            sku: lead.products.split(',')[0] || 'Pechuga Pollo IQF',
            goal: 3.95,
            real: 3.95,
            share: 100,
          },
        ],
        notes: lead.notes.map((n) => ({ ...n, tag: 'Contacto' })),
      };
      setClients((prev) => [newClient, ...prev]);
    }
  };

  const handleAddClientNote = (clientId, note) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              notes: [note, ...(c.notes || [])],
              lastContactDays: 0,
              lastContactLabel: isEs ? 'Hoy' : 'Today',
            }
          : c
      )
    );
  };

  const toggleRule = (setter) => (id) =>
    setter((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  const deleteRule = (setter) => (id) =>
    setter((prev) => prev.filter((r) => r.id !== id));
  const createRule = (setter) => (rule) =>
    setter((prev) => [rule, ...prev]);

  const salesNav = [
    { id: 'home', label: 'Home', icon: BarChart3 },
    { id: 'alerts', label: isEs ? 'Alertas' : 'Alerts', icon: Bell, badge: alerts.length },
    { id: 'leads', label: isEs ? 'Prospectos' : 'Leads', icon: UserPlus },
    { id: 'clients', label: isEs ? 'Clientes' : 'Clients', icon: Users },
    { id: 'inventory', label: isEs ? 'Inventario' : 'Stock', icon: Box },
  ];

  const directorNav = [
    { id: 'overview', label: isEs ? 'Resumen Dual' : 'Dual Overview', icon: LayoutDashboard },
    { id: 'team', label: isEs ? 'Subequipo & Cuotas' : 'Subteam & Quotas', icon: UserCheck, badge: 7 },
    { id: 'accounts', label: isEs ? 'Cuentas Clave' : 'Key Accounts', icon: Briefcase },
    { id: 'leads', label: isEs ? 'Pipeline Leads' : 'Leads Pipeline', icon: UserPlus },
  ];

  const countryNav = [
    { id: 'summary', label: isEs ? 'Resumen' : 'Summary', icon: LayoutDashboard },
    { id: 'team', label: isEs ? 'Equipo' : 'Team', icon: UserCheck },
    { id: 'clients', label: isEs ? 'Clientes' : 'Clients', icon: Users },
    { id: 'stock', label: 'Stock', icon: Box },
    { id: 'alerts', label: isEs ? 'Alertas' : 'Alerts', icon: Bell, badge: 9 },
  ];

  const centralNav = [
    { id: 'summary', label: isEs ? 'Resumen' : 'Summary', icon: LayoutDashboard },
    { id: 'offices', label: isEs ? 'Oficinas' : 'Offices', icon: Building2 },
    { id: 'clients', label: isEs ? 'Clientes' : 'Clients', icon: Users },
    { id: 'alerts', label: isEs ? 'Alertas' : 'Alerts', icon: Bell, badge: 29 },
  ];

  const navByRole = {
    sales: salesNav,
    director: directorNav,
    country: countryNav,
    central: centralNav,
  };
  const tabByRole = {
    sales: salesTab,
    director: directorTab,
    country: countryTab,
    central: centralTab,
  };
  const setTabByRole = {
    sales: setSalesTab,
    director: setDirectorTab,
    country: setCountryTab,
    central: setCentralTab,
  };

  const activeNav = navByRole[role];
  const activeTab = tabByRole[role];
  const setActiveTab = setTabByRole[role];

  const avatarMap = { sales: 'JT', director: 'VI', country: 'SV', central: 'SC' };
  const avatarCode = avatarMap[role];

  return (
    <div className="min-h-screen bg-[#F3F5F8] flex flex-col">
      {/* Unified Real Enterprise Header (100% Responsive) */}
      <header className="bg-white border-b border-slate-200/90 sticky top-0 z-30 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <BrandBadge size="md" label="AS" />
            <div className="leading-tight hidden sm:block">
              <p className="font-bold text-slate-900 text-sm tracking-tight">
                Sales Hub
              </p>
              <p className="text-[11px] text-slate-500">
                {isEs ? 'Agrosuper Internacional' : 'Agrosuper International'}
              </p>
            </div>
          </div>

          {/* Primary Navigation (Desktop) */}
          <nav className="hidden md:flex items-center gap-1">
            {activeNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    active
                      ? 'text-agro-700 bg-agro-50'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold leading-none tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Role Selector, Lang, Currency, Avatar */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Rol"
              value={role}
              onChange={(e) => switchRole(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-agro-500/30 cursor-pointer"
            >
              <option value="central">{isEs ? 'Oficina Central' : 'Head Office'}</option>
              <option value="country">Country Manager</option>
              <option value="director">Sales Director</option>
              <option value="sales">{isEs ? 'Ejecutivo Comercial' : 'Sales Manager'}</option>
            </select>

            <div className="hidden sm:flex items-center bg-slate-100 rounded-full p-0.5 text-[11px] font-bold">
              <button
                onClick={() => setLang('es')}
                className={`px-2 py-0.5 rounded-full ${
                  lang === 'es' ? 'bg-agro-700 text-white' : 'text-slate-500'
                }`}
              >
                ES
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded-full ${
                  lang === 'en' ? 'bg-agro-700 text-white' : 'text-slate-500'
                }`}
              >
                EN
              </button>
            </div>

            <select
              aria-label="Moneda"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="hidden lg:block rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="USD">USD</option>
              <option value="CNY">CNY ¥</option>
              <option value="JPY">JPY ¥</option>
              <option value="MXN">MXN $</option>
            </select>

            <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {avatarCode}
            </div>
          </div>
        </div>

        {/* Secondary Responsive Tab Strip on Mobile */}
        {role !== 'sales' && (
          <div className="md:hidden border-t border-slate-100 px-3 py-1.5 flex gap-1 overflow-x-auto bg-white">
            {activeNav.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    active ? 'bg-agro-50 text-agro-700' : 'text-slate-500'
                  }`}
                >
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 ? ` (${item.badge})` : ''}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {role === 'sales' && (
          <SalesManagerApp
            tab={salesTab}
            setTab={setSalesTab}
            lang={lang}
            currency={currency}
            weightUnit={weightUnit}
            setWeightUnit={setWeightUnit}
            clients={clients}
            leads={leads}
            alerts={alerts}
            onResolveAlert={handleResolveAlert}
            onAddLead={handleAddLead}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onAddLeadNote={handleAddLeadNote}
            onConvertLead={handleConvertLead}
            onAddClientNote={handleAddClientNote}
          />
        )}

        {role === 'director' && (
          <SalesDirectorView
            tab={directorTab}
            setTab={setDirectorTab}
            lang={lang}
            currency={currency}
            clients={clients}
            leads={leads}
            onSelectClient={(c) => setDrawerClientId(c.id)}
          />
        )}

        {role === 'country' && (
          <CountryManagerView
            tab={countryTab}
            setTab={setCountryTab}
            lang={lang}
            currency={currency}
            weightUnit={weightUnit}
            setWeightUnit={setWeightUnit}
            clients={clients}
            onSelectClient={(c) => setDrawerClientId(c.id)}
            rules={chinaRules}
            onToggleRule={toggleRule(setChinaRules)}
            onDeleteRule={deleteRule(setChinaRules)}
            onCreateRule={createRule(setChinaRules)}
          />
        )}

        {role === 'central' && (
          <OficinaCentralView
            tab={centralTab}
            setTab={setCentralTab}
            lang={lang}
            currency={currency}
            weightUnit={weightUnit}
            clients={clients}
            onSelectClient={(c) => setDrawerClientId(c.id)}
            rules={globalRules}
            onToggleRule={toggleRule(setGlobalRules)}
            onDeleteRule={deleteRule(setGlobalRules)}
            onCreateRule={createRule(setGlobalRules)}
          />
        )}
      </main>

      {/* Shared Client 360° Slide-over Drawer */}
      <Client360Drawer
        client={drawerClient}
        onClose={() => setDrawerClientId(null)}
        lang={lang}
        currency={currency}
        weightUnit={weightUnit}
        onAddNote={handleAddClientNote}
      />
    </div>
  );
}
