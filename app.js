// ===== CJR Game - app.js =====
const ADMIN_EMAIL = "cjr62061@gmail.com";
let me = null;
let myProfile = {};
let currentPage = "homePage";
let deferredInstall = null;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g,
  c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

// ---------- Der tak pakadne par download dabba band ----------
document.addEventListener("contextmenu", e => {
  if (!e.target.closest("input, textarea, .msg, .bubble"))
    e.preventDefault();
});
document.addEventListener("dragstart", e => e.preventDefault());

// ---------- Upar chhota message ----------
function showToast(msg){
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.cssText = "position:fixed;top:14px;left:50%;transform:translateX(-50%);background:#202c33;color:#e9edef;padding:12px 18px;border-radius:24px;z-index:9999;font-size:14px;box-shadow:0 4px 16px rgba(0,0,0,.4);text-align:center;max-width:90%";
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}
window.addEventListener("online", () => {
  showToast("🟢 Online ho gaye, sab chalega");
  if (typeof loadChats === "function") loadChats();
  if (typeof loadUsers === "function") loadUsers();
});
window.addEventListener("offline", () => {
  showToast("🔴 Offline ho, game chalenge, chat rukega");
});

// ---------- Coin / Level ----------
function coins(){ return +localStorage.getItem("coins") || 0; }
function xp(){ return +localStorage.getItem("xp") || 0; }
function addCoin(n){
  localStorage.setItem("coins", coins() + n);
  localStorage.setItem("xp", xp() + Math.max(1, Math.round(n / 2)));
  paintTop();
  if (window.saveProfileToFirebase) saveProfileToFirebase();
}
function paintTop(){
  $("coinBox").textContent = coins();
  $("levelBox").textContent = Math.floor(xp() / 100) + 1;
}
function saveScore(game, score){
  const best = +localStorage.getItem("best_" + game) || 0;
  if (score > best) localStorage.setItem("best_" + game, score);
  if (window.saveScoreToFirebase) saveScoreToFirebase(game, score);
  addCoin(Math.min(50, Math.max(1, Math.round(score / 10))));
}

// ---------- Page badalna ----------
function showPage(id, push = true){
  document.querySelectorAll(".page").forEach(p => p.classList.remove("on"));
  $(id).classList.add("on");
  currentPage = id;
  ["homePage","gamePage","profilePage","adminPage"].forEach(p => {
    const btn = $("nav" + p.replace("Page","").replace(/^./, c => c.toUpperCase()));
    if (btn) btn.classList.toggle("on", p === id);
  });
  window.scrollTo(0, 0);
  if (push) history.pushState({ page: id }, "", "#" + id);
  if (id === "adminPage" && window.renderAdmin) renderAdmin();
  if (id === "profilePage") renderProfile();
  if (id === "gamePage") paintInstallBtn();
}
function openSub(html, title){
  $("subPage").innerHTML =
    `<div class="backBar"><button onclick="history.back()">←</button>
     <h2>${esc(title)}</h2></div>` + html;
  showPage("subPage");
}
window.addEventListener("popstate", e => {
  if (window.stopAllGames) stopAllGames();
  if (window.closeChat) closeChat();
  const page = (e.state && e.state.page) || "homePage";
  showPage(page === "subPage" ? "homePage" : page, false);
});

// ---------- Home ----------
function renderHome(){
  $("homePage").innerHTML = `
    <h2 style="margin:6px 0 0">Namaste, ${esc(myProfile.name || "Dost")} 👋</h2>
    <p style="color:#8696a0;margin:4px 0 0">Chat chuno ya game khelo</p>
    <div class="chatBtns">
      <button class="chatBtn cb1" onclick="openChat('international')">
        <span class="em">🌍</span><b>Chat International</b><span>Duniya bhar se</span>
      </button>
      <button class="chatBtn cb2" onclick="openChat('world')">
        <span class="em">🌐</span><b>Chat World</b><span>Sab dost yahan</span>
      </button>
      <button class="chatBtn cb3" onclick="openChat('emoji')">
        <span class="em">😀</span><b>Chat Emoji</b><span>Sirf emoji bhejo</span>
      </button>
    </div>
    <div class="card">
      <b>🏆 Leaderboard</b>
      <div id="board" style="margin-top:8px;color:#8696a0">Load ho raha hai...</div>
    </div>
    <div class="grid">
      <div class="tile" onclick="showPage('gamePage')">
        <div class="em">🎮</div><b>Game Khelo</b><span>Chess, Mario 3D aur bahut</span>
      </div>
      <div class="tile" onclick="dailyReward()">
        <div class="em">🎁</div><b>Roz ka Inaam</b><span>50 coin muft</span>
      </div>
    </div>`;
  if (window.watchBoard) watchBoard();
}
function dailyReward(){
  const today = new Date().toDateString();
  if (localStorage.getItem("dailyDay") === today)
    return alert("Aaj ka inaam le liya bhai, kal phir aana 🎁");
  localStorage.setItem("dailyDay", today);
  addCoin(50);
  alert("🎁 50 coin mil gaye!");
}

