// ===== CJR Game - fight.js =====
const ELEMENTS = {
  fire:      { em:"🔥", name:"Fire",      color:"#e64a19", beats:"earth" },
  water:     { em:"💧", name:"Water",     color:"#1976d2", beats:"fire" },
  lightning: { em:"⚡", name:"Lightning", color:"#f9a825", beats:"water" },
  earth:     { em:"🌍", name:"Earth",     color:"#558b2f", beats:"lightning" }
};
let fight = null;

function openFight(){
  const saved = localStorage.getItem("myElement") || "fire";
  openSub(`
    <b>Apna element chuno</b>
    <p style="color:#8696a0;font-size:13px;margin:4px 0 0">
    🔥 Fire Earth ko, 🌍 Earth Lightning ko, ⚡ Lightning Water ko,
    💧 Water Fire ko harata hai</p>
    <div class="grid" style="margin-top:12px">
      ${Object.entries(ELEMENTS).map(([id, e]) => `
        <div class="tile charCard ${id === saved ? "on" : ""}"
          id="el-${id}" onclick="pickElement('${id}')"
          style="background:linear-gradient(145deg,${e.color}55,#101a20)">
          <div class="em">${e.em}</div><b>${e.name}</b>
          <span>${ELEMENTS[e.beats].name} par bhari</span>
        </div>`).join("")}
    </div>
    <button class="bigbtn" onclick="startFight()">⚔️ Ladai shuru karo</button>
    <div id="fightArea"></div>`, "⚔️ Element Fight");
}
function pickElement(id){
  localStorage.setItem("myElement", id);
  Object.keys(ELEMENTS).forEach(k =>
    document.getElementById("el-" + k)
      .classList.toggle("on", k === id));
}

function startFight(){
  stopFight();
  const mine = localStorage.getItem("myElement") || "fire";
  const others = Object.keys(ELEMENTS).filter(k => k !== mine);
  const foe = others[Math.floor(Math.random() * others.length)];
  fight = { mine, foe, myHp:100, foeHp:100, myEnergy:50, foeEnergy:50,
    round:1, over:false, busy:false, raf:0,
    myHit:0, foeHit:0, blast:null, shake:0 };
  document.getElementById("fightArea").innerHTML = `
    <canvas id="fightCanvas" class="gameCanvas" height="330"></canvas>
    <div class="scoreBar">
      <div><b id="fightRound">Round 1</b><span>⚔️ Ladai</span></div>
      <div><b id="fightEnergy">⚡ 50</b><span>Tumhari takat</span></div>
    </div>
    <p id="fightMsg" style="text-align:center;color:#ffd279;min-height:24px">
      Hamla chuno 👇</p>
    <div class="grid">
      <button class="bigbtn alt" onclick="fightAttack('normal')">
        👊 Mukka<br><small>10-16 nuksan</small></button>
      <button class="bigbtn" onclick="fightAttack('element')"
        style="background:${ELEMENTS[mine].color};color:#fff">
        ${ELEMENTS[mine].em} ${ELEMENTS[mine].name} hamla
        <br><small>25 takat, 18-30 nuksan</small></button>
      <button class="bigbtn alt" onclick="fightAttack('heal')">
        💚 Ilaj<br><small>20 takat, 18 jaan</small></button>
      <button class="bigbtn alt" onclick="fightAttack('charge')">
        🔋 Takat bharo<br><small>35 takat milegi</small></button>
    </div>`;
  const loop = () => {
    if (!fight) return;
    fight.raf = requestAnimationFrame(loop);
    paintFight();
  };
  loop();
}

