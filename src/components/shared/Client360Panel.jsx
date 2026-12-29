import React, { useState } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Star,
  ArrowLeft,
  X,
  Package,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { StatusBadge } from './UI';
import { formatMoney, formatWeight } from '../../data/mockData';

export function Client360Content({
  client,
  lang = 'es',
  currency = 'USD',
  weightUnit = 'kg',
  onAddNote,
  compact = false,
}) {
  const [activeTab, setActiveTab] = useState('360');
  const [noteTag, setNoteTag] = useState('Producto');
  const [noteProduct, setNoteProduct] = useState(
    client.skuPrices?.[0]?.sku || 'Pechuga IQF 2kg'
  );
  const [noteText, setNoteText] = useState('');

  const isEs = lang === 'es';
  const tabs = [
    { id: '360', label: isEs ? 'Vista 360' : '360 View' },
    { id: 'orders', label: 'OC SAP' },
    { id: 'equation', label: isEs ? 'Ecuación' : 'Mix & Price' },
    { id: 'notes', label: isEs ? 'Notas' : 'Notes' },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote(client.id, {
      id: `note-${Date.now()}`,
      tag: noteTag,
      text: noteText.trim(),
      product: noteProduct,
      date: isEs ? 'Hoy' : 'Today',
    });
    setNoteText('');
  };

  const priceDelta = client.realPriceAvg - client.goalPriceAvg;
  const tagColors = {
    Visita: 'bg-violet-50 text-violet-700 border-violet-200',
    Contacto: 'bg-amber-50 text-amber-700 border-amber-200',
    Producto: 'bg-agro-50 text-agro-700 border-agro-200',
  };

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="bg-slate-100/90 p-1 rounded-xl grid grid-cols-4 gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-white text-agro-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === '360' && (
        <div className="space-y-3.5">
          {/* Basic Info (Nivel 2) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isEs ? 'Información básica' : 'Basic information'}
            </p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 text-slate-700">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-medium">{client.contactName}</span>
                <span className="text-slate-400">— {client.contactRole}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="tabular-nums">{client.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{client.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{client.city}</span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-slate-500 text-xs">
                  <Star className="w-4 h-4 text-slate-400" />
                  <span>{isEs ? 'Segmento' : 'Segment'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusBadge variant="warning">🏅 {client.segment}</StatusBadge>
                  <StatusBadge variant="info">{client.sapCode}</StatusBadge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="bg-slate-50 rounded-xl p-2.5">
                  <span className="text-slate-400 block">{isEs ? 'Relación' : 'Relation'}</span>
                  <span className="font-semibold text-slate-800">{client.relation}</span>
                </div>
                <div className="bg-slate-50 rounded-xl p-2.5">
                  <span className="text-slate-400 block">{isEs ? 'Incoterm / Entrega' : 'Incoterm'}</span>
                  <span className="font-semibold text-slate-800">{client.incoterm}</span>
                </div>
              </div>
            </div>
          </div>

          {/* KPIs clave (Nivel 3) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isEs ? 'KPIs clave (último año móvil)' : 'Key KPIs (rolling 12m)'}
            </p>
            <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'} gap-2.5`}>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-[11px] text-slate-500">{isEs ? 'Frecuencia' : 'Frequency'}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">~{client.frequencyDays}d</p>
                <p className="text-[11px] text-red-600 font-medium mt-0.5">
                  ↓ {isEs ? 'entre pedidos' : 'between POs'}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-[11px] text-slate-500">{isEs ? 'Volumen prom.' : 'Avg. volume'}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{client.avgVolumeTons} t</p>
                <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
                  ↑ {isEs ? 'por pedido' : 'per order'}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-[11px] text-slate-500">{isEs ? 'SKU promedio' : 'Avg. SKUs'}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">{client.activeSkus} SKUs</p>
                <p className="text-[11px] text-red-600 font-medium mt-0.5">
                  ↓ {isEs ? `de ${client.possibleSkus} posibles` : `of ${client.possibleSkus} possible`}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-[11px] text-slate-500">{isEs ? 'Goal price prom.' : 'Avg. goal price'}</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                  {formatMoney(client.goalPriceAvg, currency)}/kg
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  → {isEs ? 'últimos 12m' : 'last 12m'}
                </p>
              </div>
            </div>
          </div>

          {/* Goal Price by SKU */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isEs ? 'Goal price promedio por SKU' : 'Average goal price per SKU'}
            </p>
            <div className="divide-y divide-slate-100">
              {client.skuPrices?.map((sp) => (
                <div key={sp.sku} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{sp.sku}</p>
                    <p className="text-[11px] text-slate-400">
                      {isEs ? 'Real:' : 'Actual:'} {formatMoney(sp.real, currency)}/kg · {sp.share}% mix
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="font-bold text-agro-700">{formatMoney(sp.goal, currency)}/kg</span>
                    <p
                      className={`text-[11px] font-semibold ${
                        sp.real >= sp.goal ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {sp.real >= sp.goal ? '+' : ''}
                      {((sp.real - sp.goal) * 100 / sp.goal).toFixed(1)}% vs goal
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Credit snapshot (Nivel 4) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                <ShieldCheck className="w-4.5 h-4.5 text-agro-700" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {isEs ? 'Condición de crédito' : 'Credit status'}: {client.creditTerm}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {isEs ? 'Límite:' : 'Limit:'} {formatMoney(client.creditLimitUsd, currency, true)}
                </p>
              </div>
            </div>
            <StatusBadge
              variant={client.creditStatus.toLowerCase().includes('mora') ? 'danger' : 'success'}
            >
              {client.creditStatus}
            </StatusBadge>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-3">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isEs ? 'Pedidos activos (SAP)' : 'Active orders (SAP)'}
              </p>
              <StatusBadge variant="info">{client.orders.length} OCs</StatusBadge>
            </div>
            {client.orders.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                <Package className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                {isEs ? 'Sin pedidos activos en tránsito actualmente.' : 'No active orders currently in transit.'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {client.orders.map((order) => (
                  <div
                    key={order.id}
                    className={`rounded-xl border p-3.5 ${
                      order.delayedDays > 0
                        ? 'bg-red-50/50 border-red-200'
                        : 'bg-slate-50 border-slate-200/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{order.sku}</p>
                        <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {order.id} · {formatWeight(order.kg, weightUnit)} · {formatMoney(order.price, currency)}/kg
                        </p>
                      </div>
                      <StatusBadge variant={order.delayedDays > 0 ? 'danger' : 'info'}>
                        {order.status}
                      </StatusBadge>
                    </div>
                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-200/60 text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <Clock className="w-3.5 h-3.5" />
                        ETA: <strong>{order.eta}</strong>
                      </span>
                      {order.delayedDays > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          +{order.delayedDays}d {isEs ? 'atraso' : 'delay'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isEs ? 'En fecha' : 'On time'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'equation' && (
        <div className="space-y-3.5">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isEs ? 'Ecuación comercial (Mix & Precio)' : 'Commercial equation (Mix & Price)'}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-agro-50/70 rounded-xl p-3 border border-agro-100">
                <p className="text-[11px] text-agro-700 font-medium">{isEs ? 'Desviación vs Goal' : 'Gap vs Goal'}</p>
                <p className={`text-xl font-bold mt-0.5 tabular-nums ${priceDelta >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {priceDelta >= 0 ? '+' : ''}
                  {formatMoney(priceDelta, currency)}/kg
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                <p className="text-[11px] text-slate-500 font-medium">{isEs ? 'Potencial Cross-sell' : 'Cross-sell gap'}</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
                  {client.possibleSkus - client.activeSkus} SKUs
                </p>
              </div>
            </div>
            <div className="space-y-2.5 pt-2">
              {client.skuPrices?.map((sp) => (
                <div key={sp.sku} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{sp.sku}</span>
                    <span className="text-slate-500 tabular-nums">{sp.share}% {isEs ? 'del mix' : 'share'}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-2 bg-agro-700 rounded-full"
                      style={{ width: `${sp.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
              <strong>{isEs ? 'Oportunidad sugerida:' : 'Suggested opportunity:'}</strong>{' '}
              {isEs
                ? 'Clientes similares del canal suman Salmón Porciones IQF y Pavo Deli 5kg. Agregar 1 SKU podría elevar el ticket mensual ~14%.'
                : 'Peer accounts in this channel also buy Salmon Portions IQF and Deli Turkey 5kg. Adding 1 SKU could lift monthly volume ~14%.'}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-3.5">
          {/* New note form */}
          <form
            onSubmit={handleSave}
            className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isEs ? 'Nueva nota' : 'New note'}
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {isEs ? 'Motivo de nota' : 'Reason'}
              </label>
              <select
                value={noteTag}
                onChange={(e) => setNoteTag(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
              >
                <option value="Producto">{isEs ? 'Producto' : 'Product'}</option>
                <option value="Visita">{isEs ? 'Visita presencial' : 'On-site visit'}</option>
                <option value="Contacto">{isEs ? 'Contacto / Llamada' : 'Call / Contact'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {isEs ? 'Producto tratado' : 'Product discussed'}
              </label>
              <select
                value={noteProduct}
                onChange={(e) => setNoteProduct(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500"
              >
                <option>Panceta Cerdo Sin Cuero</option>
                <option>Costillar St. Louis Cerdo</option>
                <option>Pechuga Pollo Deshuesada IQF</option>
                <option>Alas Mid-Joint Pollo 10kg</option>
                <option>Salmón Trim D Fresco 10lb</option>
                <option>Bondiola Cerdo Sin Hueso</option>
                <option>Pechuga Pavo Deli 5kg</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {isEs ? 'Observaciones' : 'Observations'}
              </label>
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={isEs ? 'Detalles sobre producto o acuerdo...' : 'Details about product or agreement...'}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-agro-500/30 focus:border-agro-500 resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-agro-700 hover:bg-agro-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              {isEs ? 'Guardar nota' : 'Save note'}
            </button>
          </form>

          {/* Notes timeline */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-card space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isEs ? 'Historial de notas' : 'Notes history'}
            </p>
            {(!client.notes || client.notes.length === 0) ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                {isEs ? 'Aún no hay notas registradas.' : 'No notes recorded yet.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {client.notes.map((n) => (
                  <div key={n.id} className="py-3 flex gap-3 items-start">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 mt-0.5 ${
                        tagColors[n.tag] || tagColors.Producto
                      }`}
                    >
                      {n.tag}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 leading-snug">{n.text}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{n.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function Client360Drawer({
  client,
  onClose,
  lang,
  currency,
  weightUnit,
  onAddNote,
}) {
  if (!client) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[2px]">
      <div className="w-full max-w-xl bg-[#F3F5F8] h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        <div className="bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl ${client.color} text-white font-bold flex items-center justify-center shrink-0`}
            >
              {client.code}
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900 truncate">{client.name}</h2>
              <p className="text-xs text-slate-500">
                {client.flag} {client.country} · {client.channel} · {client.seller}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <Client360Content
            client={client}
            lang={lang}
            currency={currency}
            weightUnit={weightUnit}
            onAddNote={onAddNote}
          />
        </div>
      </div>
    </div>
  );
}

export function Client360InlineHeader({ client, onBack, lang }) {
  return (
    <div className="space-y-3 mb-4">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-agro-700 hover:text-agro-800"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {lang === 'es' ? 'Clientes' : 'Clients'}
      </button>
      <div className="flex items-center gap-3">
        <div
          className={`w-11 h-11 rounded-xl ${client.color} text-white font-bold flex items-center justify-center shrink-0 text-base`}
        >
          {client.code}
        </div>
        <div className="min-w-0">
          <h2 className="font-bold text-slate-900 text-base leading-tight truncate">
            {client.name}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {client.flag} {client.country} · {client.channel}
          </p>
        </div>
      </div>
    </div>
  );
}
