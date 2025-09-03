// js/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, push, set } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCm50nnfY6_LWyiBY5G9mvD03B5HVB21Es",
  authDomain: "school-teacher-booking-a5a44.firebaseapp.com",
  databaseURL: "https://school-teacher-booking-a5a44-default-rtdb.firebaseio.com",
  projectId: "school-teacher-booking-a5a44",
  storageBucket: "school-teacher-booking-a5a44.firebasestorage.app",
  messagingSenderId: "513998369044",
  appId: "1:513998369044:web:fb56504e8b14b9487a1201"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

// Logging helper — stores simple logs under /logs
export async function logAction(uid, action, details = {}) {
  try {
    const logRef = push(ref(db, "logs"));
    await set(logRef, {
      uid: uid || null,
      action,
      details,
      timestamp: Date.now()
    });
  } catch (e) {
    console.error("Logging failed:", e);
  }
}
