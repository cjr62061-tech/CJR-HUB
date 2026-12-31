// ===== CJR Game - firebase.js =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged,
  signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, setDoc, getDoc, getDocs,
  onSnapshot, query, orderBy, limit, serverTimestamp, updateDoc, deleteDoc,
  writeBatch }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDNdf2eYRHjePepgsGcNICj-JMsw5WR3Wg",
  authDomain: "cjr-game.firebaseapp.com",
  projectId: "cjr-game",
  storageBucket: "cjr-game.firebasestorage.app",
  messagingSenderId: "528109296334",
  appId: "1:528109296334:web:0c27f4e68100d7b01d4e9f",
  measurementId: "G-RHPD0GGKM9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
let currentUser = null;

const loginMsg = t => document.getElementById("loginMsg").textContent = t || "";
function niceError(e){
  const m = {
    "auth/invalid-email": "Email sahi nahi hai",
    "auth/user-not-found": "Ye email registered nahi hai, naya account banao",
    "auth/wrong-password": "Password galat hai",
    "auth/invalid-credential": "Email ya password galat hai",
    "auth/email-already-in-use": "Ye email pehle se hai, login karo",
    "auth/weak-password": "Password kam se kam 6 akshar ka rakho",
    "auth/popup-closed-by-user": "Google wali khidki band ho gayi",
    "auth/unauthorized-domain": "Site ka pata Firebase me jodna padega"
  };
  return m[e.code] || e.message;
}

// ---------- Login ke 2 tareeke ----------
window.loginGoogle = async () => {
  loginMsg("Google khul raha hai...");
  try { await signInWithPopup(auth, new GoogleAuthProvider()); }
  catch(e){ loginMsg(niceError(e)); }
};
window.loginEmailPass = async () => {
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPass").value;
  if (!email || !pass) return loginMsg("Email aur password dono likho");
  loginMsg("Login ho raha hai...");
  try { await signInWithEmailAndPassword(auth, email, pass); }
  catch(e){ loginMsg(niceError(e)); }
};
window.signupEmailPass = async () => {
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPass").value;
  if (!email || !pass) return loginMsg("Email aur password dono likho");
  loginMsg("Account ban raha hai...");
  try { await createUserWithEmailAndPassword(auth, email, pass); }
  catch(e){ loginMsg(niceError(e)); }
};
window.logout = () => signOut(auth);

// ---------- Login hote hi saari info apne aap ----------
onAuthStateChanged(auth, async user => {
  currentUser = user;
  if (!user){ exitApp(); return; }
  loginMsg("Tumhari info aa rahi hai...");

  const ref = doc(db, "users", user.uid);
  let snap = null;
  try { snap = await getDoc(ref); } catch(e){}

  let profile;
  if (snap && snap.exists()){
    // Pehle se hai, jo set kiya tha wahi aayega: DP, naam, mobile, coin
    profile = snap.data();
    // DP khaali hai aur Google par photo hai toh wo le lo
    if (!profile.pic && user.photoURL) profile.pic = user.photoURL;
    if (!profile.name) profile.name = user.displayName || "Dost";
  } else {
    // Pehli baar hai, Google se jo mila usi se profile bana do
    profile = {
      name: user.displayName || (user.email || "Dost").split("@")[0],
      email: user.email || "",
      pic: user.photoURL || "",
      phone: "",
      coins: 0, xp: 0,
      status: "active",
      createdAt: serverTimestamp()
    };
    try { await setDoc(ref, profile); } catch(e){}
  }

  // Ban ya block hai toh andar nahi
  if (profile.status === "banned" || profile.status === "blocked"){
    loginMsg(profile.status === "banned"
      ? "🚫 Tum ban ho, admin se baat karo"
      : "⛔ Tum block ho, admin se baat karo");
    await signOut(auth);
    return;
  }

  // Coin aur XP phone par bhi rakho, game wahi se padhta hai
  localStorage.setItem("coins", profile.coins || 0);
  localStorage.setItem("xp", profile.xp || 0);

  // Email hamesha taza rakho
  profile.email = user.email || profile.email || "";
  try {
    await setDoc(ref, { email: profile.email, lastSeen: serverTimestamp() },
      { merge: true });
  } catch(e){}

  loginMsg("");
  enterApp(user, profile);   // app.js wala, DP naam sab ke saath khulega
});

// ---------- Profile save, DP naam mobile coin sab ----------
window.saveProfileToFirebase = async () => {
  if (!currentUser) return;
  try {
    await setDoc(doc(db, "users", currentUser.uid), {
      name: myProfile.name || "",
      pic: myProfile.pic || "",
      phone: myProfile.phone || "",
      email: currentUser.email || "",
      coins: coins(),
      xp: xp(),
      lastSeen: serverTimestamp()
    }, { merge: true });
  } catch(e){}
};

