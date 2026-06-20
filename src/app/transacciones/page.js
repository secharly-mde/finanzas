'use client';

import { useState, useEffect } from 'react';
import { subscribeTransactions, addTransaction, updateTransaction, deleteTransaction, addCategory } from '@/lib/firestore';
import { formatCurrency, formatDate, getLocalDateString, getCurrentMonthKey, parseMonthKey, formatMonth } from '@/lib/utils';
import { useCategories } from '@/lib/useCategories';

export default function Transacciones() {
  const { categories, getCategoryById, MACRO_CATEGORIES } = useCategories();
  const [currentMonth, setCurrentMonth] = useState(getCurrentMonthKey());
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('gasto'); 
  const [editId, setEditId] = useState(null);
  
  const [form, setForm] = useState({
    amount: '',
    currency: 'UYU',
    category: '',
    description: '',
    date: getLocalDateString(),
    member: 'Charly'
  });

  // Category Creation State
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: '',
    icon: '🏷️',
    macro: 'personal'
  });

  useEffect(() => {
    const unsubscribe = subscribeTransactions({ monthKey: currentMonth }, (data) => {
      setTransactions(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [currentMonth]);

  const openModal = (type) => {
    setEditId(null);
    setModalType(type);
    setForm({
      ...form,
      category: '',
      description: '',
      amount: '',
      currency: 'UYU',
      date: getLocalDateString()
    });
    setIsCreatingCategory(false);
    setIsModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditId(t.id);
    setModalType(t.type);
    
    // Convert Firestore Timestamp to local YYYY-MM-DD
    const dateObj = t.date; 
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    
    setForm({
      amount: t.amount.toString(),
      currency: t.currency,
      category: t.category,
      description: t.description || '',
      date: `${year}-${month}-${day}`,
      member: t.member || 'Charly'
    });
    setIsCreatingCategory(false);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!newCategory.name.trim()) return;
    
    try {
      const catData = {
        name: newCategory.name,
        icon: newCategory.icon,
        type: modalType,
        macro: modalType === 'gasto' ? newCategory.macro : 'personal', // Macros make more sense for expenses
        id: `custom_${Date.now()}` // generate simple unique ID
      };
      
      await addCategory(catData);
      
      // Select the new category
      setForm({...form, category: catData.id});
      setIsCreatingCategory(false);
      setNewCategory({ name: '', icon: '🏷️', macro: 'personal' });
    } catch (err) {
      alert('Error al crear categoría: ' + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.category) return;
    
    let desc = form.description;
    if (!desc) {
      const cat = getCategoryById(form.category);
      desc = cat ? cat.name : 'Transacción';
    }

    try {
      // Parse the date input safely using local timezone
      const [y, m, d] = form.date.split('-').map(Number);
      const parsedDate = new Date(y, m - 1, d, 12, 0, 0);

      const payload = {
        ...form,
        type: modalType,
        description: desc,
        amount: Number(form.amount),
        date: parsedDate,
      };

      if (editId) {
        await updateTransaction(editId, payload);
      } else {
        await addTransaction(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Error al guardar: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Seguro que querés eliminar este registro?')) {
      try {
        await deleteTransaction(id);
      } catch (err) {
        alert('Error al eliminar: ' + err.message);
      }
    }
  };

  const availableCategories = categories.filter(c => c.type === modalType);
  const groupedCategories = MACRO_CATEGORIES.map(macro => ({
    ...macro,
    items: availableCategories.filter(c => c.macro === macro.id)
  })).filter(group => group.items.length > 0);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <div>
          <h1 style={{ marginBottom: '4px' }}>Transacciones</h1>
          <p className="text-muted text-sm">Registro detallado de movimientos</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openModal('gasto')} className="btn btn-outline text-red-600 border-red-200 bg-red-50 hover:bg-red-100">
            - Gasto
          </button>
          <button onClick={() => openModal('ingreso')} className="btn btn-primary">
            + Ingreso
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center bg-white border border-gray-200 rounded-md px-3 py-1 shadow-sm text-sm">
          <button onClick={() => {
            const { year, month } = parseMonthKey(currentMonth);
            let m = month - 1, y = year;
            if (m < 1) { m = 12; y--; }
            setCurrentMonth(`${y}-${String(m).padStart(2, '0')}`);
          }} className="px-2 text-gray-400 hover:text-black">←</button>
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
          <button onClick={() => {
            const { year, month } = parseMonthKey(currentMonth);
            let m = month + 1, y = year;
            if (m > 12) { m = 1; y++; }
            setCurrentMonth(`${y}-${String(m).padStart(2, '0')}`);
          }} className="px-2 text-gray-400 hover:text-black">→</button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-muted">Cargando transacciones...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="hidden sm:table-cell pb-2 text-xs font-semibold text-gray-500 uppercase">Fecha</th>
                  <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">Detalle</th>
                  <th className="hidden md:table-cell pb-2 text-xs font-semibold text-gray-500 uppercase">Sector</th>
                  <th className="pb-2 text-xs font-semibold text-gray-500 uppercase text-right">Monto</th>
                  <th className="pb-2 text-xs font-semibold text-gray-500 uppercase text-center w-12 sm:w-16">Acción</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-muted text-sm">No hay transacciones registradas</td>
                  </tr>
                )}
                {transactions.map(t => {
                  const cat = getCategoryById(t.category);
                  const isGasto = t.type === 'gasto';
                  const initial = cat?.name ? cat.name.charAt(0).toUpperCase() : '?';
                  return (
                    <tr key={t.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="hidden sm:table-cell py-2 sm:py-3 text-sm text-gray-600">
                        {formatDate(t.date)}
                      </td>
                      <td className="py-2 sm:py-3 pr-2">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className={`w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-full flex items-center justify-center font-bold text-xs ${isGasto ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {cat?.icon || initial}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[13px] sm:text-sm text-gray-800 truncate leading-tight">{cat?.name}</div>
                            {t.description && t.description !== cat?.name && <div className="text-[11px] sm:text-xs text-muted truncate leading-tight">{t.description}</div>}
                            <div className="text-[10px] text-gray-400 sm:hidden mt-0.5 leading-tight">{formatDate(t.date)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell py-2 sm:py-3">
                        <span className="badge bg-gray-100 text-gray-600">{MACRO_CATEGORIES.find(m => m.id === cat?.macro)?.name || 'Otros'}</span>
                      </td>
                      <td className={`py-2 sm:py-3 text-[13px] sm:text-sm font-bold text-right ${isGasto ? 'text-red-600' : 'text-emerald-600'}`}>
                        {isGasto ? '-' : '+'}{formatCurrency(t.amount, t.currency)}
                      </td>
                      <td className="py-2 sm:py-3 text-center">
                        <div className="flex justify-center gap-1 sm:gap-2">
                          <button onClick={() => openEditModal(t)} className="text-gray-400 hover:text-blue-500 transition-colors p-1">
                            ✏️
                          </button>
                          <button onClick={() => handleDelete(t.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className={`p-4 border-b flex justify-between items-center ${modalType === 'gasto' ? 'bg-red-50' : 'bg-emerald-50'}`}>
              <h3 className={modalType === 'gasto' ? 'text-red-700' : 'text-emerald-700'}>
                {editId ? 'Editar' : 'Nuevo'} {modalType === 'gasto' ? 'Gasto' : 'Ingreso'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-black">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Monto</label>
                  <input 
                    type="number" step="0.01" required
                    className="input text-lg font-bold"
                    value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Moneda</label>
                  <select 
                    className="input text-lg"
                    value={form.currency} onChange={e => setForm({...form, currency: e.target.value})}
                  >
                    <option value="UYU">UYU</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="text-xs font-semibold text-gray-500 mb-2 block">Categoría</label>
                
                {isCreatingCategory ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="flex gap-2 mb-3">
                      <div className="w-16">
                        <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Ícono</label>
                        <input 
                          type="text" className="input text-center text-lg p-2" maxLength="2" 
                          value={newCategory.icon} onChange={e => setNewCategory({...newCategory, icon: e.target.value})}
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Nombre de categoría</label>
                        <input 
                          type="text" className="input p-2" placeholder="Ej. Gimnasio"
                          value={newCategory.name} onChange={e => setNewCategory({...newCategory, name: e.target.value})}
                        />
                      </div>
                    </div>
                    {modalType === 'gasto' && (
                      <div className="mb-3">
                        <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Sector (Macro)</label>
                        <select className="input p-2" value={newCategory.macro} onChange={e => setNewCategory({...newCategory, macro: e.target.value})}>
                          {MACRO_CATEGORIES.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="flex justify-end gap-2 mt-2">
                      <button type="button" onClick={() => setIsCreatingCategory(false)} className="btn btn-outline py-1 px-3 text-xs">Cancelar</button>
                      <button type="button" onClick={handleSaveCategory} className="btn btn-primary py-1 px-3 text-xs">Guardar y Seleccionar</button>
                    </div>
                  </div>
                ) : (
                  <div className="max-h-60 overflow-y-auto pr-2 flex flex-col gap-4">
                    {groupedCategories.map(group => (
                      <div key={group.id}>
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">{group.name}</div>
                        <div className="grid grid-cols-2 gap-2">
                          {group.items.map(cat => (
                            <button
                              key={cat.id} type="button"
                              onClick={() => setForm({...form, category: cat.id})}
                              className={`p-2 text-xs border rounded-md text-left flex items-center gap-2 transition-all ${
                                form.category === cat.id 
                                  ? modalType === 'gasto'
                                    ? 'border-red-500 bg-red-50 font-semibold'
                                    : 'border-emerald-500 bg-emerald-50 font-semibold'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <span>{cat.icon}</span> <span className="truncate">{cat.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button 
                      type="button" 
                      onClick={() => setIsCreatingCategory(true)}
                      className="p-2 text-xs border border-dashed border-gray-300 rounded-md text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-all text-center w-full mt-2"
                    >
                      ➕ Crear Nueva Categoría
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Fecha</label>
                  <input 
                    type="date" required className="input"
                    value={form.date} onChange={e => setForm({...form, date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Nota (Opcional)</label>
                  <input 
                    type="text" className="input" placeholder="Ej. Mes enero"
                    value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={!form.amount || !form.category || isCreatingCategory}>
                  {editId ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
