// scripts/import-data.mjs
// Bulk import historical financial data (Enero–Abril 2025) into Firestore.
// Run with: node scripts/import-data.mjs

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

// ─── Firebase Config (hardcoded from .env.local) ─────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyB0fH72SpqzftLX_cNJYZAldTE33cbIeVI",
  authDomain: "finanzas-aguaenmarte.firebaseapp.com",
  projectId: "finanzas-aguaenmarte",
  storageBucket: "finanzas-aguaenmarte.firebasestorage.app",
  messagingSenderId: "746455149915",
  appId: "1:746455149915:web:683146462c63e07aaafe7e",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ─── Helper ──────────────────────────────────────────────────────────────────
function parseAmount(str) {
  if (!str || str.trim() === '' || str.trim() === '$') return null;
  // Remove "$ ", dots (thousands sep), and replace comma with dot for decimal
  const cleaned = str.replace('$', '').replace(/\./g, '').replace(',', '.').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

// Creates a date on the 15th of the given month (mid-month for historical data)
function makeDate(year, month) {
  return new Date(year, month - 1, 15, 12, 0, 0);
}

// ─── Data Definition ─────────────────────────────────────────────────────────
// Each entry: [categoryId, description, type, [enero, febrero, marzo, abril]]
// Amounts as strings exactly as provided by the user

const YEAR = 2025;

const data = [
  // ═══ INGRESOS ═══
  ['ing_refenur_1826', 'REFENUR 1826', 'ingreso', ['$ 192.413,00', '$ 192.413,00', '$ 199.070,00', '$ 199.070,00']],
  ['ing_refenur_704', 'REFENUR 704', 'ingreso', ['$ 53.850,00', '$ 56.050,00', '$ 56.050,00', '$ 56.050,00']],
  ['ing_refenur_514', 'REFENUR 514', 'ingreso', ['$ 69.810,00', '$ 69.810,00', '$ 69.810,00', '$ 69.810,00']],
  ['ing_pose', 'POSE', 'ingreso', ['$ 13.000,00', '$ 13.000,00', '$ 13.000,00', '$ 13.000,00']],

  // ═══ GASTOS FIJOS ═══
  ['g_ancel_chacho', 'ANCEL CHACHO', 'gasto', ['$ 681,00', '$ 712,00', '$ 0,00', '$ 1.200,00']],
  ['g_ancel_marucha', 'ANCEL MARUCHA', 'gasto', ['$ 681,00', '$ 681,00', '$ 0,00', '$ 1.200,00']],
  ['g_alquiler_marle', 'Alquiler Marle', 'gasto', ['$ 31.095,00', '$ 31.095,00', '$ 31.095,00', '$ 31.095,00']],
  ['g_contadora', 'Contadora Banizzi', 'gasto', ['$ 6.000,00', '$ 6.000,00', '$ 6.000,00', '$ 6.000,00']],

  // ═══ HOGAR ═══
  ['g_ute_almiron', 'UTE Almirón', 'gasto', ['$ 1.541,00', '$ 3.133,00', '$ 3.082,00', '$ 2.970,00']],
  ['g_ute_pta_colo', 'UTE Pta. Colorada', 'gasto', ['$ 7.967,00', '$ 4.717,00', '$ 4.734,00', '$ 3.450,00']],
  ['g_ose_almiron', 'OSE Almirón', 'gasto', ['$ 595,00', '$ 705,00', '$ 844,00', null]],
  ['g_ose_pta_colo', 'OSE Pta. Colorada', 'gasto', ['$ 1.918,00', '$ 873,00', '$ 990,00', null]],
  ['g_antel_almiron', 'ANTEL Almirón', 'gasto', ['$ 0,00', '$ 3.300,00', '$ 1.635,00', '$ 1.705,00']],
  ['g_antel_pta_colo', 'ANTEL Pta. Colorada', 'gasto', ['$ 1.782,00', '$ 1.787,00', '$ 1.796,00', '$ 1.710,00']],
  ['g_gc_gazzano', 'Gastos comunes Gazzano', 'gasto', ['$ 4.340,00', '$ 4.340,00', '$ 4.860,00', '$ 4.860,00']],
  ['g_marta', 'Marta', 'gasto', ['$ 1.200,00', '$ 1.200,00', '$ 1.200,00', '$ 1.200,00']],
  ['g_saneamiento', 'Saneamiento Almirón', 'gasto', [null, null, null, '$ 3.095,00']],

  // ═══ COMIDA ═══
  ['g_supermercado', 'Supermercado', 'gasto', ['$ 35.000,00', '$ 35.000,00', '$ 30.000,00', '$ 35.000,00']],
  ['g_verduleria', 'Verdulería / Feria', 'gasto', ['$ 6.000,00', '$ 6.000,00', '$ 5.000,00', '$ 6.500,00']],

  // ═══ TRANSPORTE ═══
  ['g_patente', 'Patente Auto', 'gasto', [null, null, '$ 6.700,00', '$ 6.700,00']],
  ['g_seguro_auto', 'Seguro Auto', 'gasto', ['$ 5.700,00', '$ 5.700,00', '$ 6.700,00', '$ 6.700,00']],
  ['g_combustible', 'Combustible', 'gasto', ['$ 12.000,00', '$ 12.000,00', '$ 12.000,00', '$ 12.000,00']],

  // ═══ SALUD / NIÑOS ═══
  ['g_entrenamiento', 'Entrenamiento', 'gasto', [null, null, '$ 3.000,00', '$ 3.000,00']],
  ['g_com_fomento', 'Comisión Fomento', 'gasto', [null, null, '$ 3.000,00', '$ 3.000,00']],
  ['g_ingles', 'Inglés', 'gasto', [null, null, '$ 8.030,00', '$ 6.300,00']],

  // ═══ OBLIGACIONES ═══
  ['g_visa', 'Tarjeta de Crédito VISA', 'gasto', ['$ 80.000,00', '$ 80.000,00', '$ 60.000,00', '$ 60.000,00']],

  // ═══ CAMPO ═══
  ['g_campo_cont_13122', 'Contribución Rural PD. 13122', 'gasto', [null, null, '$ 12.808,00', '$ 13.450,00']],
  ['g_campo_bps', 'PAGO BPS RURAL', 'gasto', ['$ 22.420,00', null, null, null]],
];

// ─── Import Logic ────────────────────────────────────────────────────────────
const MONTHS = [1, 2, 3, 4]; // Enero=1, Febrero=2, Marzo=3, Abril=4
const MONTH_NAMES = ['Enero', 'Febrero', 'Marzo', 'Abril'];

async function importAll() {
  let totalAdded = 0;
  let totalSkipped = 0;

  for (const [categoryId, description, type, amounts] of data) {
    for (let i = 0; i < 4; i++) {
      const raw = amounts[i];
      const amount = parseAmount(raw);

      if (amount === null || amount === 0) {
        totalSkipped++;
        continue;
      }

      const date = makeDate(YEAR, MONTHS[i]);
      const monthKey = `${YEAR}-${String(MONTHS[i]).padStart(2, '0')}`;

      const txDoc = {
        type,
        category: categoryId,
        description,
        amount,
        currency: 'UYU',
        date: Timestamp.fromDate(date),
        monthKey,
        member: '',
        createdAt: Timestamp.now(),
        source: 'bulk-import',
      };

      try {
        const docRef = await addDoc(collection(db, 'transactions'), txDoc);
        totalAdded++;
        console.log(`✅ [${MONTH_NAMES[i]}] ${description}: $${amount.toLocaleString('es-UY')} → ${docRef.id}`);
      } catch (err) {
        console.error(`❌ [${MONTH_NAMES[i]}] ${description}: ERROR`, err.message);
      }
    }
  }

  console.log(`\n══════════════════════════════════════`);
  console.log(`✅ Total agregados: ${totalAdded}`);
  console.log(`⏭️  Total saltados (sin monto): ${totalSkipped}`);
  console.log(`══════════════════════════════════════\n`);

  // Force exit since Firebase keeps the connection open
  process.exit(0);
}

console.log('🚀 Importando datos históricos (Enero–Abril 2025) a Firestore...\n');
importAll().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
