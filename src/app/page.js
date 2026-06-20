'use client';

import { useState, useEffect } from 'react';
import { subscribeTransactions } from '@/lib/firestore';
import { formatCurrency, formatDate, getCurrentMonthKey, formatMonth, parseMonthKey } from '@/lib/utils';
import { useCategories } from '@/lib/useCategories';
import Link from 'next/link';

export default function Dashboard() {
  const { getCategoryById, MACRO_CATEGORIES } = useCategories();
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonthKey());
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const unsubscribe = subscribeTransactions({ monthKey: currentMonth }, (data) => {
        setTransactions(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }, [currentMonth]);

  // Calculations
  const ingresos = transactions.filter(t => t.type === 'ingreso').reduce((sum, t) => sum + t.amount, 0);
  const gastos = transactions.filter(t => t.type === 'gasto').reduce((sum, t) => sum + t.amount, 0);
  const gananciaNeta = ingresos - gastos;

  // Categories Calculation
  const gastosPorCategoria = transactions.filter(t => t.type === 'gasto').reduce((acc, t) => {
    const cat = getCategoryById(t.category);
    const macroId = cat ? cat.macro : 'personal';
    acc[macroId] = (acc[macroId] || 0) + t.amount;
    return acc;
  }, {});

  const maxCategoryAmount = Math.max(...Object.values(gastosPorCategoria), 1); // Avoid division by zero

  const handlePrevMonth = () => {
    const { year, month } = parseMonthKey(currentMonth);
    let newMonth = month - 1;
    let newYear = year;
    if (newMonth < 1) { newMonth = 12; newYear--; }
    setCurrentMonth(`${newYear}-${String(newMonth).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const { year, month } = parseMonthKey(currentMonth);
    let newMonth = month + 1;
    let newYear = year;
    if (newMonth > 12) { newMonth = 1; newYear++; }
    setCurrentMonth(`${newYear}-${String(newMonth).padStart(2, '0')}`);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
        <div>
          <h1 style={{ marginBottom: '4px' }}>Dashboard</h1>
          <p className="text-muted text-sm">Resumen Financiero - {formatMonth(new Date(parseMonthKey(currentMonth).year, parseMonthKey(currentMonth).month - 1))}</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Link href="/transacciones" className="btn btn-primary text-sm shadow-sm">
            + Nuevo Movimiento
          </Link>
          <div className="flex items-center bg-white border border-gray-200 rounded-md px-3 py-1 shadow-sm text-sm">
            <button onClick={handlePrevMonth} className="px-2 text-gray-400 hover:text-black">←</button>
            <label className="font-medium mx-2 capitalize w-32 text-center text-gray-700 cursor-pointer relative">
              {formatMonth(new Date(parseMonthKey(currentMonth).year, parseMonthKey(currentMonth).month - 1))}
              <input 
                type="month" 
                value={currentMonth}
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
          {/* Summary Cards — responsive grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="card flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-semibold text-gray-600">Ingresos</span>
                <span className="text-xl">💰</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{formatCurrency(ingresos, 'UYU')}</div>
                <div className="text-xs text-muted mt-1">{transactions.filter(t => t.type === 'ingreso').length} registros</div>
              </div>
            </div>

            <div className="card flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-semibold text-gray-600">Gastos</span>
                <span className="text-xl">📉</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{formatCurrency(gastos, 'UYU')}</div>
                <div className="text-xs text-muted mt-1">{transactions.filter(t => t.type === 'gasto').length} registros</div>
              </div>
            </div>

            <div className="card flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-semibold text-gray-600">Ganancia Neta</span>
                <span className="text-xl text-green-500">✅</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{formatCurrency(gananciaNeta, 'UYU')}</div>
                <div className="text-xs text-green-600 font-semibold mt-1">Margen {ingresos > 0 ? Math.round((gananciaNeta / ingresos) * 100) : 0}%</div>
              </div>
            </div>

            <div className="card flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-semibold text-gray-600">Sectores Activos</span>
                <span className="text-xl">📊</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{Object.keys(gastosPorCategoria).length}</div>
                <div className="text-xs text-amber-600 font-semibold mt-1">Sectores con gastos</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Últimos Movimientos */}
            <div className="card lg:col-span-2">
              <div className="card-header">
                <h3 className="mb-0 text-gray-800">Últimos Movimientos</h3>
                <Link href="/transacciones" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">Ver todos →</Link>
              </div>

              <div className="flex flex-col gap-2">
                {transactions.length === 0 ? (
                  <div className="text-center py-8 text-muted text-sm">No hay registros este mes</div>
                ) : (
                  transactions.slice(0, 6).map(t => {
                    const isGasto = t.type === 'gasto';
                    const cat = getCategoryById(t.category);
                    const macro = MACRO_CATEGORIES.find(m => m.id === cat?.macro);
                    const initial = cat?.name ? cat.name.charAt(0).toUpperCase() : '?';
                    const colorCircle = isGasto ? '#fee2e2' : '#d1fae5';
                    const colorText = isGasto ? '#dc2626' : '#059669';

                    return (
                      <div key={t.id} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
                        <div className="flex items-center gap-3 min-w-0">
                          <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                            style={{ backgroundColor: colorCircle, color: colorText }}
                          >
                            {initial}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-gray-800 truncate">{cat?.name} {t.description && t.description !== cat?.name ? `- ${t.description}` : ''}</div>
                            <div className="text-xs text-muted">{macro?.name} • {t.currency} • {formatDate(t.date)}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                          <div className="font-bold text-sm text-gray-900">{formatCurrency(t.amount, t.currency)}</div>
                          <div className={`badge mt-1 ${isGasto ? 'badge-danger' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>
                            {isGasto ? 'Pagado' : 'Ingresado'}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Gastos por Categoría */}
            <div className="card lg:col-span-1">
              <div className="card-header">
                <div>
                  <h3 className="mb-0 text-gray-800">Gastos por Categoría</h3>
                  <div className="text-xs text-muted mt-1">Total: {formatCurrency(gastos, 'UYU')}</div>
                </div>
              </div>

              <div className="flex flex-col gap-5 mt-4">
                {Object.keys(gastosPorCategoria).length === 0 ? (
                  <div className="text-center py-4 text-muted text-sm">Sin datos</div>
                ) : (
                  Object.entries(gastosPorCategoria)
                    .sort((a, b) => b[1] - a[1])
                    .map(([macroId, amount]) => {
                      const macro = MACRO_CATEGORIES.find(m => m.id === macroId);
                      const percentage = (amount / maxCategoryAmount) * 100;
                      return (
                        <div key={macroId}>
                          <div className="flex justify-between items-center text-xs font-semibold mb-1">
                            <span className="text-gray-700 flex items-center gap-1">
                              {macro?.icon} {macro?.name}
                            </span>
                            <span className="text-gray-900">{formatCurrency(amount, 'UYU')}</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div 
                              className="bg-emerald-500 h-1.5 rounded-full" 
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                  })
                )}
              </div>
            </div>

          </div>
        </>
      )}
    </div>
  );
}
