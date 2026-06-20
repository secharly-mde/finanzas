// Quick test to see if we can read back the imported data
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
  // 1. Simple count - no filters
  console.log('=== Test 1: All transactions (no filter) ===');
  const allSnap = await getDocs(collection(db, 'transactions'));
  console.log(`Total documents in 'transactions': ${allSnap.size}`);
  
  // Show first 3
  allSnap.docs.slice(0, 3).forEach(d => {
    const data = d.data();
    console.log(`  - ${d.id}: ${data.description}, amount=${data.amount}, date=${data.date?.toDate?.()}, type=${data.type}, category=${data.category}`);
  });

  // 2. Query for January 2025 (same as the app does)
  console.log('\n=== Test 2: January 2025 query (date range + orderBy) ===');
  try {
    const start = new Date(2025, 0, 1, 0, 0, 0, 0);
    const end = new Date(2025, 1, 0, 23, 59, 59, 999);
    const q = query(
      collection(db, 'transactions'),
      where('date', '>=', Timestamp.fromDate(start)),
      where('date', '<=', Timestamp.fromDate(end)),
      orderBy('date', 'desc')
    );
    const snap = await getDocs(q);
    console.log(`Results: ${snap.size} documents`);
    snap.docs.forEach(d => {
      const data = d.data();
      console.log(`  - ${data.description}: $${data.amount}`);
    });
  } catch (err) {
    console.error('ERROR:', err.message);
    if (err.message.includes('index')) {
      console.log('\n⚠️  FIRESTORE INDEX NEEDED! The query requires a composite index.');
      console.log('Check the error message above for a link to create it.');
    }
  }

  // 3. Query for April 2025
  console.log('\n=== Test 3: April 2025 query ===');
  try {
    const start = new Date(2025, 3, 1, 0, 0, 0, 0);
    const end = new Date(2025, 4, 0, 23, 59, 59, 999);
    const q = query(
      collection(db, 'transactions'),
      where('date', '>=', Timestamp.fromDate(start)),
      where('date', '<=', Timestamp.fromDate(end)),
      orderBy('date', 'desc')
    );
    const snap = await getDocs(q);
    console.log(`Results: ${snap.size} documents`);
  } catch (err) {
    console.error('ERROR:', err.message);
  }

  process.exit(0);
}

test().catch(err => { console.error(err); process.exit(1); });
