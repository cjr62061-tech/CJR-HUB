// ===== CJR Monster - friends.js =====
// Friends, Request, Add Friend, Online Battle
// Abhi is phone par, Firebase aane par dusre phone par bhi

function friendsList(){
  return JSON.parse(localStorage.getItem("monFriends") || "[]");
}
function friendsSave(list){
  localStorage.setItem("monFriends", JSON.stringify(list));
}
function friendRequests(){
  return JSON.parse(localStorage.getItem("monRequests") || "[]");
}
function requestsSave(list){
  localStorage.setItem("monRequests", JSON.stringify(list));
}

function openFriends(tab){
  sfx("click");
  playMusic("Menu");
  const friends = friendsList();
  const reqs = friendRequests();

  const tabs = [
    ["friends","👥 Friends" + (friends.length ? " (" + friends.length + ")" : "")],
    ["requests","📩 Request" + (reqs.length ? " (" + reqs.length + ")" : "")],
    ["add","➕ Add Friend"]
  ];

  let body = "";

  if (tab === "friends"){
    body = friends.length ? friends.map((f, i) => {
      const m = MONSTERS.find(x => x.id === f.monsterId) || MONSTERS[0];
      return `<div class="card" style="display:flex;gap:12px;align-items:center">
        <div style="font-size:44px">${m.em}</div>
        <div style="flex:1">
          <b>${f.name}</b>
          <p style="margin:2px;color:#8696a0;font-size:13px">
            ${f.code} • ⭐ Lv ${f.level} • ${m.name} Lv ${f.monsterLv}</p>
        </div>
        <button class="miniBtn unban" style="padding:11px 14px"
          onclick="startFriendBattle(${i})">⚔️ Lado</button>
        <button class="miniBtn ban" style="padding:11px 12px"
          onclick="removeFriend(${i})">✕</button>
      </div>`;
    }).join("")
    : `<div class="card" style="text-align:center;padding:28px">
         <div style="font-size:52px">👥</div>
         <b>Abhi koi dost nahi</b>
         <p style="color:#8696a0">➕ Add Friend par jaake dost ka code daalo</p>
         <button class="bigbtn" onclick="openFriends('add')">
           ➕ Dost jodo</button>
       </div>`;
  }

  if (tab === "requests"){
    body = reqs.length ? reqs.map((r, i) => {
      const m = MONSTERS.find(x => x.id === r.monsterId) || MONSTERS[0];
      return `<div class="card" style="display:flex;gap:12px;align-items:center">
        <div style="font-size:44px">${m.em}</div>
        <div style="flex:1">
          <b>${r.name}</b>
          <p style="margin:2px;color:#8696a0;font-size:13px">
            ${r.code} • ⭐ Lv ${r.level}<br>Dost banna chahta hai</p>
        </div>
        <button class="miniBtn unban" style="padding:11px 14px"
          onclick="acceptRequest(${i})">✅ Ha</button>
        <button class="miniBtn ban" style="padding:11px 14px"
          onclick="rejectRequest(${i})">✕</button>
      </div>`;
    }).join("")
    : `<div class="card" style="text-align:center;padding:28px">
         <div style="font-size:52px">📩</div>
         <b>Koi request nahi aayi</b>
         <p style="color:#8696a0">
           Apna code dost ko bhejo, wo request bhejega</p>
       </div>`;
  }

  if (tab === "add"){
    body = `
      <div class="installCard">
        <p style="margin:0;color:#8696a0">Mera Friend Code</p>
        <h2 style="font-size:34px;letter-spacing:2px;margin:6px">${myCode()}</h2>
        <p style="color:#8696a0;font-size:13px">
          Ye code dost ko bhejo, wo tumhe jodega</p>
        <button class="bigbtn" onclick="shareMyCode()">
          📤 Code dost ko bhejo</button>
      </div>
      <div class="card">
        <b>➕ Dost ka code daalo</b>
        <input id="friendCodeInput" placeholder="CJR-1234"
          style="width:100%;padding:15px;margin:12px 0;border-radius:14px;
          border:1px solid #2a3942;background:#0b141a;color:#fff;
          font-size:19px;text-align:center;letter-spacing:2px;
          text-transform:uppercase;box-sizing:border-box">
        <button class="bigbtn" onclick="sendFriendRequest()">
          📩 Request bhejo</button>
        <p style="color:#8696a0;font-size:12px;text-align:center">
          Code dost ke phone par 👥 Friends me likha hota hai</p>
      </div>`;
  }

  openSub(`
    <div class="emojiBar">
      ${tabs.map(t => `
        <button onclick="openFriends('${t[0]}')"
          style="font-size:14px;padding:10px 15px;
          ${t[0] === tab ? "background:#00a884;color:#06281f;font-weight:800" : ""}">
          ${t[1]}</button>`).join("")}
    </div>
    ${body}`, "👥 Friends");
}

