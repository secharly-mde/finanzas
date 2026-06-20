// Fix: update all bulk-imported transactions from 2025 to 2026
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where, updateDoc, doc, Timestamp } from 'firebase/firestore';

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

async function fixDates() {
  // Find all transactions with source='bulk-import' (the ones we imported)
  const q = query(collection(db, 'transactions'), where('source', '==', 'bulk-import'));
  const snap = await getDocs(q);
  
  console.log(`Found ${snap.size} bulk-imported transactions to update from 2025 → 2026\n`);
  
  let updated = 0;
  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    const oldDate = data.date.toDate();
    
    // Change year from 2025 to 2026
    const newDate = new Date(2026, oldDate.getMonth(), oldDate.getDate(), 12, 0, 0);
    const newMonthKey = `2026-${String(oldDate.getMonth() + 1).padStart(2, '0')}`;
    
    await updateDoc(doc(db, 'transactions', docSnap.id), {
      date: Timestamp.fromDate(newDate),
      monthKey: newMonthKey
    });
    
    updated++;
    console.log(`✅ ${data.description} (${data.monthKey} → ${newMonthKey})`);
  }
  
  console.log(`\n══════════════════════════════════════`);
  console.log(`✅ ${updated} transacciones actualizadas de 2025 → 2026`);
  console.log(`══════════════════════════════════════\n`);
  
  process.exit(0);
}

console.log('🔧 Corrigiendo fechas de datos importados...\n');
fixDates().catch(err => { console.error(err); process.exit(1); });
