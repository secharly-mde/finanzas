'use client';

import { useState, useEffect } from 'react';
import { subscribeRecurring, addRecurring, updateRecurring, deleteRecurring, addCategory } from '@/lib/firestore';
import { formatCurrency } from '@/lib/utils';
import { useCategories } from '@/lib/useCategories';

export default function Recurrentes() {
  const { categories, getCategoryById, MACRO_CATEGORIES } = useCategories();
  const [recurring, setRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('gasto');
  const [editId, setEditId] = useState(null);
  
  const [form, setForm] = useState({
    category: '',
    amount: '',
    currency: 'UYU',
    description: '',
    dayOfMonth: 1,
    endDate: ''
  });

  // Category Creation State
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: '',
    icon: '🏷️',
    macro: 'personal'
  });

  useEffect(() => {
    try {
      const unsubscribe = subscribeRecurring((data) => {
        setRecurring(data);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }, []);

  const openModal = (type) => {
    setEditId(null);
    setModalType(type);
    setForm({
      category: '',
      description: '',
      amount: '',
      currency: 'UYU',
      dayOfMonth: 1,
      endDate: ''
    });
    setIsCreatingCategory(false);
    setIsModalOpen(true);
  };

  const openEditModal = (r) => {
    setEditId(r.id);
    setModalType(r.type);
    setForm({
      category: r.category,
      amount: r.amount.toString(),
      currency: r.currency,
      description: r.description || '',
      dayOfMonth: r.dayOfMonth,
      endDate: r.endDate || ''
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
        macro: modalType === 'gasto' ? newCategory.macro : 'personal',
        id: `custom_${Date.now()}`
      };
      await addCategory(catData);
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
      desc = cat ? cat.name : 'Recurrente';
    }

    try {
      const payload = {
        ...form,
        type: modalType,
        description: desc,
        amount: Number(form.amount),
        dayOfMonth: Number(form.dayOfMonth),
        endDate: form.endDate || null
      };

      if (editId) {
        await updateRecurring(editId, payload);
      } else {
        await addRecurring(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Error al guardar recurrente: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar este registro recurrente?')) {
      await deleteRecurring(id);
    }
  };

  const availableCategories = categories.filter(c => c.type === modalType);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <div>
          <h1 style={{ marginBottom: '4px' }}>Movimientos Recurrentes</h1>
          <p className="text-muted text-sm">Gastos o ingresos fijos de cada mes</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openModal('gasto')} className="btn btn-outline text-red-600 border-red-200 hover:bg-red-50">
            + Gasto Fijo
          </button>
          <button onClick={() => openModal('ingreso')} className="btn btn-primary">
            + Ingreso Fijo
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-muted">Cargando...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="hidden sm:table-cell pb-2 text-xs font-semibold text-gray-500 uppercase">Día del Mes</th>
                  <th className="pb-2 text-xs font-semibold text-gray-500 uppercase">Detalle</th>
                  <th className="hidden md:table-cell pb-2 text-xs font-semibold text-gray-500 uppercase text-center">Vigencia</th>
                  <th className="pb-2 text-xs font-semibold text-gray-500 uppercase text-right">Monto</th>
                  <th className="pb-2 text-xs font-semibold text-gray-500 uppercase text-center w-12 sm:w-16">Acción</th>
                </tr>
              </thead>
              <tbody>
                {recurring.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-muted text-sm">No hay movimientos recurrentes configurados</td>
                  </tr>
                )}
                {recurring.sort((a,b) => a.dayOfMonth - b.dayOfMonth).map(r => {
                  const cat = getCategoryById(r.category);
                  const isGasto = r.type === 'gasto';
                  const initial = cat?.name ? cat.name.charAt(0).toUpperCase() : '?';
                  // Check if endDate has passed
                  const MONTH_LABELS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
                  let endLabel = null;
                  let isExpired = false;
                  if (r.endDate) {
                    const [ey, em] = r.endDate.split('-').map(Number);
                    endLabel = `${MONTH_LABELS[em - 1]} ${ey}`;
                    const now = new Date();
                    if (ey < now.getFullYear() || (ey === now.getFullYear() && em < now.getMonth() + 1)) {
                      isExpired = true;
                    }
                  }
                  return (
                     <tr key={r.id} className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${isExpired ? 'opacity-50' : ''}`}>
                      <td className="hidden sm:table-cell py-2 sm:py-3 text-sm font-semibold text-gray-700">
                        Día {r.dayOfMonth}
                      </td>
                      <td className="py-2 sm:py-3 pr-2">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${isGasto ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {cat?.icon || initial}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[13px] sm:text-sm text-gray-800 truncate leading-tight">{cat?.name}</div>
                            {r.description && r.description !== cat?.name && <div className="text-[11px] sm:text-xs text-muted truncate leading-tight">{r.description}</div>}
                            <div className="text-[10px] text-gray-400 sm:hidden mt-0.5 leading-tight">Día {r.dayOfMonth} {endLabel ? `(Hasta ${endLabel})` : ''}</div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell py-2 sm:py-3 text-center">
                        {endLabel ? (
                          <span className={`inline-block text-[11px] sm:text-xs font-medium px-2 py-0.5 sm:py-1 rounded-full ${isExpired ? 'bg-gray-200 text-gray-500 line-through' : 'bg-amber-100 text-amber-700'}`}>
                            Hasta {endLabel}
                          </span>
                        ) : (
                          <span className="inline-block text-[11px] sm:text-xs font-medium px-2 py-0.5 sm:py-1 rounded-full bg-emerald-100 text-emerald-700">
                            Siempre
                          </span>
                        )}
                      </td>
                      <td className={`py-2 sm:py-3 text-[13px] sm:text-sm font-bold text-right ${isGasto ? 'text-red-600' : 'text-emerald-600'}`}>
                        {isGasto ? '-' : '+'}{formatCurrency(r.amount, r.currency)}
                      </td>
                      <td className="py-2 sm:py-3 text-center">
                        <div className="flex justify-center gap-1 sm:gap-2">
                          <button onClick={() => openEditModal(r)} className="text-gray-400 hover:text-blue-500 transition-colors p-1">
                            ✏️
                          </button>
                          <button onClick={() => handleDelete(r.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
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
                {editId ? 'Editar' : 'Nuevo'} Fijo ({modalType === 'gasto' ? 'Gasto' : 'Ingreso'})
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-black">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 sm:p-6">
              
              <div className="mb-4">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Categoría</label>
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
                        <label className="text-[10px] uppercase text-gray-500 font-bold block mb-1">Nombre</label>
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
                  <>
                    <select 
                      className="input" required
                      value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                    >
                      <option value="">Selecciona...</option>
                      {availableCategories.map(c => (
                        <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                      ))}
                    </select>
                    <button 
                      type="button" 
                      onClick={() => setIsCreatingCategory(true)}
                      className="p-2 text-xs border border-dashed border-gray-300 rounded-md text-gray-500 hover:bg-gray-50 hover:text-gray-800 transition-all text-center w-full mt-2"
                    >
                      ➕ Crear Nueva Categoría
                    </button>
                  </>
                )}
              </div>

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Día del mes (1-31)</label>
                  <input 
                    type="number" min="1" max="31" required className="input"
                    value={form.dayOfMonth} onChange={e => setForm({...form, dayOfMonth: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1 block">Nota (Opcional)</label>
                  <input 
                    type="text" className="input" placeholder="Ej. Pago alquiler"
                    value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="text-xs font-semibold text-gray-500 mb-1 block">Fin de recurrencia (opcional)</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="month" className="input flex-1"
                    value={form.endDate}
                    onChange={e => setForm({...form, endDate: e.target.value})}
                    placeholder="Sin fecha de fin"
                  />
                  {form.endDate && (
                    <button 
                      type="button" 
                      onClick={() => setForm({...form, endDate: ''})}
                      className="text-xs text-red-500 hover:text-red-700 font-semibold whitespace-nowrap"
                    >
                      ✕ Quitar
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 mt-1">
                  {form.endDate 
                    ? `Este movimiento dejará de aparecer después de ${form.endDate.split('-').reverse().join('/')}.`
                    : 'Dejalo vacío si el gasto es permanente (sin fin).'
                  }
                </p>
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
