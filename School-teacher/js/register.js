// js/register.js
import { auth, db, logAction } from "./firebase-config.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { ref, set } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const msg = () => document.getElementById("message");

window.register = async function () {
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value;
  const role = document.getElementById("role").value;

  if (!email || !password) {
    msg().innerText = "Please fill email and password.";
    return;
  }

  try {
    const uc = await createUserWithEmailAndPassword(auth, email, password);
    const uid = uc.user.uid;

    if (role === "student") {
      await set(ref(db, "students/" + uid), { email, role, status: "approved" });
    } else if (role === "teacher") {
      await set(ref(db, "teachers/" + uid), {
        name: email.split("@")[0],
        subject: "Unknown",
        department: "Unknown",
        role,
        status: "approved"   // directly approved ✅
      });
    }

    await logAction(uid, "register", { email, role });
    msg().innerText = "✅ Registered successfully! You can login now.";
  } catch (err) {
    msg().innerText = "❌ " + err.message;
  }
};
