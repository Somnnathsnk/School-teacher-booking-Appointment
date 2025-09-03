// js/teacher.js
import { auth, db, logAction } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { ref, get, update } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const appointmentList = () => document.getElementById("appointmentList");
const messageList = () => document.getElementById("messageList");

onAuthStateChanged(auth, async (user) => {
  if (!user) { window.location.href = "login.html"; return; }
  // verify teacher record & approved
  const snap = await get(ref(db, "teachers/" + user.uid));
  if (!snap.exists() || snap.val().status !== "approved") {
    await signOut(auth);
    alert("Your teacher account is not approved. Contact admin.");
    window.location.href = "login.html";
    return;
  }
  loadAppointments(user.uid);
  loadMessages(user.uid);
});

window.logout = async function () {
  await signOut(auth);
  window.location.href = "login.html";
};

async function loadAppointments(teacherId) {
  appointmentList().innerHTML = "Loading...";
  const snap = await get(ref(db, "appointments"));
  appointmentList().innerHTML = "";
  if (!snap.exists()) { appointmentList().innerHTML = "<li>No appointments</li>"; return; }

  snap.forEach(child => {
    const a = child.val();
    const key = child.key;
    if (a.teacherId === teacherId) {
      const li = document.createElement("li");
      li.innerHTML = `
        Student: ${a.studentId} <br>
        Time: ${a.time} <br>
        Status: ${a.status} <br>
        <button onclick="updateAppointment('${key}','approved')">Approve</button>
        <button onclick="updateAppointment('${key}','cancelled')">Cancel</button>
      `;
      appointmentList().appendChild(li);
    }
  });
}

window.updateAppointment = async function (appId, status) {
  const user = auth.currentUser;
  if (!user) return;
  await update(ref(db, "appointments/" + appId), { status });
  await logAction(user.uid, "update_appointment", { appId, status });
  alert(`Appointment ${status}`);
  loadAppointments(user.uid);
};

async function loadMessages(teacherId) {
  messageList().innerHTML = "Loading...";
  const snap = await get(ref(db, "messages"));
  messageList().innerHTML = "";
  if (!snap.exists()) { messageList().innerHTML = "<li>No messages</li>"; return; }

  snap.forEach(child => {
    const m = child.val();
    if (m.teacherId === teacherId) {
      const li = document.createElement("li");
      li.innerText = `From: ${m.studentId} — ${m.message}`;
      messageList().appendChild(li);
    }
  });
}
