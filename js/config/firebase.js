// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDuavUoOtPmWYkkJ64fJVnVq9iE4DIn5mM",
  authDomain: "verse-v2.firebaseapp.com",
  projectId: "verse-v2",
  storageBucket: "verse-v2.firebasestorage.app",
  messagingSenderId: "1004137436722",
  appId: "1:1004137436722:web:93b154719532a1a8ba0e2b",
  measurementId: "G-RZBTFZ57SG"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth, onAuthStateChanged };







