// js/login.js
import { auth, db, logAction } from "./firebase-config.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const msg = () => document.getElementById("message");

window.login = async function () {
  msg().innerText = "Signing in...";
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const uc = await signInWithEmailAndPassword(auth, email, password);
    const uid = uc.user.uid;
    await logAction(uid, "login", { email });

    // Check roles (admins first)
    const adminSnap = await get(ref(db, "admins/" + uid));
    if (adminSnap.exists()) {
      msg().innerText = "Admin login successful. Redirecting...";
      setTimeout(() => window.location.href = "admin.html", 800);
      return;
    }

    const studentSnap = await get(ref(db, "students/" + uid));
    const teacherSnap = await get(ref(db, "teachers/" + uid));

    if (studentSnap.exists()) {
      if (studentSnap.val().status === "approved") {
        msg().innerText = "Student login successful. Redirecting...";
        setTimeout(() => window.location.href = "student.html", 800);
      } else {
        msg().innerText = "Your student account is pending admin approval.";
      }
      return;
    }

    if (teacherSnap.exists()) {
      if (teacherSnap.val().status === "approved") {
        msg().innerText = "Teacher login successful. Redirecting...";
        setTimeout(() => window.location.href = "teacher.html", 800);
      } else {
        msg().innerText = "Your teacher account is pending admin approval.";
      }
      return;
    }

    msg().innerText = "Account found in Authentication but no profile record. Contact admin.";
  } catch (err) {
    msg().innerText = "❌ " + err.message;
  }
};