// ---------- Chat ke liye, chat.js ye bulayega ----------
window.sendChatMsg = async (room, data) => {
  if (!currentUser) return;
  await addDoc(collection(db, "rooms", room, "messages"), {
    ...data,
    uid: currentUser.uid,
    name: myProfile.name || "Dost",
    pic: myProfile.pic || "",
    time: serverTimestamp()
  });
};
window.watchChatRoom = (room, cb) => {
  const q = query(collection(db, "rooms", room, "messages"),
    orderBy("time"), limit(120));
  return onSnapshot(q, snap => {
    const list = [];
    snap.forEach(d => list.push({ id: d.id, ...d.data() }));
    cb(list);
  }, () => cb([]));
};

// ---------- Score aur leaderboard ----------
window.saveScoreToFirebase = async (game, score) => {
  if (!currentUser) return;
  try {
    await addDoc(collection(db, "scores"), {
      uid: currentUser.uid,
      name: myProfile.name || "Dost",
      pic: myProfile.pic || "",
      game, score, time: serverTimestamp()
    });
  } catch(e){}
};
let unsubBoard = null;
window.watchBoard = () => {
  const box = document.getElementById("board");
  if (!box) return;
  if (unsubBoard) unsubBoard();
  const q = query(collection(db, "scores"), orderBy("score", "desc"), limit(10));
  unsubBoard = onSnapshot(q, snap => {
    let html = "", rank = 0;
    snap.forEach(d => {
      const s = d.data(); rank++;
      const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank + ".";
      html += `<div class="userRow">
        ${s.pic ? `<img src="${esc(s.pic)}">` : `<div class="msgDp">👤</div>`}
        <div class="info"><b>${medal} ${esc(s.name || "Dost")}</b>
        <span>${esc(s.game || "")}</span></div>
        <b>${s.score}</b></div>`;
    });
    box.innerHTML = html || "Abhi koi score nahi, pehla tum banao 🎮";
  }, () => { box.innerHTML = "Leaderboard abhi nahi khula"; });
};

// ---------- Report / Contact ----------
window.reportToAdmin = async (who, why) => {
  await addDoc(collection(db, "reports"), {
    who: who || "", why: why || "",
    by: currentUser ? currentUser.uid : "",
    byName: myProfile.name || "",
    byEmail: currentUser ? currentUser.email : "",
    time: serverTimestamp()
  });
};

// ---------- Admin ke liye, admin.js ye bulayega ----------
window.listAllUsers = async () => {
  const snap = await getDocs(collection(db, "users"));
  const list = [];
  snap.forEach(d => list.push({ uid: d.id, ...d.data() }));
  return list;
};
window.setUserStatus = async (uid, status) => {
  await updateDoc(doc(db, "users", uid), { status });
};
window.listReports = async () => {
  const q = query(collection(db, "reports"), orderBy("time", "desc"), limit(30));
  const snap = await getDocs(q);
  const list = [];
  snap.forEach(d => list.push({ id: d.id, ...d.data() }));
  return list;
};
// Poori chat saaf karna, admin wala button
window.clearChatRoom = async room => {
  let total = 0;
  while (true){
    const snap = await getDocs(query(
      collection(db, "rooms", room, "messages"), limit(400)));
    if (snap.empty) break;
    const batch = writeBatch(db);
    snap.forEach(d => batch.delete(d.ref));
    await batch.commit();
    total += snap.size;
    if (snap.size < 400) break;
  }
  return total;
};
// System mail wala dabba, Trigger Email extension yahi padhega
window.sendSystemMail = async (to, subject, text) => {
  await addDoc(collection(db, "mail"), {
    to: [to],
    message: {
      subject,
      text,
      html: `<div style="font-family:sans-serif;background:#0b141a;color:#fff;
        padding:28px;border-radius:18px;max-width:520px;margin:auto">
        <h1 style="margin:0">👑 CJR Game</h1>
        <p style="color:#8696a0">System ki taraf se sandesh</p>
        <h2>${esc(subject)}</h2>
        <p style="line-height:1.6">${esc(text).replace(/\n/g, "<br>")}</p>
        <p style="color:#8696a0;font-size:13px;margin-top:24px">
        Ye mail CJR Game system ne bheja hai, ispar jawab mat do.</p></div>`
    },
    time: serverTimestamp()
  });
};

// ---------- Chess online ke liye ----------
window.createChessRoom = async (code, data) => {
  await setDoc(doc(db, "chessRooms", code), {
    ...data, host: currentUser.uid, hostName: myProfile.name || "Dost",
    time: serverTimestamp()
  });
};
window.getChessRoom = async code => {
  const snap = await getDoc(doc(db, "chessRooms", code));
  return snap.exists() ? snap.data() : null;
};
window.updateChessRoom = async (code, data) => {
  await updateDoc(doc(db, "chessRooms", code), data);
};
window.watchChessRoom = (code, cb) =>
  onSnapshot(doc(db, "chessRooms", code),
    snap => cb(snap.exists() ? snap.data() : null), () => {});