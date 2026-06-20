// lib/categories.js

export const MACRO_CATEGORIES = [
  { id: 'personal', name: 'PERSONAL', icon: '👤' },
  { id: 'refenur', name: 'REFENUR', icon: '🏢' },
  { id: 'campo', name: 'CAMPO', icon: '🌾' },
  { id: 'pose', name: 'POSE', icon: '🏗️' }
];

export const DEFAULT_CATEGORIES = [
  // --- INGRESOS ---
  { id: 'ing_refenur_1826', name: 'Ingreso Pd. 1826', icon: '🏢', type: 'ingreso', macro: 'refenur' },
  { id: 'ing_refenur_704', name: 'Ingreso Pd. 704', icon: '🏢', type: 'ingreso', macro: 'refenur' },
  { id: 'ing_refenur_514', name: 'Ingreso Pd. 514', icon: '🏢', type: 'ingreso', macro: 'refenur' },
  { id: 'ing_brode', name: 'Ingreso BRODE', icon: '💻', type: 'ingreso', macro: 'personal' },
  { id: 'ing_pose', name: 'Ingreso POSE', icon: '🏗️', type: 'ingreso', macro: 'pose' },
  { id: 'ing_campo_renta', name: 'Renta USD', icon: '🌾', type: 'ingreso', macro: 'campo' },
  { id: 'ing_campo_venta', name: 'Venta USD', icon: '🚜', type: 'ingreso', macro: 'campo' },
  
  // --- GASTOS ---
  
  // MACRO: PERSONAL
  // Fijos & Obligaciones
  { id: 'g_ancel_chacho', name: 'Celular Carlos', icon: '📱', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_ancel_marucha', name: 'Celular Marucha', icon: '📱', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_alquiler_marle', name: 'Alquiler Marle', icon: '🏠', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_contadora', name: 'Honorarios Contadora', icon: '📋', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_fondo_sol', name: 'Fondo de Solidaridad', icon: '🎓', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_visa', name: 'Tarjeta VISA', icon: '💳', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_club_nana', name: 'Club de Nana', icon: '👵', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_oblig_otros', name: 'Otras Obligaciones', icon: '📝', type: 'gasto', macro: 'personal', sub: 'Fijos' },
  { id: 'g_ahorro', name: 'Ahorro', icon: '💰', type: 'gasto', macro: 'personal', sub: 'Fijos' },

  // Hogar
  { id: 'g_ute_almiron', name: 'UTE Almirón', icon: '⚡', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_ute_pta_colo', name: 'UTE Pta. Colorada', icon: '⚡', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_ose_almiron', name: 'OSE Almirón', icon: '💧', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_ose_pta_colo', name: 'OSE Pta. Colorada', icon: '💧', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_antel_almiron', name: 'ANTEL Almirón', icon: '📞', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_antel_pta_colo', name: 'ANTEL Pta. Colorada', icon: '📞', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_gc_gazzano', name: 'Gastos Comunes Gazzano', icon: '🏢', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_marta', name: 'Limpieza Marta', icon: '🧹', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_saneamiento', name: 'Saneamiento Almirón', icon: '🚽', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_imp_hogar_almiron', name: 'Impuestos Almirón', icon: '📄', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_primaria_almiron', name: 'Imp. Primaria Almirón', icon: '🏫', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_contrib_almiron', name: 'Contribución Almirón', icon: '🏛', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_contrib_pta_colo', name: 'Contribución Pta. Colo.', icon: '🏛', type: 'gasto', macro: 'personal', sub: 'Hogar' },
  { id: 'g_seguro_pta_colo', name: 'Seg. Incendio Pta. Colo.', icon: '🔥', type: 'gasto', macro: 'personal', sub: 'Hogar' },

  // Comida
  { id: 'g_supermercado', name: 'Supermercado', icon: '🛒', type: 'gasto', macro: 'personal', sub: 'Comida' },
  { id: 'g_verduleria', name: 'Verdulería', icon: '🍎', type: 'gasto', macro: 'personal', sub: 'Comida' },
  { id: 'g_carniceria', name: 'Carnicería', icon: '🥩', type: 'gasto', macro: 'personal', sub: 'Comida' },
  { id: 'g_delivery', name: 'Delivery', icon: '🛵', type: 'gasto', macro: 'personal', sub: 'Comida' },
  { id: 'g_comida_otros', name: 'Comida Otros', icon: '🍽', type: 'gasto', macro: 'personal', sub: 'Comida' },

  // Transporte
  { id: 'g_patente', name: 'Patente Auto', icon: '🚗', type: 'gasto', macro: 'personal', sub: 'Transporte' },
  { id: 'g_seguro_auto', name: 'Seguro Auto', icon: '🛡', type: 'gasto', macro: 'personal', sub: 'Transporte' },
  { id: 'g_combustible', name: 'Combustible', icon: '⛽', type: 'gasto', macro: 'personal', sub: 'Transporte' },
  { id: 'g_multa', name: 'Multa', icon: '🛑', type: 'gasto', macro: 'personal', sub: 'Transporte' },
  { id: 'g_rep_vehiculo', name: 'Reparación Vehículo', icon: '🔧', type: 'gasto', macro: 'personal', sub: 'Transporte' },

  // Salud & Niños
  { id: 'g_entrenamiento', name: 'Entrenamiento', icon: '🏋️', type: 'gasto', macro: 'personal', sub: 'Salud' },
  { id: 'g_com_fomento', name: 'Comisión Fomento', icon: '🎒', type: 'gasto', macro: 'personal', sub: 'Niños' },
  { id: 'g_ingles', name: 'Inglés', icon: '🇬🇧', type: 'gasto', macro: 'personal', sub: 'Niños' },


  // MACRO: REFENUR
  { id: 'g_ref_irae', name: 'Anticipos IRAE - PAT.', icon: '💼', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_accidente', name: 'Seguro Accidente', icon: '🤕', type: 'gasto', macro: 'refenur', sub: 'Seguros' },
  { id: 'g_ref_incendio', name: 'Seguro Incendio', icon: '🔥', type: 'gasto', macro: 'refenur', sub: 'Seguros' },
  { id: 'g_ref_bps_tias', name: 'BPS Reintegro Tías', icon: '👵', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  // Contribuciones exactas por Padrón (Mantenidas como pidió el usuario)
  { id: 'g_ref_cont_1826', name: 'Contribución Pd. 1826', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_cont_514', name: 'Contribución Pd. 514', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_cont_704', name: 'Contribución Pd. 704', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_cont_807', name: 'Contribución Pd. 807', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_cont_4190', name: 'Contribución Pd. 4190', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_cont_5416', name: 'Contribución Pd. 5416', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_cont_6304', name: 'Contribución Pd. 6304', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_cont_7677', name: 'Contribución Pd. 7677', icon: '🏛', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  // Primaria por Padrón
  { id: 'g_ref_pri_1826', name: 'Imp. Primaria Pd. 1826', icon: '🏫', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_pri_514', name: 'Imp. Primaria Pd. 514', icon: '🏫', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_pri_704', name: 'Imp. Primaria Pd. 704', icon: '🏫', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_pri_807', name: 'Imp. Primaria Pd. 807', icon: '🏫', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },
  { id: 'g_ref_pri_4190', name: 'Imp. Primaria Pd. 4190', icon: '🏫', type: 'gasto', macro: 'refenur', sub: 'Impuestos' },

  // MACRO: CAMPO
  { id: 'g_campo_semestre', name: 'Pago Semestre', icon: '🗓', type: 'gasto', macro: 'campo', sub: 'Campo' },
  { id: 'g_campo_cont_13122', name: 'Contribución Pd. 13122', icon: '🏛', type: 'gasto', macro: 'campo', sub: 'Campo' },
  { id: 'g_campo_imp_rural', name: 'Impuesto Rural', icon: '🌾', type: 'gasto', macro: 'campo', sub: 'Campo' },
  { id: 'g_campo_bps', name: 'Pago BPS Rural', icon: '🚜', type: 'gasto', macro: 'campo', sub: 'Campo' },
  
  // MACRO: POSE 
  { id: 'g_pose_gastos', name: 'POSE Gastos Generales', icon: '🏗️', type: 'gasto', macro: 'pose', sub: 'Pose' }
];

export const getCategoryById = (id) => {
  return DEFAULT_CATEGORIES.find(c => c.id === id);
};

export const getCategoriesByType = (type) => {
  return DEFAULT_CATEGORIES.filter(c => c.type === type);
};

export const getCategoriesByMacro = (macroId) => {
  return DEFAULT_CATEGORIES.filter(c => c.macro === macroId);
};

export const getCategoryIcon = (id) => {
  const cat = getCategoryById(id);
  return cat ? cat.icon : '❓';
};