function fighter(x, cx, groundY, el, hp, flip, hit, name){
  const bob = Math.sin(Date.now() / 260 + (flip ? 2 : 0)) * 4;
  const push = hit > 0 ? Math.sin(hit * 18) * 9 * (flip ? 1 : -1) : 0;
  const px = cx + push, py = groundY + bob;
  // Parchhai
  x.fillStyle = "#00000044";
  x.beginPath(); x.ellipse(cx, groundY + 62, 42, 10, 0, 0, 7); x.fill();
  // Pair
  x.strokeStyle = "#263238"; x.lineWidth = 14; x.lineCap = "round";
  x.beginPath();
  x.moveTo(px, py + 18); x.lineTo(px - 20, py + 58);
  x.moveTo(px, py + 18); x.lineTo(px + 22, py + 58);
  x.stroke();
  // Sharir, element ke rang ka
  const g = x.createLinearGradient(px, py - 55, px, py + 25);
  g.addColorStop(0, el.color); g.addColorStop(1, "#102027");
  x.fillStyle = g;
  x.beginPath(); x.roundRect(px - 27, py - 52, 54, 76, 18); x.fill();
  x.strokeStyle = "#ffffff55"; x.lineWidth = 2; x.stroke();
  // Baahen, ladne wali mudra
  const dir = flip ? -1 : 1;
  x.strokeStyle = el.color; x.lineWidth = 13;
  x.beginPath();
  x.moveTo(px + dir * 20, py - 38);
  x.lineTo(px + dir * 52, py - 22 + Math.sin(Date.now() / 200) * 4);
  x.moveTo(px - dir * 20, py - 38);
  x.lineTo(px - dir * 38, py - 6);
  x.stroke();
  // Mutthi par element ki chamak
  x.fillStyle = el.color;
  x.beginPath();
  x.arc(px + dir * 56, py - 22 + Math.sin(Date.now() / 200) * 4,
    13 + Math.sin(Date.now() / 120) * 3, 0, 7);
  x.fill();
  x.font = "20px sans-serif"; x.textAlign = "center";
  x.fillText(el.em, px + dir * 56,
    py - 15 + Math.sin(Date.now() / 200) * 4);
  // Sir
  x.fillStyle = "#ffcc99";
  x.beginPath(); x.arc(px, py - 74, 23, 0, 7); x.fill();
  x.fillStyle = el.color;
  x.beginPath(); x.arc(px, py - 82, 24, Math.PI, 0); x.fill();
  x.fillRect(px - 24, py - 84, 48, 7);
  // Aankhen, gusse wali
  x.fillStyle = "#111";
  x.beginPath();
  x.arc(px + dir * 8, py - 72, 3, 0, 7);
  x.arc(px - dir * 6, py - 72, 3, 0, 7);
  x.fill();
  // Naam aur jaan wali patti
  const barW = 118, bx = cx - barW / 2, by = groundY - 148;
  x.fillStyle = "#fff"; x.font = "bold 15px sans-serif";
  x.fillText(`${el.em} ${name}`, cx, by - 8);
  x.fillStyle = "#00000088";
  x.beginPath(); x.roundRect(bx, by, barW, 15, 8); x.fill();
  x.fillStyle = hp > 50 ? "#00c853" : hp > 25 ? "#ffb300" : "#e53935";
  if (hp > 0){
    x.beginPath();
    x.roundRect(bx + 2, by + 2, (barW - 4) * hp / 100, 11, 6); x.fill();
  }
  x.fillStyle = "#fff"; x.font = "bold 11px sans-serif";
  x.fillText(Math.max(0, Math.round(hp)) + " / 100", cx, by + 12);
  if (hit > 0){
    x.font = "34px sans-serif";
    x.fillText("💥", px, py - 60);
  }
}

function paintFight(){
  const c = document.getElementById("fightCanvas");
  if (!c || !fight) return;
  c.width = c.clientWidth * 2; c.height = 660;
  const x = c.getContext("2d");
  x.scale(2, 2);
  const W = c.clientWidth, H = 330;
  if (fight.shake > 0){
    x.translate((Math.random() - .5) * fight.shake * 14,
      (Math.random() - .5) * fight.shake * 10);
    fight.shake = Math.max(0, fight.shake - .06);
  }
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1a0533"); sky.addColorStop(.6, "#4a148c");
  sky.addColorStop(.61, "#263238"); sky.addColorStop(1, "#10181c");
  x.fillStyle = sky; x.fillRect(-20, -20, W + 40, H + 40);
  x.fillStyle = "#fff8e1";
  x.beginPath(); x.arc(W - 52, 48, 24, 0, 7); x.fill();
  x.fillStyle = "#ffffffaa";
  for (let i = 0; i < 36; i++)
    x.fillRect((i * 67) % W, (i * 41) % 150, 2, 2);
  // Akhada
  x.fillStyle = "#37474f";
  x.beginPath(); x.ellipse(W / 2, H - 42, W * .46, 46, 0, 0, 7); x.fill();
  x.strokeStyle = "#ffd600"; x.lineWidth = 3; x.stroke();
  x.font = "30px sans-serif"; x.textAlign = "center";
  x.fillText("⚔️", W / 2, H - 34);

  if (fight.myHit > 0) fight.myHit -= .04;
  if (fight.foeHit > 0) fight.foeHit -= .04;
  fighter(x, W * .24, H - 105, ELEMENTS[fight.mine],
    fight.myHp, false, fight.myHit, myProfile.name || "Tum");
  fighter(x, W * .76, H - 105, ELEMENTS[fight.foe],
    fight.foeHp, true, fight.foeHit, ELEMENTS[fight.foe].name + " wala");

  // Hamle ki goli
  if (fight.blast){
    const b = fight.blast;
    b.t += .045;
    const fromX = b.fromMe ? W * .24 + 56 : W * .76 - 56;
    const toX = b.fromMe ? W * .76 - 30 : W * .24 + 30;
    const bx = fromX + (toX - fromX) * b.t;
    const by = H - 150 - Math.sin(b.t * Math.PI) * 42;
    x.fillStyle = b.color;
    x.beginPath(); x.arc(bx, by, 17, 0, 7); x.fill();
    x.font = "24px sans-serif";
    x.fillText(b.em, bx, by + 8);
    if (b.t >= 1) fight.blast = null;
  }
  if (fight.over){
    x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff"; x.font = "bold 36px sans-serif";
    x.fillText(fight.myHp > 0 ? "🏆 Jeet gaye!" : "😢 Haar gaye",
      W / 2, H / 2);
  }
}

