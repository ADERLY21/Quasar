import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD-oaOA1l532nhw3JTqF4liUn5DowMJF3k",
  authDomain: "crudq-bf1d9.firebaseapp.com",
  projectId: "crudq-bf1d9",
  storageBucket: "crudq-bf1d9.firebasestorage.app",
  messagingSenderId: "921584279297",
  appId: "1:921584279297:web:f9ca82e66dcb7019b84500"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };


