
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCxZGoA1lbsD7rRVq8v93qjoq9QR3BMkEc",
  authDomain: "hoysala-cricket-stats.firebaseapp.com",
  projectId: "hoysala-cricket-stats",
  storageBucket: "hoysala-cricket-stats.firebasestorage.app",
  messagingSenderId: "123556349896",
  appId: "1:123556349896:web:abce0750b00f06c03662fd"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);