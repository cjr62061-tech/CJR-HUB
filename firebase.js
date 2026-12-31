// ===== CJR Game - firebase.js =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged,
  signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, setDoc, getDoc, getDocs,
  onSnapshot, query, where, orderBy, limit, serverTimestamp, updateDoc,
  deleteDoc, writeBatch }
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
    profile = snap.data();
    if (!profile.pic && user.photoURL) profile.pic = user.photoURL;
    if (!profile.name) profile.name = user.displayName || "Dost";
  } else {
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

  if (profile.status === "banned" || profile.status === "blocked"){
    loginMsg(profile.status === "banned"
      ? "🚫 Tum ban ho, admin se baat karo"
      : "⛔ Tum block ho, admin se baat karo");
    await signOut(auth);
    return;
  }

  localStorage.setItem("coins", profile.coins || 0);
  localStorage.setItem("xp", profile.xp || 0);

  profile.email = user.email || profile.email || "";
  try {
    await setDoc(ref, { email: profile.email, lastSeen: serverTimestamp() },
      { merge: true });
  } catch(e){}

  loginMsg("");
  enterApp(user, profile);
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

// ---------- CJR Monster online ke liye ----------
// Mera code aur main monster Firebase par rakho,
// taaki dost code daalke mujhe dhundh sake
window.publishMonsterProfile = async (code, monster) => {
  if (!currentUser) return;
  try {
    await setDoc(doc(db, "users", currentUser.uid), {
      friendCode: code,
      monsterId: monster.id,
      monsterLv: monster.lv,
      level: Math.floor(xp() / 100) + 1,
      lastSeen: serverTimestamp()
    }, { merge: true });
  } catch(e){}
};

// Dost ka code daala toh wo kaun hai, ye dhundho
window.findUserByCode = async code => {
  const q = query(collection(db, "users"),
    where("friendCode", "==", code), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { uid: d.id, ...d.data() };
};

// Request bhejo. Ek hi dost ko do baar nahi jayegi
window.sendMonsterRequest = async (toUid, toCode) => {
  if (!currentUser) throw new Error("Pehle login karo");
  const id = currentUser.uid + "_" + toUid;
  const snap = await getDoc(doc(db, "monsterRequests", id));
  if (snap.exists()) return snap.data().status;
  await setDoc(doc(db, "monsterRequests", id), {
    from: currentUser.uid,
    to: toUid,
    fromName: myProfile.name || "Dost",
    fromPic: myProfile.pic || "",
    fromCode: localStorage.getItem("myFriendCode") || "",
    toCode,
    status: "pending",
    time: serverTimestamp()
  });
  return "pending";
};

// Mere paas aayi hui request, aate hi dikhegi
window.watchMonsterRequests = cb => {
  if (!currentUser) return () => {};
  const q = query(collection(db, "monsterRequests"),
    where("to", "==", currentUser.uid),
    where("status", "==", "pending"));
  return onSnapshot(q, snap => {
    const list = [];
    snap.forEach(d => list.push({ id: d.id, ...d.data() }));
    cb(list);
  }, () => cb([]));
};

// Mere dost: jinki request maine maani, aur jinhone meri maani
window.watchMonsterFriends = cb => {
  if (!currentUser) return () => {};
  let mine = [], theirs = [];
  const send = () => {
    const all = [...mine, ...theirs];
    const seen = new Set();
    cb(all.filter(f => !seen.has(f.uid) && seen.add(f.uid)));
  };
  const read = (snap, isMine) => snap.docs.map(d => {
    const r = d.data();
    return {
      reqId: d.id,
      uid: isMine ? r.to : r.from,
      name: isMine ? (r.toName || "Dost") : (r.fromName || "Dost"),
      code: isMine ? r.toCode : r.fromCode
    };
  });
  const un1 = onSnapshot(query(collection(db, "monsterRequests"),
    where("from", "==", currentUser.uid),
    where("status", "==", "accepted")),
    snap => { mine = read(snap, true); send(); }, () => {});
  const un2 = onSnapshot(query(collection(db, "monsterRequests"),
    where("to", "==", currentUser.uid),
    where("status", "==", "accepted")),
    snap => { theirs = read(snap, false); send(); }, () => {});
  return () => { un1(); un2(); };
};

// Ha ya na. Ha karte hi dono dost ban jayenge
window.respondMonsterRequest = async (id, accept) => {
  if (accept)
    await updateDoc(doc(db, "monsterRequests", id), {
      status: "accepted",
      toName: myProfile.name || "Dost",
      toPic: myProfile.pic || ""
    });
  else
    await deleteDoc(doc(db, "monsterRequests", id));
};

window.removeMonsterFriend = async reqId => {
  await deleteDoc(doc(db, "monsterRequests", reqId));
};

// Dost ki taza jaankari: kaunsa monster, kitna level
window.getMonsterUser = async uid => {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { uid, ...snap.data() } : null;
};

// ---------- Monster ki online ladai ----------
window.createMonsterBattle = async (battleId, data) => {
  await setDoc(doc(db, "monsterBattles", battleId), {
    ...data,
    host: currentUser.uid,
    hostName: myProfile.name || "Dost",
    time: serverTimestamp()
  });
};
window.updateMonsterBattle = async (battleId, data) => {
  await updateDoc(doc(db, "monsterBattles", battleId), data);
};
window.watchMonsterBattle = (battleId, cb) =>
  onSnapshot(doc(db, "monsterBattles", battleId),
    snap => cb(snap.exists() ? snap.data() : null), () => {});
window.deleteMonsterBattle = async battleId => {
  try { await deleteDoc(doc(db, "monsterBattles", battleId)); } catch(e){}
};