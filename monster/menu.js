// ===== CJR Monster - menu.js =====
// Menu, Land chunna, Bag, Shop

function openMonster(){
  initAudio();
  sfx("click");
  playMusic("Menu");
  if (window.mapState) mapState.running = false;
  const main = mainMonster();
  openSub(`
    <div class="installCard">
      <div style="font-size:64px">👾</div>
      <h2>CJR Monster</h2>
      <p>👾 ${monCount()} of 72 pakde &nbsp;•&nbsp; 🪙 ${coins()} coin<br>
      Mera code: <b>${myCode()}</b></p>
    </div>
    <div class="grid">
      <div class="tile" onclick="openLands()">
        <div class="em">🗺️</div><b>Play Map</b><span>Land chuno, ghoomo</span>
      </div>
      <div class="tile" onclick="openOnlineBattle()">
        <div class="em">⚔️</div><b>Online Battle</b><span>Dost se lado</span>
      </div>
      <div class="tile" onclick="openCollection('All')">
        <div class="em">👾</div><b>My Monsters</b><span>${monCount()} of 72</span>
      </div>
      <div class="tile" onclick="openFriends('friends')">
        <div class="em">👥</div><b>Friends</b><span>Dost, request, code</span>
      </div>
      <div class="tile" onclick="openBag()">
        <div class="em">🎒</div><b>Bag</b><span>Ball, potion</span>
      </div>
      <div class="tile" onclick="openShop()">
        <div class="em">🛒</div><b>Shop</b><span>Coin se kharido</span>
      </div>
      <div class="tile" onclick="toggleSound();openMonster()">
        <div class="em">${soundOn ? "🔊" : "🔇"}</div>
        <b>Sound</b><span>${soundOn ? "Chalu hai" : "Band hai"}</span>
      </div>
      <div class="tile" onclick="openMonsterCard(${main.id})">
        <div class="em">${main.em}</div>
        <b>${main.name}</b><span>Main monster Lv ${main.lv}</span>
      </div>
    </div>`, "👾 CJR Monster");
}

// ---------- Land chunna ----------
function openLands(){
  sfx("click");
  const lv = Math.floor(xp() / 100) + 1;
  openSub(`
    <p style="color:#8696a0">
      Tumhara level ⭐ ${lv}. Level badhega toh nayi Land khulegi.</p>
    ${LANDS.map(l => {
      const open = lv >= l[3];
      return `<div class="card" style="display:flex;gap:14px;align-items:center;
        background:linear-gradient(145deg,${l[4]},#111b21);${open ? "" : "opacity:.55"}"
        ${open ? `onclick="enterLand('${l[2]}','${l[1]}')"` : ""}>
        <div style="font-size:52px">${open ? l[0] : "🔒"}</div>
        <div style="flex:1">
          <b style="font-size:19px">${l[1]}</b>
          <p style="margin:3px 0;color:#d7e3ea;font-size:13px">
          ${open
            ? MON_TYPES[l[2]].em + " " + l[2] + " monster milenge, ghaas me ghoomo"
            : "Level " + l[3] + " par khulega"}</p>
        </div>
        <b style="font-size:22px">${open ? "›" : "🔒"}</b>
      </div>`;
    }).join("")}`, "🗺️ Map World");
}

// ---------- Bag ----------
function openBag(){
  sfx("click");
  const b = bag();
  openSub(`
    <div class="grid">
      ${[["🔴","Ball",b.ball,"Monster pakadne ke liye"],
         ["🔵","Great Ball",b.greatBall,"Pakadna zyada aasan"],
         ["🧪","Potion",b.potion,"HP bharne ke liye"],
         ["🫐","Berry",b.berry,"Monster ko khush karne ke liye"]]
        .map(x => `<div class="tile">
          <div class="em">${x[0]}</div>
          <b>${x[1]}</b>
          <span>${x[2]} hai<br>${x[3]}</span>
        </div>`).join("")}
    </div>
    <button class="bigbtn" onclick="openShop()">🛒 Shop se aur kharido</button>`,
    "🎒 Bag");
}

// ---------- Shop ----------
function openShop(){
  sfx("click");
  const items = [
    ["ball","🔴","Ball",20,"Monster pakadne ke liye"],
    ["greatBall","🔵","Great Ball",60,"Pakadna zyada aasan"],
    ["potion","🧪","Potion",30,"HP bharne ke liye"],
    ["berry","🫐","Berry",15,"Monster ko khush karne ke liye"]
  ];
  openSub(`
    <div class="card" style="text-align:center">
      <b style="font-size:19px">🪙 ${coins()} coin hai</b>
      <p style="color:#8696a0;margin:4px 0 0;font-size:13px">
        Ladai jeeto, monster pakdo, coin kamao</p>
    </div>
    ${items.map(i => `
      <div class="card" style="display:flex;gap:12px;align-items:center">
        <div style="font-size:42px">${i[1]}</div>
        <div style="flex:1">
          <b>${i[2]}</b>
          <p style="margin:2px;color:#8696a0;font-size:13px">
            ${i[4]}<br>🪙 ${i[3]} coin</p>
        </div>
        <button class="miniBtn unban" style="padding:12px 16px"
          onclick="buyItem('${i[0]}',${i[3]})">Kharido</button>
      </div>`).join("")}`,
    "🛒 Shop");
}

function buyItem(key, price){
  if (coins() < price)
    return alert("Coin kam hai bhai 🪙 Game khelo, coin kamao");
  localStorage.setItem("coins", coins() - price);
  paintTop();
  sfx("coin");
  const b = bag();
  b[key] = (b[key] || 0) + 1;
  bagSave(b);
  showToast("✅ Kharid liya, Bag me gaya");
  openShop();
}