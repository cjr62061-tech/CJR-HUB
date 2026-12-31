// ===== CJR Game - admin.js =====
let adminUsers = [];

async function renderAdmin(){
  if (!me || (me.email || "").toLowerCase() !== ADMIN_EMAIL){
    document.getElementById("adminPage").innerHTML =
      `<div class="card" style="text-align:center;padding:40px">
       <div style="font-size:60px">🔒</div><h2>Ye hissa admin ka hai</h2></div>`;
    return;
  }
  document.getElementById("adminPage").innerHTML = `
    <h2 style="margin:6px 0">🛡️ Admin Panel</h2>
    <p style="color:#8696a0;margin:0 0 6px">Sirf tumhe dikhta hai</p>

    <div class="card">
      <b>🗑️ Chat saaf karo</b>
      <p style="color:#8696a0;font-size:13px">Dabate hi poori chat delete,
      wapas nahi aayegi</p>
      <button class="bigbtn red"
        onclick="adminClearChat('international','Chat International')">
        🌍 Chat International delete karo</button>
      <button class="bigbtn red"
        onclick="adminClearChat('world','Chat World')">
        🌐 Chat World delete karo</button>
      <button class="bigbtn red"
        onclick="adminClearChat('emoji','Chat Emoji')">
        😀 Chat Emoji delete karo</button>
    </div>

    <div class="card">
      <b>👥 Saare user</b>
      <input id="adminSearch" placeholder="Naam ya email dhundho"
        oninput="paintAdminUsers()">
      <div id="adminUserList">Load ho raha hai...</div>
    </div>

    <div class="card">
      <b>✉️ System ki taraf se mail bhejo</b>
      <p style="color:#8696a0;font-size:13px">
      Mail CJR Game system ke naam se jayega, tumhara email nahi dikhega</p>
      <input id="mailTo" type="email" placeholder="Kisko bhejna hai, uska email">
      <input id="mailSubject" placeholder="Mail ka title">
      <textarea id="mailText" rows="4" placeholder="Mail me kya likhna hai"></textarea>
      <button class="bigbtn" onclick="adminSendMail()">✉️ System mail bhejo</button>
      <div class="card" style="background:#0b141a;margin:14px 0 0">
        <p style="color:#8696a0;font-size:12px;margin:0 0 8px">
        Mail aisa dikhega use:</p>
        <div style="background:#111b21;border:1px solid #26363f;
          border-radius:16px;padding:18px">
          <b style="font-size:20px">👑 CJR Game</b>
          <p style="color:#8696a0;font-size:12px;margin:4px 0 12px">
          System ki taraf se sandesh</p>
          <b id="mailPreviewTitle">Mail ka title</b>
          <p id="mailPreviewText" style="color:#cfd8dc;line-height:1.6">
          Mail me kya likhna hai</p>
          <p style="color:#8696a0;font-size:11px;margin-top:16px">
          Ye mail CJR Game system ne bheja hai, ispar jawab mat do.</p>
        </div>
      </div>
    </div>

    <div class="card">
      <b>🚩 Report aur Contact</b>
      <div id="adminReports" style="margin-top:8px">Load ho raha hai...</div>
    </div>`;

  document.getElementById("mailSubject").oninput = e =>
    document.getElementById("mailPreviewTitle").textContent =
      e.target.value || "Mail ka title";
  document.getElementById("mailText").oninput = e =>
    document.getElementById("mailPreviewText").textContent =
      e.target.value || "Mail me kya likhna hai";

  try {
    adminUsers = await listAllUsers();
    paintAdminUsers();
  } catch(e){
    document.getElementById("adminUserList").innerHTML =
      "User nahi aaye: " + esc(e.message);
  }
  try {
    const reports = await listReports();
    document.getElementById("adminReports").innerHTML = reports.length
      ? reports.map(r => `<div class="userRow">
          <div class="msgDp">🚩</div>
          <div class="info"><b>${esc(r.who || "")}</b>
          <span>${esc(r.why || "")}</span>
          <span>Bhejne wala: ${esc(r.byName || "")} ${esc(r.byEmail || "")}</span>
          </div></div>`).join("")
      : `<p style="color:#8696a0">Abhi koi report nahi hai</p>`;
  } catch(e){
    document.getElementById("adminReports").innerHTML =
      "Report nahi aayi: " + esc(e.message);
  }
}

function paintAdminUsers(){
  const q = (document.getElementById("adminSearch").value || "").toLowerCase();
  const list = adminUsers.filter(u =>
    (u.name || "").toLowerCase().includes(q) ||
    (u.email || "").toLowerCase().includes(q));
  document.getElementById("adminUserList").innerHTML = list.length
    ? list.map(u => {
        const status = u.status || "active";
        const tag = status === "banned" ? `<span class="tag">BAN</span>`
          : status === "blocked"
          ? `<span class="tag" style="background:#ef6c00">BLOCK</span>` : "";
        return `<div class="userRow">
          ${u.pic ? `<img src="${esc(u.pic)}">` : `<div class="msgDp">👤</div>`}
          <div class="info">
            <b>${esc(u.name || "Dost")} ${tag}</b>
            <span>${esc(u.email || "")}</span>
            <span>${esc(u.phone || "mobile nahi")} • 🪙 ${u.coins || 0}</span>
          </div>
          ${status === "active" ? `
            <button class="miniBtn ban"
              onclick="adminSetStatus('${u.uid}','banned')">Ban</button>
            <button class="miniBtn block"
              onclick="adminSetStatus('${u.uid}','blocked')">Block</button>`
          : `
            <button class="miniBtn unban"
              onclick="adminSetStatus('${u.uid}','active')">Unban</button>`}
        </div>`;
      }).join("")
    : `<p style="color:#8696a0">Koi user nahi mila</p>`;
}

async function adminSetStatus(uid, status){
  const u = adminUsers.find(x => x.uid === uid);
  const word = status === "banned" ? "ban" : status === "blocked" ? "block" : "unban";
  if (!confirm(`${u ? u.name : "Is user"} ko ${word} kar du?`)) return;
  try {
    await setUserStatus(uid, status);
    if (u) u.status = status;
    paintAdminUsers();
    alert(`Ho gaya, ${word} kar diya ✅`);
  } catch(e){ alert("Nahi hua: " + e.message); }
}

async function adminClearChat(room, name){
  if (!confirm(`${name} ki poori chat delete kar du?\nWapas nahi aayegi.`)) return;
  try {
    const n = await clearChatRoom(room);
    alert(`🗑️ ${name} saaf ho gayi, ${n} message delete hue`);
  } catch(e){ alert("Delete nahi hua: " + e.message); }
}

async function adminSendMail(){
  const to = document.getElementById("mailTo").value.trim();
  const subject = document.getElementById("mailSubject").value.trim();
  const text = document.getElementById("mailText").value.trim();
  if (!to || !subject || !text)
    return alert("Email, title aur baat, teeno likho");
  try {
    await sendSystemMail(to, subject, text);
    alert("✉️ Mail bhej diya system ki taraf se\nTumhara email nahi dikhega use");
    document.getElementById("mailText").value = "";
  } catch(e){ alert("Mail nahi gaya: " + e.message); }
}