function damageCalc(attacker, defender, base){
  let dmg = base;
  let note = "";
  if (ELEMENTS[attacker].beats === defender){
    dmg = Math.round(dmg * 1.6);
    note = " 💥 Bhaari pada!";
  } else if (ELEMENTS[defender].beats === attacker){
    dmg = Math.round(dmg * .6);
    note = " 🛡️ Kam laga";
  }
  return { dmg, note };
}
function fightMsg(t){
  const el = document.getElementById("fightMsg");
  if (el) el.textContent = t;
  const r = document.getElementById("fightRound");
  if (r) r.textContent = "Round " + fight.round;
  const e = document.getElementById("fightEnergy");
  if (e) e.textContent = "⚡ " + Math.round(fight.myEnergy);
}
function endFight(){
  fight.over = true;
  if (fight.myHp > 0){
    fightMsg("🏆 Jeet gaye! Coin mile");
    saveScore("Element Fight", 60 + Math.round(fight.myHp));
  } else fightMsg("😢 Haar gaye, phir try karo");
}
function fightAttack(kind){
  if (!fight || fight.over || fight.busy) return;
  const meEl = ELEMENTS[fight.mine];
  if (kind === "element" && fight.myEnergy < 25)
    return fightMsg("⚡ Takat kam hai, pehle takat bharo");
  if (kind === "heal" && fight.myEnergy < 20)
    return fightMsg("⚡ Takat kam hai, pehle takat bharo");
  fight.busy = true;

  if (kind === "normal"){
    const dmg = 10 + Math.floor(Math.random() * 7);
    fight.foeHp -= dmg; fight.foeHit = 1; fight.shake = .5;
    fight.blast = { fromMe:true, t:0, em:"👊", color:"#ffffff" };
    fightMsg(`👊 Mukka mara, ${dmg} nuksan`);
  } else if (kind === "element"){
    fight.myEnergy -= 25;
    const base = 18 + Math.floor(Math.random() * 13);
    const { dmg, note } = damageCalc(fight.mine, fight.foe, base);
    fight.foeHp -= dmg; fight.foeHit = 1; fight.shake = 1;
    fight.blast = { fromMe:true, t:0, em:meEl.em, color:meEl.color };
    fightMsg(`${meEl.em} ${meEl.name} hamla, ${dmg} nuksan${note}`);
  } else if (kind === "heal"){
    fight.myEnergy -= 20;
    fight.myHp = Math.min(100, fight.myHp + 18);
    fightMsg("💚 Ilaj kiya, 18 jaan badhi");
  } else {
    fight.myEnergy = Math.min(100, fight.myEnergy + 35);
    fightMsg("🔋 Takat bhari, ab bada hamla karo");
  }
  fight.myEnergy = Math.min(100, fight.myEnergy + 6);
  if (fight.foeHp <= 0){ fight.foeHp = 0; fight.busy = false; return endFight(); }

  setTimeout(() => {
    if (!fight || fight.over) return;
    foeTurn();
    fight.round++;
    fight.busy = false;
    if (fight.myHp <= 0){ fight.myHp = 0; endFight(); }
    else fightMsg(document.getElementById("fightMsg").textContent);
  }, 950);
}
function foeTurn(){
  const foeEl = ELEMENTS[fight.foe];
  fight.foeEnergy = Math.min(100, fight.foeEnergy + 8);
  const roll = Math.random();
  if (fight.foeHp < 32 && fight.foeEnergy >= 20 && roll < .45){
    fight.foeEnergy -= 20;
    fight.foeHp = Math.min(100, fight.foeHp + 18);
    fightMsg(`💚 Dushman ne ilaj kiya, jaan badhi`);
    return;
  }
  if (fight.foeEnergy >= 25 && roll < .75){
    fight.foeEnergy -= 25;
    const base = 16 + Math.floor(Math.random() * 12);
    const { dmg, note } = damageCalc(fight.foe, fight.mine, base);
    fight.myHp -= dmg; fight.myHit = 1; fight.shake = 1;
    fight.blast = { fromMe:false, t:0, em:foeEl.em, color:foeEl.color };
    fightMsg(`${foeEl.em} Dushman ka ${foeEl.name} hamla, ${dmg} nuksan${note}`);
    return;
  }
  if (roll < .88){
    const dmg = 9 + Math.floor(Math.random() * 7);
    fight.myHp -= dmg; fight.myHit = 1; fight.shake = .5;
    fight.blast = { fromMe:false, t:0, em:"👊", color:"#ffffff" };
    fightMsg(`👊 Dushman ne mukka mara, ${dmg} nuksan`);
    return;
  }
  fight.foeEnergy = Math.min(100, fight.foeEnergy + 35);
  fightMsg("🔋 Dushman takat bhar raha hai, mauka hai!");
}
function stopFight(){
  if (!fight) return;
  cancelAnimationFrame(fight.raf);
  fight = null;
}