// ---------- Game wala hissa, sirf PWA Install ----------
const GAMES = [
  ["♟️","Chess","Bot + Online","openChess()"],
  ["🍄","Mario 3D","Character chuno","openMario()"],
  ["🏃","Running","Coin bhaago","openRunning()"],
  ["⚔️","Element Fight","Fire Water bijli","openFight()"],
  ["🐍","Snake","Neon wala","openSnake()"],
  ["👾","CJR Monster","Monster pakdo","openMonster()"],
  ["➕","More Games","12 game andar","openMoreGames()"]
];
function renderGame(){
  $("gamePage").innerHTML = `
    <div class="installCard">
      <img src="CJR-hub.png" alt="CJR Game">
      <h2>CJR Game App</h2>
      <p>Phone, tablet, laptop sab par install hoga<br>Offline bhi chalega</p>
      <button class="bigbtn" id="installMainBtn" onclick="installApp()"
        style="font-size:20px;padding:18px">📲 Install Karo</button>
      <p id="installNote" style="font-size:12px;margin-top:10px"></p>
    </div>
    <div class="grid">
      ${GAMES.map(g => `
        <div class="tile" onclick="${g[3]}">
          <div class="em">${g[0]}</div><b>${g[1]}</b><span>${g[2]}</span>
        </div>`).join("")}
    </div>`;
  paintInstallBtn();
}
function paintInstallBtn(){
  const btn = document.getElementById("installMainBtn");
  const note = document.getElementById("installNote");
  if (!btn || !note) return;
  const installed = window.matchMedia("(display-mode: standalone)").matches
    || navigator.standalone;
  if (installed){
    btn.textContent = "✅ App install hai";
    btn.disabled = true;
    note.textContent = "Tum app se hi khole ho, upar patti isliye nahi hai";
  } else if (deferredInstall){
    btn.disabled = false;
    btn.textContent = "📲 Install Karo";
    note.textContent = "Dabate hi install ho jayega";
  } else if (/iphone|ipad/i.test(navigator.userAgent)){
    note.textContent = "iPhone par Share dabao, phir Add to Home Screen";
  } else {
    note.textContent = "Dabao, install wala dabba khulega";
  }
}
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredInstall = e;
  paintInstallBtn();
});
window.addEventListener("appinstalled", () => {
  deferredInstall = null;
  showToast("✅ Install ho gaya! Icon se kholo");
  paintInstallBtn();
});
async function installApp(){
  if (deferredInstall){
    deferredInstall.prompt();
    const r = await deferredInstall.userChoice;
    if (r.outcome === "accepted"){
      deferredInstall = null;
      alert("✅ Install ho gaya! Ab icon se kholo, upar patti nahi dikhegi");
      paintInstallBtn();
    }
    return;
  }
  const ua = navigator.userAgent;
  if (/iphone|ipad/i.test(ua))
    alert("iPhone par aise hoga:\n\n1. Neeche Share wala button dabao\n2. Add to Home Screen chuno\n3. Add dabao\n\nPhir icon se khulega, upar patti nahi dikhegi 📲");
  else if (/android/i.test(ua))
    alert("Chrome ke upar ⋮ menu dabao, phir Install app ya Add to Home screen chuno 📲\n\nEk baar site ko 30 second chalao, phir Install button seedha kaam karega.");
  else
    alert("Computer par address bar ke right side install wala nishan hoga, use dabao 📲\n\nNahi dikhe toh ⋮ menu me Install CJR Game dabao.");
}