function shareMyCode(){
  sfx("click");
  const text = "👾 CJR Monster me mera Friend Code hai: " + myCode() +
    "\nCJR Hub app kholo, 👾 Monster, 👥 Friends, ➕ Add Friend me ye code daalo";
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else if (navigator.clipboard){
    navigator.clipboard.writeText(myCode());
    showToast("📋 Code copy ho gaya: " + myCode());
  }
}

function sendFriendRequest(){
  const input = document.getElementById("friendCodeInput");
  let code = (input.value || "").trim().toUpperCase();
  if (/^\d{4}$/.test(code)) code = "CJR-" + code;
  if (!/^CJR-\d{4}$/.test(code))
    return alert("Code sahi likho bhai, aisa hota hai: CJR-1234");
  if (code === myCode())
    return alert("Ye toh tumhara apna code hai bhai 😄");
  if (friendsList().some(f => f.code === code))
    return alert("Ye dost pehle se hai 👥");
  if (friendRequests().some(r => r.code === code))
    return alert("Is dost ki request pehle se aayi hui hai 📩");

  sfx("coin");
  // Abhi is phone par dost ban jata hai.
  // Firebase aane par asli request dusre phone par jayegi.
  const seed = +code.slice(4);
  const monster = MONSTERS[seed % MONSTERS.length];
  const list = friendsList();
  list.push({
    code,
    name: "Dost " + code.slice(4),
    level: 3 + seed % 20,
    monsterId: monster.id,
    monsterLv: 5 + seed % 18
  });
  friendsSave(list);
  showToast("✅ " + code + " dost ban gaya");
  openFriends("friends");
}

function acceptRequest(i){
  const reqs = friendRequests();
  const r = reqs.splice(i, 1)[0];
  requestsSave(reqs);
  const list = friendsList();
  list.push(r);
  friendsSave(list);
  sfx("catch");
  showToast("✅ " + r.name + " dost ban gaya");
  openFriends("friends");
}

function rejectRequest(i){
  const reqs = friendRequests();
  const r = reqs.splice(i, 1)[0];
  requestsSave(reqs);
  sfx("escape");
  showToast("✕ " + r.name + " ki request hata di");
  openFriends("requests");
}

function removeFriend(i){
  const list = friendsList();
  const f = list[i];
  if (!confirm(f.name + " ko dost se hatana hai?")) return;
  list.splice(i, 1);
  friendsSave(list);
  showToast("✕ " + f.name + " hat gaya");
  openFriends("friends");
}

// ---------- Online Battle ----------
function openOnlineBattle(){
  sfx("click");
  const friends = friendsList();
  const main = mainMonster();
  openSub(`
    <div class="battleBox">
      <div class="battleMon">${main.em}</div>
      <h2 style="text-align:center;margin:4px;color:#fff">
        ${main.name} Lv ${main.lv}</h2>
      <p style="text-align:center;color:#d7e3ea;margin:0">
        Tumhara main monster ladne ko taiyar hai</p>
    </div>
    ${friends.length
      ? `<p style="color:#8696a0">Kis dost se ladna hai?</p>` +
        friends.map((f, i) => {
          const m = MONSTERS.find(x => x.id === f.monsterId) || MONSTERS[0];
          return `<div class="card" style="display:flex;gap:12px;align-items:center">
            <div style="font-size:46px">${m.em}</div>
            <div style="flex:1">
              <b>${f.name}</b>
              <p style="margin:2px;color:#8696a0;font-size:13px">
                ${m.name} Lv ${f.monsterLv} • ${MON_TYPES[m.type].em} ${m.type}</p>
            </div>
            <button class="miniBtn unban" style="padding:13px 18px"
              onclick="startFriendBattle(${i})">⚔️ Lado</button>
          </div>`;
        }).join("")
      : `<div class="card" style="text-align:center;padding:26px">
           <div style="font-size:52px">👥</div>
           <b>Pehle ek dost jodo</b>
           <p style="color:#8696a0">Dost ka code daalo, phir usse lado</p>
           <button class="bigbtn" onclick="openFriends('add')">
             ➕ Dost jodo</button>
         </div>`}
    <button class="bigbtn alt" onclick="randomBattle()">
      🎲 Anjaan khiladi se lado</button>`,
    "⚔️ Online Battle");
}

function startFriendBattle(i){
  const f = friendsList()[i];
  if (!f) return;
  const m = MONSTERS.find(x => x.id === f.monsterId) || MONSTERS[0];
  startBattle({ ...m, lv: f.monsterLv }, "friend", f.name);
}

function randomBattle(){
  const main = mainMonster();
  const pool = MONSTERS.filter(m => Math.abs(m.rare - main.rare) <= 1);
  const m = pool[Math.floor(Math.random() * pool.length)];
  startBattle(
    { ...m, lv: Math.max(3, main.lv + Math.floor(Math.random() * 5) - 2) },
    "online", "Anjaan Khiladi");
}