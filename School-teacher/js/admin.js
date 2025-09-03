// js/admin.js
import { auth, db, logAction } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { ref, push, set, get, update, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const teacherList = () => document.getElementById("teacherList");
const studentList = () => document.getElementById("studentList");

onAuthStateChanged(auth, async (user) => {
  if (!user) { window.location.href = "login.html"; return; }
  // Check admin node
  const adminSnap = await get(ref(db, "admins/" + user.uid));
  if (!adminSnap.exists()) {
    await signOut(auth);
    alert("Access denied. You are not an admin.");
    window.location.href = "login.html";
    return;
  }
  loadTeachers();
  loadStudents();
});

window.logout = async function () {
  await signOut(auth);
  window.location.href = "login.html";
};

window.addTeacher = async function () {
  const name = document.getElementById("tName").value.trim();
  const subject = document.getElementById("tSubject").value.trim();
  const dept = document.getElementById("tDept").value.trim();
  if (!name || !subject || !dept) { alert("Fill fields"); return; }

  const tRef = push(ref(db, "teachers"));
  await set(tRef, { name, subject, department: dept, status: "approved" });
  await logAction(auth.currentUser.uid, "add_teacher", { name, subject, dept });
  alert("Teacher added and approved.");
  loadTeachers();
};

async function loadTeachers() {
  teacherList().innerHTML = "Loading...";
  const snap = await get(ref(db, "teachers"));
  teacherList().innerHTML = "";
  if (!snap.exists()) { teacherList().innerHTML = "<li>No teachers</li>"; return; }

  snap.forEach(child => {
    const t = child.val();
    const key = child.key;
    const li = document.createElement("li");
    li.innerHTML = `${t.name} (${t.subject}, ${t.department}) — status: ${t.status}
      <button onclick="deleteTeacher('${key}')">Delete</button>`;
    teacherList().appendChild(li);
  });
}

window.deleteTeacher = async function (id) {
  await remove(ref(db, "teachers/" + id));
  await logAction(auth.currentUser.uid, "delete_teacher", { id });
  alert("Teacher deleted.");
  loadTeachers();
};

async function loadStudents() {
  studentList().innerHTML = "Loading...";
  const snap = await get(ref(db, "students"));
  studentList().innerHTML = "";
  if (!snap.exists()) { studentList().innerHTML = "<li>No students</li>"; return; }

  snap.forEach(child => {
    const s = child.val();
    const key = child.key;
    if (s.status === "pending") {
      const li = document.createElement("li");
      li.innerHTML = `${s.email} — <button onclick="approveStudent('${key}')">Approve</button>`;
      studentList().appendChild(li);
    }
  });
}

window.approveStudent = async function (id) {
  await update(ref(db, "students/" + id), { status: "approved" });
  await logAction(auth.currentUser.uid, "approve_student", { id });
  alert("Student approved.");
  loadStudents();
};
