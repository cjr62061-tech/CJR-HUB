// ===== CJR Monster - friends.js =====
// Asli dost Firebase se: request dusre phone par jayegi

let monFriendsCache = [];
let monRequestsCache = [];
let monWatchStarted = false;
let monFriendsTab = "friends";

function startMonsterWatch(){
  if (monWatchStarted) return;
  monWatchStarted = true;
  // Mera code Firebase par rakho, taaki dost dhundh sake
  if (window.publishMonsterProfile)
    publishMonsterProfile(myCode(), mainMonster());
  if (window.watchMonsterRequests)
    watchMonsterRequests(list => {
      const before = monRequestsCache.length;
      monRequestsCache = list;
      if (list.length > before)
        showToast("📩 " + list[list.length-1].fromName +
          " ne dost ki request bheji");
      if (document.getElementById("monFriendsBody"))
        drawFriendsBody();
    });
  if (window.watchMonsterFriends)
    watchMonsterFriends(async list => {
      // Har dost ka monster aur level taza lao
      monFriendsCache = await Promise.all(list.map(async f => {
        const u = window.getMonsterUser
          ? await getMonsterUser(f.uid).catch(() => null) : null;
        return { ...f,
          name: (u && u.name) || f.name,
          pic: (u && u.pic) || "",
          level: (u && u.level) || 1,
          monsterId: (u && u.monsterId) || 1,
          monsterLv: (u && u.monsterLv) || 5 };
      }));
      if (document.getElementById("monFriendsBody"))
        drawFriendsBody();
    });
}

function openFriends(tab){
  sfx("click");
  playMusic("Menu");
  startMonsterWatch();
  monFriendsTab = tab || "friends";
  openSub(`<div id="monFriendsBody"></div>`, "👥 Friends");
  drawFriendsBody();
}

