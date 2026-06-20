// scripts/update-carniceria.mjs
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';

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

async function checkCarniceria() {
  const snap = await getDocs(collection(db, 'transactions'));
  
  let updated = 0;
  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    if (data.description && data.description.toLowerCase().includes('carnicería')) {
      console.log(`Found: ${data.description} (${data.category})`);
      // Update category to the new 'g_carniceria'
      if (data.category !== 'g_carniceria') {
        await updateDoc(doc(db, 'transactions', docSnap.id), {
          category: 'g_carniceria'
        });
        console.log(`Updated to g_carniceria`);
        updated++;
      }
    }
  }
  console.log(`Updated ${updated} transactions.`);
  process.exit(0);
}

checkCarniceria().catch(err => { console.error(err); process.exit(1); });
