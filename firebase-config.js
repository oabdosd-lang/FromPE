// ضع هذا الكود في ملف جديد اسمه firebase-config.js
const firebaseConfig = {
  apiKey: "AIzaSyChDE4RKQ5B-apuvjmqun6XcvOKDmS4Gn8",
  authDomain: "frompe-mods.firebaseapp.com",
  projectId: "frompe-mods",
  storageBucket: "frompe-mods.firebasestorage.app",
  messagingSenderId: "390913823685",
  appId: "1:390913823685:web:5e17f041aa122c506171ac"
};

// تهيئة Firebase
firebase.initializeApp(firebaseConfig);

// كائنات للاستخدام
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();