function drawFriendsBody(){
  const box = document.getElementById("monFriendsBody");
  if (!box) return;
  const tab = monFriendsTab;
  const tabs = [
    ["friends","👥 Friends" +
      (monFriendsCache.length ? " ("+monFriendsCache.length+")" : "")],
    ["requests","📩 Request" +
      (monRequestsCache.length ? " ("+monRequestsCache.length+")" : "")],
    ["add","➕ Add Friend"]
  ];
  let body = "";

  if (tab === "friends"){
    body = monFriendsCache.length
      ? monFriendsCache.map((f,i) => {
          const m = MONSTERS.find(x => x.id === f.monsterId) || MONSTERS[0];
          return `<div class="card" style="display:flex;gap:12px;align-items:center">
            ${f.pic ? `<img src="${esc(f.pic)}"
              style="width:52px;height:52px;border-radius:50%;object-fit:cover">`
              : `<div style="font-size:44px">${m.em}</div>`}
            <div style="flex:1">
              <b>${esc(f.name)}</b>
              <p style="margin:2px;color:#8696a0;font-size:13px">
                ${f.code || ""} • ⭐ Lv ${f.level}<br>
                ${m.em} ${m.name} Lv ${f.monsterLv}</p>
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
           <button class="bigbtn" onclick="openFriends('add')">➕ Dost jodo</button>
         </div>`;
  }

  if (tab === "requests"){
    body = monRequestsCache.length
      ? monRequestsCache.map((r,i) => `
          <div class="card" style="display:flex;gap:12px;align-items:center">
            ${r.fromPic ? `<img src="${esc(r.fromPic)}"
              style="width:52px;height:52px;border-radius:50%;object-fit:cover">`
              : `<div style="font-size:44px">👤</div>`}
            <div style="flex:1">
              <b>${esc(r.fromName || "Dost")}</b>
              <p style="margin:2px;color:#8696a0;font-size:13px">
                ${r.fromCode || ""}<br>Dost banna chahta hai</p>
            </div>
            <button class="miniBtn unban" style="padding:11px 14px"
              onclick="acceptRequest(${i})">✅ Ha</button>
            <button class="miniBtn ban" style="padding:11px 14px"
              onclick="rejectRequest(${i})">✕</button>
          </div>`).join("")
      : `<div class="card" style="text-align:center;padding:28px">
           <div style="font-size:52px">📩</div>
           <b>Koi request nahi aayi</b>
           <p style="color:#8696a0">Apna code dost ko bhejo, wo request bhejega</p>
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
        <button class="bigbtn" id="sendReqBtn"
          onclick="sendFriendRequest()">📩 Request bhejo</button>
        <p style="color:#8696a0;font-size:12px;text-align:center">
          Dost ko pehle ek baar 👾 Monster kholna padega,
          tabhi uska code milega</p>
      </div>`;
  }

  box.innerHTML = `
    <div class="emojiBar">
      ${tabs.map(t => `<button onclick="openFriends('${t[0]}')"
        style="font-size:14px;padding:10px 15px;
        ${t[0]===tab ? "background:#00a884;color:#06281f;font-weight:800" : ""}">
        ${t[1]}</button>`).join("")}
    </div>${body}`;
}

function shareMyCode(){
  sfx("click");
  const text = "👾 CJR Monster me mera Friend Code hai: " + myCode() +
    "\nCJR Hub kholo, 👾 Monster, 👥 Friends, ➕ Add Friend me ye code daalo";
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else if (navigator.clipboard){
    navigator.clipboard.writeText(myCode());
    showToast("📋 Code copy ho gaya: " + myCode());
  }
}

async function sendFriendRequest(){
  const input = document.getElementById("friendCodeInput");
  let code = (input.value || "").trim().toUpperCase();
  if (/^\d{4}$/.test(code)) code = "CJR-" + code;
  if (!/^CJR-\d{4}$/.test(code))
    return alert("Code sahi likho bhai, aisa hota hai: CJR-1234");
  if (code === myCode())
    return alert("Ye toh tumhara apna code hai bhai 😄");
  if (monFriendsCache.some(f => f.code === code))
    return alert("Ye dost pehle se hai 👥");
  if (!window.findUserByCode)
    return alert("Internet nahi hai bhai, phir koshish karo");

  const btn = document.getElementById("sendReqBtn");
  btn.disabled = true;
  btn.textContent = "🔎 Dost dhundh raha hu...";
  try {
    const user = await findUserByCode(code);
    if (!user){
      btn.disabled = false;
      btn.textContent = "📩 Request bhejo";
      return alert("Ye code nahi mila 😕\nDost ko bolo ek baar " +
        "👾 Monster khole, phir code bheje");
    }
    const status = await sendMonsterRequest(user.uid, code);
    sfx("coin");
    if (status === "accepted")
      showToast("✅ " + (user.name || "Dost") + " pehle se dost hai");
    else
      showToast("📩 " + (user.name || "Dost") +
        " ko request chali gayi, wo ha karega toh dost banega");
    openFriends("friends");
  } catch(e){
    btn.disabled = false;
    btn.textContent = "📩 Request bhejo";
    alert("Request nahi gayi bhai 😕 Internet dekh lo");
  }
}

async function acceptRequest(i){
  const r = monRequestsCache[i];
  if (!r) return;
  try {
    await respondMonsterRequest(r.id, true);
    sfx("catch");
    showToast("✅ " + (r.fromName || "Dost") + " dost ban gaya");
    openFriends("friends");
  } catch(e){ alert("Nahi hua bhai, internet dekh lo"); }
}

async function rejectRequest(i){
  const r = monRequestsCache[i];
  if (!r) return;
  try {
    await respondMonsterRequest(r.id, false);
    sfx("escape");
    showToast("✕ Request hata di");
  } catch(e){ alert("Nahi hua bhai, internet dekh lo"); }
}

async function removeFriend(i){
  const f = monFriendsCache[i];
  if (!f || !confirm(f.name + " ko dost se hatana hai?")) return;
  try {
    await removeMonsterFriend(f.reqId);
    showToast("✕ " + f.name + " hat gaya");
  } catch(e){ alert("Nahi hua bhai, internet dekh lo"); }
}

// ---------- Online Battle ----------
function openOnlineBattle(){
  sfx("click");
  startMonsterWatch();
  const main = mainMonster();
  openSub(`
    <div class="battleBox">
      <div class="battleMon">${main.em}</div>
      <h2 style="text-align:center;margin:4px;color:#fff">
        ${main.name} Lv ${main.lv}</h2>
      <p style="text-align:center;color:#d7e3ea;margin:0">
        Tumhara main monster ladne ko taiyar hai</p>
    </div>
    <div id="battleInvite"></div>
    ${monFriendsCache.length
      ? `<p style="color:#8696a0">Kis dost se ladna hai?
           Dost ko bhi yehi panna kholna hoga.</p>` +
        monFriendsCache.map((f,i) => {
          const m = MONSTERS.find(x => x.id === f.monsterId) || MONSTERS[0];
          return `<div class="card" style="display:flex;gap:12px;align-items:center">
            <div style="font-size:46px">${m.em}</div>
            <div style="flex:1">
              <b>${esc(f.name)}</b>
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
           <button class="bigbtn" onclick="openFriends('add')">➕ Dost jodo</button>
         </div>`}
    <button class="bigbtn alt" onclick="randomBattle()">
      🎲 Anjaan khiladi se lado</button>`,
    "⚔️ Online Battle");
  checkBattleInvites();
}

// Dost ne ladai bulayi hai kya, ye dekho
let inviteWatchers = [];
function checkBattleInvites(){
  inviteWatchers.forEach(u => u());
  inviteWatchers = [];
  if (!window.watchMonsterBattle) return;
  monFriendsCache.forEach(f => {
    if (!f.code) return;
    const id = battleIdFor(f.code);
    inviteWatchers.push(watchMonsterBattle(id, data => {
      const box = document.getElementById("battleInvite");
      if (!box || !data) return;
      if (data.status === "waiting" && data.guestCode === myCode()){
        sfx("wild");
        box.innerHTML = `
          <div class="card" style="background:#00a884;color:#06281f">
            <b style="font-size:18px">⚔️ ${esc(data.hostName)}
              ladna chahta hai!</b>
            <p style="margin:5px 0 12px">
              Uska monster: ${data.hostMonsterEm}
              ${data.hostMonsterName} Lv ${data.hostMonsterLv}</p>
            <button class="bigbtn" style="background:#06281f;color:#fff"
              onclick="joinFriendBattle('${f.code}')">
              ⚔️ Ladai me aao</button>
          </div>`;
      }
    }));
  });
}

function battleIdFor(friendCode){
  return [myCode(), friendCode].sort().join("_");
}

async function startFriendBattle(i){
  const f = monFriendsCache[i];
  if (!f) return;
  const m = MONSTERS.find(x => x.id === f.monsterId) || MONSTERS[0];
  const main = mainMonster();
  const id = battleIdFor(f.code);
  try {
    await createMonsterBattle(id, {
      status: "waiting",
      guestCode: f.code,
      guestName: f.name,
      hostCode: myCode(),
      hostMonsterId: main.id, hostMonsterLv: main.lv,
      hostMonsterName: main.name, hostMonsterEm: main.em,
      guestMonsterId: m.id, guestMonsterLv: f.monsterLv,
      turn: "host", seq: 0, lastMove: null,
      hostHp: battleStats(main).maxHp,
      guestHp: battleStats({ ...m, lv: f.monsterLv }).maxHp
    });
  } catch(e){
    return alert("Ladai nahi bani bhai, internet dekh lo");
  }
  startOnlineBattle(id, "host", { ...m, lv: f.monsterLv }, f.name);
}

async function joinFriendBattle(friendCode){
  const id = battleIdFor(friendCode);
  const main = mainMonster();
  // Dost ka monster dabbe se aayega, watch wala pehla jawab dega
  const un = watchMonsterBattle(id, async data => {
    if (!data) return;
    un();
    const m = MONSTERS.find(x => x.id === data.hostMonsterId) || MONSTERS[0];
    await updateMonsterBattle(id, {
      status: "playing",
      guestMonsterId: main.id, guestMonsterLv: main.lv,
      guestHp: battleStats(main).maxHp
    }).catch(() => {});
    startOnlineBattle(id, "guest",
      { ...m, lv: data.hostMonsterLv }, data.hostName);
  });
}

function randomBattle(){
  const main = mainMonster();
  const pool = MONSTERS.filter(m => Math.abs(m.rare - main.rare) <= 1);
  const m = pool[Math.floor(Math.random() * pool.length)];
  startBattle(
    { ...m, lv: Math.max(3, main.lv + Math.floor(Math.random() * 5) - 2) },
    "online", "Anjaan Khiladi");
}