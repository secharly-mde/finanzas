// Quick test: check what transactions exist for June 2026 vs Jan 2025
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';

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

async function test() {
  // Check all months that have data
  console.log('=== Checking which months have data ===\n');
  
  const allSnap = await getDocs(collection(db, 'transactions'));
  const monthCounts = {};
  
  allSnap.docs.forEach(d => {
    const data = d.data();
    const date = data.date?.toDate?.();
    if (date) {
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthCounts[key] = (monthCounts[key] || 0) + 1;
    }
  });
  
  console.log('Transactions by month:');
  Object.keys(monthCounts).sort().forEach(k => {
    console.log(`  ${k}: ${monthCounts[k]} transactions`);
  });
  
  // Check if June 2026 has data (what user sees by default)
  console.log(`\n=== June 2026 (default view) ===`);
  const juneStart = new Date(2026, 5, 1, 0, 0, 0, 0);
  const juneEnd = new Date(2026, 6, 0, 23, 59, 59, 999);
  const q1 = query(
    collection(db, 'transactions'),
    where('date', '>=', Timestamp.fromDate(juneStart)),
    where('date', '<=', Timestamp.fromDate(juneEnd)),
    orderBy('date', 'desc')
  );
  const snap1 = await getDocs(q1);
  console.log(`Results: ${snap1.size}`);
  snap1.docs.forEach(d => {
    const data = d.data();
    console.log(`  ${data.description}: $${data.amount} (${data.date?.toDate?.()})`);
  });

  process.exit(0);
}

test().catch(err => { console.error(err); process.exit(1); });