// ---------- Profile ----------
function renderProfile(){
  const dp = myProfile.pic
    ? `<img src="${esc(myProfile.pic)}" alt="DP">`
    : `<div class="dpBig">👤</div>`;
  $("profilePage").innerHTML = `
    <div class="dpWrap">${dp}
      <label class="bigbtn alt" style="max-width:260px;margin:14px auto">
        📷 DP badlo
        <input type="file" accept="image/*" capture="environment"
          style="display:none" onchange="changeDp(this)">
      </label>
      <label class="bigbtn alt" style="max-width:260px;margin:0 auto">
        🖼️ Gallery se DP
        <input type="file" accept="image/*" style="display:none"
          onchange="changeDp(this)">
      </label>
    </div>
    <div class="card">
      <b>Nickname</b>
      <input id="pName" value="${esc(myProfile.name || "")}" placeholder="Tumhara naam">
      <b>Mobile number</b>
      <input id="pPhone" type="tel" value="${esc(myProfile.phone || "")}" placeholder="98765 43210">
      <b>Email</b>
      <input value="${esc(me ? me.email : "")}" disabled>
      <div class="scoreBar">
        <div><b>🪙 ${coins()}</b><span>Coin</span></div>
        <div><b>⭐ ${Math.floor(xp()/100)+1}</b><span>Level</span></div>
        <div><b>${xp()}</b><span>XP</span></div>
      </div>
      <button class="bigbtn" onclick="saveProfile()">💾 Save karo</button>
      <button class="bigbtn red" onclick="logout()">🚪 Logout</button>
    </div>
    <div class="card">
      <div class="linkRow" onclick="openInfo('privacy')"><span class="em">🔒</span><b>Privacy Policy</b><span>›</span></div>
      <div class="linkRow" onclick="openInfo('terms')"><span class="em">📜</span><b>Terms of Service</b><span>›</span></div>
      <div class="linkRow" onclick="openInfo('contact')"><span class="em">✉️</span><b>Contact</b><span>›</span></div>
      <div class="linkRow" onclick="openInfo('report')"><span class="em">🚩</span><b>Report karo</b><span>›</span></div>
    </div>`;
}
function changeDp(input){
  const f = input.files[0];
  if (!f) return;
  shrinkImage(f, 400, url => {
    myProfile.pic = url;
    renderProfile();
    if (window.saveProfileToFirebase) saveProfileToFirebase();
    alert("DP lag gayi ✅");
  });
}
function saveProfile(){
  myProfile.name = $("pName").value.trim() || myProfile.name;
  myProfile.phone = $("pPhone").value.trim();
  if (window.saveProfileToFirebase) saveProfileToFirebase();
  renderHome();
  alert("Profile save ho gaya ✅");
}
function shrinkImage(file, max, cb){
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * s; c.height = img.height * s;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    cb(c.toDataURL("image/jpeg", .8));
  };
  img.src = URL.createObjectURL(file);
}

// ---------- Privacy / Terms / Contact / Report ----------
function openInfo(kind){
  const pages = {
    privacy: ["🔒 Privacy Policy", `
      <p>CJR Game tumhara naam, DP, email aur mobile number sirf profile dikhane ke liye rakhta hai.</p>
      <p>Chat me bheja message aur photo sabko dikhta hai, isliye apni private jaankari chat me mat bhejo.</p>
      <p>Hum tumhara data kisi ko bechte nahi hai.</p>
      <p>Account band karwana ho toh Contact se batao.</p>`],
    terms: ["📜 Terms of Service", `
      <p>CJR Game khelo aur chat karo, maza karo.</p>
      <p>Gali, buri photo, ya kisi ko pareshan karna mana hai. Aisa karne par admin ban ya block kar sakta hai.</p>
      <p>Game me cheat karne par score aur coin hat sakta hai.</p>`],
    contact: ["✉️ Contact", `
      <p>Kuch dikkat hai, ya kuch kehna hai? Yahan likh ke bhejo, jawab tumhare email par aayega.</p>
      <textarea id="contactText" rows="4" placeholder="Apni baat likho"></textarea>
      <button class="bigbtn" onclick="sendContact()">Bhejo</button>`],
    report: ["🚩 Report karo", `
      <p>Kisne galat kiya aur kya kiya, yahan likho. Admin dekh ke ban ya block karega.</p>
      <input id="reportWho" placeholder="Uska naam">
      <textarea id="reportWhy" rows="3" placeholder="Kya galat kiya"></textarea>
      <button class="bigbtn red" onclick="sendReport()">Report bhejo</button>`]
  };
  const [title, body] = pages[kind];
  openSub(`<div class="card">${body}</div>`, title);
}
async function sendContact(){
  const t = $("contactText").value.trim();
  if (!t) return alert("Pehle kuch likho");
  if (window.reportToAdmin) await reportToAdmin("Contact", t);
  alert("Bhej diya ✅ Jawab email par aayega");
  history.back();
}
async function sendReport(){
  const who = $("reportWho").value.trim(), why = $("reportWhy").value.trim();
  if (!who || !why) return alert("Naam aur baat dono likho");
  if (window.reportToAdmin) await reportToAdmin(who, why);
  alert("Report bhej di ✅");
  history.back();
}

// ---------- Login ke baad ----------
function enterApp(user, profile){
  me = user;
  myProfile = profile || {};
  $("loginScreen").style.display = "none";
  $("appScreen").style.display = "block";
  const isAdmin = (user.email || "").toLowerCase() === ADMIN_EMAIL;
  $("navAdmin").style.display = isAdmin ? "" : "none";
  paintTop();
  renderHome();
  renderGame();
  renderProfile();
  showPage("homePage", false);
  history.replaceState({ page: "homePage" }, "", "#homePage");
  if (!navigator.onLine) showToast("🔴 Offline ho, game chalenge, chat rukega");
}
function exitApp(){
  me = null; myProfile = {};
  $("appScreen").style.display = "none";
  $("loginScreen").style.display = "flex";
}