'use client';

import { useState, useEffect } from 'react';
import { subscribeTransactions } from '@/lib/firestore';
import { formatCurrency, getCurrentMonthKey, formatMonth, parseMonthKey } from '@/lib/utils';
import { useCategories } from '@/lib/useCategories';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

// Colors for subcategories
const SUB_COLORS = {
  'Fijos': '#6366f1',
  'Hogar': '#f59e0b',
  'Comida': '#ef4444',
  'Transporte': '#3b82f6',
  'Salud': '#10b981',
  'Niños': '#8b5cf6',
  'Impuestos': '#64748b',
  'Seguros': '#f97316',
  'Campo': '#84cc16',
  'Pose': '#06b6d4',
};

const MACRO_COLORS = {
  'personal': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', color: '#3b82f6' },
  'refenur': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', color: '#8b5cf6' },
  'campo': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', color: '#22c55e' },
  'pose': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', color: '#06b6d4' },
};

export default function ControlPanel() {
  const { categories, getCategoryById, getCategoriesByType, getCategoriesByMacro, MACRO_CATEGORIES } = useCategories();
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonthKey());
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedMacro, setExpandedMacro] = useState(null);
  const [viewMode, setViewMode] = useState('gastos'); // 'gastos' | 'ingresos'

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeTransactions({ monthKey: currentMonth }, (data) => {
      setTransactions(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [currentMonth]);

  const handlePrevMonth = () => {
    const { year, month } = parseMonthKey(currentMonth);
    let m = month - 1, y = year;
    if (m < 1) { m = 12; y--; }
    setCurrentMonth(`${y}-${String(m).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const { year, month } = parseMonthKey(currentMonth);
    let m = month + 1, y = year;
    if (m > 12) { m = 1; y++; }
    setCurrentMonth(`${y}-${String(m).padStart(2, '0')}`);
  };

  // ── Calculations ───────────────────────────────────────────────────────
  const gastosTx = transactions.filter(t => t.type === 'gasto');
  const ingresosTx = transactions.filter(t => t.type === 'ingreso');

  const totalGastos = gastosTx.reduce((s, t) => s + t.amount, 0);
  const totalIngresos = ingresosTx.reduce((s, t) => s + t.amount, 0);
  const balance = totalIngresos - totalGastos;

  // Build category breakdown for expenses
  const allGastoCategories = categories.filter(c => c.type === 'gasto');
  const allIngresoCategories = categories.filter(c => c.type === 'ingreso');

  const buildCategoryData = (cats, txs) => {
    return cats.map(cat => {
      const catTxs = txs.filter(t => t.category === cat.id);
      const total = catTxs.reduce((s, t) => s + t.amount, 0);
      return { ...cat, total, txCount: catTxs.length, transactions: catTxs };
    });
  };

  const gastoData = buildCategoryData(allGastoCategories, gastosTx);
  const ingresoData = buildCategoryData(allIngresoCategories, ingresosTx);

  // Group by macro category
  const buildMacroData = (catData) => {
    const macros = {};
    catData.forEach(c => {
      const macroId = c.macro || 'personal';
      if (!macros[macroId]) macros[macroId] = { items: [], total: 0 };
      macros[macroId].items.push(c);
      macros[macroId].total += c.total;
    });
    return macros;
  };

  const gastosByMacro = buildMacroData(gastoData);
  const ingresosByMacro = buildMacroData(ingresoData);

  // Group by sub-category for the bar chart
  const buildSubData = (catData) => {
    const subs = {};
    catData.forEach(c => {
      const sub = c.sub || 'General';
      if (!subs[sub]) subs[sub] = 0;
      subs[sub] += c.total;
    });
    return Object.entries(subs)
      .map(([name, total]) => ({ name, total }))
      .filter(s => s.total > 0)
      .sort((a, b) => b.total - a.total);
  };

  const subChartData = buildSubData(gastoData);

  // Pie chart data for macros
  const macroPieData = MACRO_CATEGORIES
    .map(m => ({
      name: m.name,
      value: gastosByMacro[m.id]?.total || 0,
      color: MACRO_COLORS[m.id]?.color || '#94a3b8'
    }))
    .filter(d => d.value > 0);

  // Current data based on viewMode
  const currentData = viewMode === 'gastos' ? gastoData : ingresoData;
  const currentByMacro = viewMode === 'gastos' ? gastosByMacro : ingresosByMacro;
  const currentTotal = viewMode === 'gastos' ? totalGastos : totalIngresos;

  // Count of unpaid categories
  const unpaidCount = gastoData.filter(c => c.total === 0).length;
  const paidCount = gastoData.filter(c => c.total > 0).length;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <div>
          <h1 style={{ marginBottom: '4px' }}>Control de Gastos</h1>
          <p className="text-muted text-sm">Detalle completo por categoría</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white border border-gray-200 rounded-md px-3 py-1 shadow-sm text-sm">
            <button onClick={handlePrevMonth} className="px-2 text-gray-400 hover:text-black">←</button>
            <label className="font-medium mx-2 capitalize w-32 text-center text-gray-700 cursor-pointer relative">
              {formatMonth(new Date(parseMonthKey(currentMonth).year, parseMonthKey(currentMonth).month - 1))}
              <input 
                type="month" value={currentMonth}
                onChange={e => e.target.value && setCurrentMonth(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer"
                style={{ width: '100%', height: '100%' }}
              />
            </label>
            <button onClick={handleNextMonth} className="px-2 text-gray-400 hover:text-black">→</button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted">Cargando...</div>
      ) : (
        <>
          {/* Summary Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="card p-4">
              <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Ingresos</div>
              <div className="text-lg font-bold text-emerald-600">{formatCurrency(totalIngresos, 'UYU')}</div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Gastos</div>
              <div className="text-lg font-bold text-red-600">{formatCurrency(totalGastos, 'UYU')}</div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Balance</div>
              <div className={`text-lg font-bold ${balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {balance >= 0 ? '+' : ''}{formatCurrency(balance, 'UYU')}
              </div>
            </div>
            <div className="card p-4">
              <div className="text-xs text-gray-500 font-semibold uppercase mb-1">Sin Pagar</div>
              <div className="text-lg font-bold text-amber-600">{unpaidCount} <span className="text-xs font-normal text-gray-400">categorías</span></div>
            </div>
          </div>

          {/* Toggle */}
          <div className="flex gap-2 mb-5">
            <button 
              onClick={() => setViewMode('gastos')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${viewMode === 'gastos' ? 'bg-red-100 text-red-700 shadow-sm' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
              📤 Gastos ({paidCount}/{gastoData.length})
            </button>
            <button
              onClick={() => setViewMode('ingresos')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${viewMode === 'ingresos' ? 'bg-emerald-100 text-emerald-700 shadow-sm' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
              📥 Ingresos
            </button>
          </div>

          {/* Charts Row */}
          {viewMode === 'gastos' && (subChartData.length > 0 || macroPieData.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              {/* Bar Chart - by sub-category */}
              {subChartData.length > 0 && (
                <div className="card p-4">
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Gastos por Área</h3>
                  <ResponsiveContainer width="100%" height={Math.max(200, subChartData.length * 35)}>
                    <BarChart data={subChartData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                      <XAxis type="number" tickFormatter={v => `${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} width={100} />
                      <Tooltip 
                        formatter={(v) => [formatCurrency(v, 'UYU'), 'Total']} 
                        contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                      />
                      <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={20}>
                        {subChartData.map((entry, i) => (
                          <Cell key={i} fill={SUB_COLORS[entry.name] || '#94a3b8'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Pie Chart - by macro */}
              {macroPieData.length > 0 && (
                <div className="card p-4">
                  <h3 className="text-sm font-bold text-gray-700 mb-3">Distribución por Sector</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={macroPieData}
                        cx="50%" cy="50%"
                        innerRadius={55} outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={{ stroke: '#94a3b8', strokeWidth: 1 }}
                      >
                        {macroPieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => [formatCurrency(v, 'UYU'), 'Total']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* Detailed Category Breakdown by Macro */}
          {MACRO_CATEGORIES.map(macro => {
            const macroData = currentByMacro[macro.id];
            if (!macroData || macroData.items.length === 0) return null;
            
            const colors = MACRO_COLORS[macro.id] || MACRO_COLORS.personal;
            const isExpanded = expandedMacro === macro.id || expandedMacro === null;
            
            // Group items by sub-category
            const bySub = {};
            macroData.items.forEach(item => {
              const sub = item.sub || 'General';
              if (!bySub[sub]) bySub[sub] = [];
              bySub[sub].push(item);
            });
            
            return (
              <div key={macro.id} className={`card mb-4 border ${colors.border} overflow-hidden`}>
                {/* Macro Header */}
                <button
                  onClick={() => setExpandedMacro(expandedMacro === macro.id ? null : macro.id)}
                  className={`w-full flex items-center justify-between p-4 ${colors.bg} transition-colors hover:opacity-90`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{macro.icon}</span>
                    <div className="text-left">
                      <div className={`font-bold text-sm ${colors.text}`}>{macro.name}</div>
                      <div className="text-xs text-gray-500">
                        {macroData.items.filter(i => i.total > 0).length}/{macroData.items.length} categorías con movimiento
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-bold text-lg ${colors.text}`}>
                      {formatCurrency(macroData.total, 'UYU')}
                    </span>
                    <span className="text-gray-400 text-sm">{isExpanded ? '▲' : '▼'}</span>
                  </div>
                </button>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="divide-y divide-gray-100">
                    {Object.entries(bySub).map(([subName, items]) => (
                      <div key={subName}>
                        {Object.keys(bySub).length > 1 && (
                          <div className="px-4 pt-3 pb-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{subName}</span>
                          </div>
                        )}
                        {items.sort((a, b) => b.total - a.total).map(item => {
                          const pct = currentTotal > 0 ? ((item.total / currentTotal) * 100) : 0;
                          const hasData = item.total > 0;
                          return (
                            <div key={item.id} className={`flex items-center px-4 py-3 gap-3 transition-colors ${hasData ? 'hover:bg-gray-50' : 'opacity-50 bg-gray-50/50'}`}>
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${hasData ? 'bg-gray-100' : 'bg-gray-200/50'}`}>
                                {item.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className={`text-sm font-medium truncate ${hasData ? 'text-gray-800' : 'text-gray-400'}`}>
                                    {item.name}
                                  </span>
                                  <span className={`text-sm font-bold whitespace-nowrap ${hasData ? (viewMode === 'gastos' ? 'text-red-600' : 'text-emerald-600') : 'text-gray-300'}`}>
                                    {hasData ? formatCurrency(item.total, 'UYU') : '—'}
                                  </span>
                                </div>
                                {hasData && (
                                  <div className="flex items-center gap-2 mt-1">
                                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: colors.color }}
                                      />
                                    </div>
                                    <span className="text-[10px] text-gray-400 w-8 text-right">{pct.toFixed(1)}%</span>
                                  </div>
                                )}
                                {!hasData && (
                                  <div className="text-[10px] text-amber-500 font-medium mt-0.5">⏳ Sin registrar</div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Empty state */}
          {transactions.length === 0 && (
            <div className="card p-8 text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-gray-500 text-sm">No hay movimientos registrados para este mes.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
