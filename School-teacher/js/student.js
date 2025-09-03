// js/student.js
import { auth, db, logAction } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { ref, get, push, set } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const teacherList = () => document.getElementById("teacherList");
const myAppointments = () => document.getElementById("myAppointments");
const msgArea = (m) => { const el=document.getElementById("messageArea"); if(el) el.innerText=m; };

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  // Verify student record & approved
  const snap = await get(ref(db, "students/" + user.uid));
  if (!snap.exists() || snap.val().status !== "approved") {
    await signOut(auth);
    alert("Your account is not approved. Contact admin.");
    window.location.href = "login.html";
    return;
  }
  loadMyAppointments(user.uid);
});

// Logout
window.logout = async function () {
  await signOut(auth);
  window.location.href = "login.html";
};

// Search teacher by name/subject
window.searchTeacher = async function () {
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  teacherList().innerHTML = "Searching...";
  const snap = await get(ref(db, "teachers"));
  teacherList().innerHTML = "";
  if (!snap.exists()) { teacherList().innerHTML = "<li>No teachers</li>"; return; }

  snap.forEach(child => {
    const t = child.val();
    const key = child.key;
    if (t.status === "approved" && (t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q) || q==="")) {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${t.name}</strong> (${t.subject}) — ID: ${key}`;
      teacherList().appendChild(li);
    }
  });
};

// Book appointment
window.bookAppointment = async function () {
  const teacherId = document.getElementById("teacherId").value.trim();
  const time = document.getElementById("appointmentTime").value;
  if (!teacherId || !time) { alert("Fill teacher ID and time"); return; }

  const user = auth.currentUser;
  const apRef = push(ref(db, "appointments"));
  await set(apRef, {
    studentId: user.uid,
    teacherId,
    time,
    status: "pending"
  });
  await logAction(user.uid, "book_appointment", { teacherId, time });
  alert("Appointment requested.");
  loadMyAppointments(user.uid);
};

// Send message
window.sendMessage = async function () {
  const teacherId = document.getElementById("msgTeacherId").value.trim();
  const message = document.getElementById("messageContent").value.trim();
  if (!teacherId || !message) { alert("Fill teacher and message"); return; }

  const user = auth.currentUser;
  const mRef = push(ref(db, "messages"));
  await set(mRef, {
    studentId: user.uid,
    teacherId,
    message,
    timestamp: Date.now()
  });
  await logAction(user.uid, "send_message", { teacherId, message });
  alert("Message sent.");
  document.getElementById("messageContent").value = "";
};

// Load student's appointments
async function loadMyAppointments(studentId) {
  myAppointments().innerHTML = "Loading...";
  const snap = await get(ref(db, "appointments"));
  myAppointments().innerHTML = "";
  if (!snap.exists()) { myAppointments().innerHTML = "<li>No appointments</li>"; return; }

  snap.forEach(child => {
    const a = child.val();
    if (a.studentId === studentId) {
      const li = document.createElement("li");
      li.innerText = `Teacher: ${a.teacherId} — Time: ${a.time} — Status: ${a.status}`;
      myAppointments().appendChild(li);
    }
  });
}
