// Shift all bulk-imported transactions one month forward
// Jan→Feb, Feb→Mar, Mar→Apr, Apr→May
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

async function shiftMonths() {
  const q = query(collection(db, 'transactions'), where('source', '==', 'bulk-import'));
  const snap = await getDocs(q);
  
  console.log(`Found ${snap.size} bulk-imported transactions to shift +1 month\n`);
  
  let updated = 0;
  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    const oldDate = data.date.toDate();
    
    // Shift one month forward
    let newMonth = oldDate.getMonth() + 1; // getMonth is 0-indexed
    let newYear = oldDate.getFullYear();
    if (newMonth > 11) { newMonth = 0; newYear++; }
    
    const newDate = new Date(newYear, newMonth, 15, 12, 0, 0);
    const newMonthKey = `${newYear}-${String(newMonth + 1).padStart(2, '0')}`;
    const oldMonthKey = `${oldDate.getFullYear()}-${String(oldDate.getMonth() + 1).padStart(2, '0')}`;
    
    await updateDoc(doc(db, 'transactions', docSnap.id), {
      date: Timestamp.fromDate(newDate),
      monthKey: newMonthKey
    });
    
    updated++;
    console.log(`✅ ${data.description}: ${oldMonthKey} → ${newMonthKey}`);
  }
  
  console.log(`\n══════════════════════════════════════`);
  console.log(`✅ ${updated} transacciones movidas +1 mes`);
  console.log(`══════════════════════════════════════\n`);
  
  process.exit(0);
}

console.log('🔧 Moviendo transacciones +1 mes...\n');
shiftMonths().catch(err => { console.error(err); process.exit(1); });
