// scripts/import-irae.mjs
// Adds the missing Anticipos IRAE (42.178) to the 4 months imported earlier.
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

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

// Data shifted +1 month earlier: Feb, Mar, Apr, May of 2026
const MONTHS = [2, 3, 4, 5]; 
const YEAR = 2026;

async function importIrae() {
  let totalAdded = 0;
  const amount = 42178;

  for (let i = 0; i < 4; i++) {
    const month = MONTHS[i];
    // Create date on the 15th of the month
    const date = new Date(YEAR, month - 1, 15, 12, 0, 0);
    const monthKey = `${YEAR}-${String(month).padStart(2, '0')}`;

    const txDoc = {
      type: 'gasto',
      category: 'g_ref_irae',
      description: 'Anticipos IRAE - PAT.',
      amount: amount,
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
      console.log(`✅ [${monthKey}] Anticipos IRAE - PAT.: $${amount} → ${docRef.id}`);
    } catch (err) {
      console.error(`❌ [${monthKey}] Anticipos IRAE - PAT.: ERROR`, err.message);
    }
  }

  console.log(`\n══════════════════════════════════════`);
  console.log(`✅ Total agregados: ${totalAdded}`);
  console.log(`══════════════════════════════════════\n`);

  process.exit(0);
}

console.log('🚀 Importando Anticipos IRAE faltantes...\n');
importIrae().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
