// ===== CJR Monster - map.js =====
// Map, chalna, joystick, ghaas me monster, NPC, ghar

let mapState = null;

function enterLand(type, landName){
  sfx("click");
  playMusic(type);
  const theme = LAND_THEME[type];

  // Map ki cheezein, har baar ek jaisi jagah par
  const trees = [], grass = [], houses = [], npcs = [];
  let seed = type.length * 137;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

  for (let i = 0; i < 90; i++)
    trees.push([40 + rnd() * 1520, 40 + rnd() * 1120]);
  for (let i = 0; i < 26; i++)
    grass.push([60 + rnd() * 1400, 60 + rnd() * 1000,
                130 + rnd() * 120, 90 + rnd() * 80]);
  houses.push([250,220],[1250,260],[420,900],[1180,880],[800,180]);
  const npcNames = ["Raju","Priya","Aman","Sneha","Vikram"];
  npcNames.forEach((n, i) => npcs.push({
    name:n, x:300 + i * 260, y:420 + (i % 2) * 320,
    em:["🧑","👧","👦","👩","🧔"][i], dir:1, t:Math.random() * 100
  }));

  mapState = {
    type, landName, theme, running:true,
    x:800, y:650, dir:"down", frame:0, moving:false,
    joy:{ x:0, y:0 }, keys:{}, stepCount:0, lastStep:0,
    trees, grass, houses, npcs, nearNpc:null
  };

  openSub(`
    <div style="position:relative">
      <canvas id="monMap" width="900" height="620"
        style="width:100%;border-radius:18px;display:block;
        background:${theme.ground};touch-action:none"></canvas>
      <div style="position:absolute;top:10px;left:10px;
        background:rgba(0,0,0,.55);color:#fff;padding:8px 14px;
        border-radius:99px;font-weight:800;font-size:14px">
        ${MON_TYPES[type].em} ${landName}</div>
      <div style="position:absolute;top:10px;right:10px;
        background:rgba(0,0,0,.55);color:#fff;padding:8px 14px;
        border-radius:99px;font-weight:800;font-size:14px">
        👾 ${monCount()}/72</div>
      <div id="npcTalk" style="display:none;position:absolute;
        left:12px;right:12px;bottom:12px;background:rgba(11,20,26,.94);
        color:#fff;padding:16px;border-radius:16px"></div>
    </div>
    <div style="display:flex;justify-content:space-between;
      align-items:center;margin-top:14px">
      <div id="joyBase" style="width:132px;height:132px;border-radius:50%;
        background:#1f2c34;position:relative;touch-action:none;flex:none">
        <div id="joyKnob" style="width:56px;height:56px;border-radius:50%;
          background:#00a884;position:absolute;left:38px;top:38px;
          display:flex;align-items:center;justify-content:center;
          font-size:24px">🕹️</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <button class="miniBtn unban" style="padding:14px 20px;font-size:16px"
          onclick="talkNpc()">💬 Baat</button>
        <button class="miniBtn" style="padding:14px 20px;font-size:16px;
          background:#2a3942;color:#fff"
          onclick="openCollection('All')">👾 Monster</button>
        <button class="miniBtn" style="padding:14px 20px;font-size:16px;
          background:#2a3942;color:#fff"
          onclick="openMonster()">🏠 Menu</button>
      </div>
    </div>
    <p style="color:#8696a0;text-align:center;font-size:13px">
      ${theme.zoneEm} wali jagah me ghoomo, monster aayega.
      Computer par teer wale button bhi chalenge.</p>`,
    MON_TYPES[type].em + " " + landName);

  setupJoystick();
  requestAnimationFrame(mapLoop);
}

// ---------- Joystick ----------
function setupJoystick(){
  const base = document.getElementById("joyBase");
  const knob = document.getElementById("joyKnob");
  if (!base) return;
  let active = false;

  const move = e => {
    if (!active || !mapState) return;
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy), max = 42;
    if (dist > max){ dx = dx / dist * max; dy = dy / dist * max; }
    knob.style.left = (38 + dx) + "px";
    knob.style.top = (38 + dy) + "px";
    mapState.joy.x = dx / max;
    mapState.joy.y = dy / max;
  };
  const end = () => {
    active = false;
    knob.style.left = "38px";
    knob.style.top = "38px";
    if (mapState){ mapState.joy.x = 0; mapState.joy.y = 0; }
  };
  base.addEventListener("pointerdown", e => {
    active = true;
    base.setPointerCapture(e.pointerId);
    move(e);
  });
  base.addEventListener("pointermove", move);
  base.addEventListener("pointerup", end);
  base.addEventListener("pointercancel", end);
}

document.addEventListener("keydown", e => {
  if (mapState) mapState.keys[e.key] = true;
});
document.addEventListener("keyup", e => {
  if (mapState) mapState.keys[e.key] = false;
});

// ---------- Map chalna ----------
function mapLoop(){
  const cv = document.getElementById("monMap");
  if (!cv || !mapState || !mapState.running) return;
  const s = mapState, ctx = cv.getContext("2d");

  let dx = s.joy.x, dy = s.joy.y;
  if (s.keys.ArrowLeft || s.keys.a) dx = -1;
  if (s.keys.ArrowRight || s.keys.d) dx = 1;
  if (s.keys.ArrowUp || s.keys.w) dy = -1;
  if (s.keys.ArrowDown || s.keys.s) dy = 1;

  s.moving = Math.abs(dx) > .15 || Math.abs(dy) > .15;
  if (s.moving){
    const speed = 4.2;
    const nx = Math.max(30, Math.min(1570, s.x + dx * speed));
    const ny = Math.max(30, Math.min(1170, s.y + dy * speed));
    const blocked = s.trees.some(t => Math.hypot(t[0]-nx, t[1]-ny) < 34) ||
                    s.houses.some(h => Math.abs(h[0]-nx) < 62 && Math.abs(h[1]-ny) < 52);
    if (!blocked){ s.x = nx; s.y = ny; }
    s.dir = Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? "right" : "left")
      : (dy > 0 ? "down" : "up");
    s.frame += .18;

    // Kadam ki awaaz aur monster aana
    if (Date.now() - s.lastStep > 260){
      s.lastStep = Date.now();
      s.stepCount++;
      const inGrass = s.grass.some(g =>
        s.x > g[0] && s.x < g[0] + g[2] && s.y > g[1] && s.y < g[1] + g[3]);
      sfx(inGrass ? "stepGrass" : "stepPath");
      if (inGrass && Math.random() < .09){
        s.running = false;
        wildEncounter(s.type);
        return;
      }
    }
  }

  // NPC idhar udhar ghoomte hai
  s.npcs.forEach(n => {
    n.t++;
    if (n.t % 140 === 0) n.dir = Math.random() < .5 ? -1 : 1;
    n.x += n.dir * .7;
  });
  s.nearNpc = s.npcs.find(n => Math.hypot(n.x - s.x, n.y - s.y) < 95) || null;

  drawMap(ctx, cv);
  requestAnimationFrame(mapLoop);
}

function drawMap(ctx, cv){
  const s = mapState, th = s.theme;
  const camX = Math.max(0, Math.min(700, s.x - cv.width / 2));
  const camY = Math.max(0, Math.min(580, s.y - cv.height / 2));

  ctx.fillStyle = th.ground;
  ctx.fillRect(0, 0, cv.width, cv.height);

  // Rasta
  ctx.fillStyle = th.path;
  ctx.fillRect(0, 600 - camY, cv.width, 90);
  ctx.fillRect(760 - camX, 0, 90, cv.height);

  // Paani wala hissa
  ctx.fillStyle = th.water;
  ctx.beginPath();
  ctx.ellipse(180 - camX, 1050 - camY, 230, 130, 0, 0, 7);
  ctx.fill();
  ctx.font = "34px serif";
  ctx.fillText("🌊", 150 - camX, 1060 - camY);

  // Ghaas wala hissa jahan monster aata hai
  s.grass.forEach(g => {
    ctx.fillStyle = th.zone;
    ctx.beginPath();
    ctx.roundRect(g[0] - camX, g[1] - camY, g[2], g[3], 22);
    ctx.fill();
    ctx.font = "26px serif";
    for (let i = 0; i < 5; i++)
      ctx.fillText(th.zoneEm,
        g[0] - camX + 12 + (i * 37) % Math.max(40, g[2] - 30),
        g[1] - camY + 32 + (i * 23) % Math.max(30, g[3] - 20));
  });

  // Ghar
  ctx.font = "84px serif";
  ctx.textAlign = "center";
  s.houses.forEach(h => ctx.fillText(th.house, h[0] - camX, h[1] - camY + 30));

  // Ped
  ctx.font = "52px serif";
  s.trees.forEach(t => ctx.fillText(th.tree, t[0] - camX, t[1] - camY + 18));

  // NPC
  s.npcs.forEach(n => {
    ctx.font = "46px serif";
    ctx.fillText(n.em, n.x - camX, n.y - camY + Math.sin(n.t / 9) * 3);
    ctx.font = "bold 15px sans-serif";
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "rgba(0,0,0,.6)";
    ctx.lineWidth = 4;
    ctx.strokeText(n.name, n.x - camX, n.y - camY - 42);
    ctx.fillText(n.name, n.x - camX, n.y - camY - 42);
    if (s.nearNpc === n){
      ctx.font = "28px serif";
      ctx.fillText("💬", n.x - camX + 34, n.y - camY - 46);
    }
  });

  // Main khiladi, chalte hue upar neeche hoga
  const bounce = s.moving ? Math.abs(Math.sin(s.frame)) * 7 : 0;
  ctx.fillStyle = "rgba(0,0,0,.28)";
  ctx.beginPath();
  ctx.ellipse(s.x - camX, s.y - camY + 8, 24, 8, 0, 0, 7);
  ctx.fill();
  ctx.font = "54px serif";
  ctx.fillText("🧢", s.x - camX, s.y - camY - 34 - bounce);
  ctx.font = "44px serif";
  ctx.fillText("🚶", s.x - camX, s.y - camY - bounce);
  const main = mainMonster();
  ctx.font = "34px serif";
  ctx.fillText(main.em, s.x - camX - 42, s.y - camY + 4 - bounce / 2);
  ctx.textAlign = "left";
}

// ---------- NPC se baat ----------
function talkNpc(){
  const s = mapState;
  const box = document.getElementById("npcTalk");
  if (!s || !box) return;
  if (!s.nearNpc){
    showToast("💬 Paas me koi nahi, kisi ke paas jao");
    return;
  }
  sfx("click");
  const n = s.nearNpc;
  const lines = {
    Raju:"Ghaas me ghoomo bhai, wahi monster aata hai 🌿",
    Priya:"Ball phenkne se pehle monster ko kamzor kar lo, pakadna aasan hoga 🔴",
    Aman:"Type ka dhyaan rakho. Paani aag ko bujhata hai 💧🔥",
    Sneha:"Berry khila do, monster khush hokar ruk jata hai 🫐",
    Vikram:"Mujhse ladna hai? Jeetoge toh coin milega 🪙"
  };
  box.style.display = "block";
  box.innerHTML = `
    <b style="font-size:17px">${n.em} ${n.name}</b>
    <p style="margin:7px 0 13px;line-height:1.5">${lines[n.name]}</p>
    <div style="display:flex;gap:9px">
      <button class="miniBtn unban" style="flex:1;padding:13px"
        onclick="npcBattle('${n.name}')">⚔️ Ladai karo</button>
      <button class="miniBtn" style="flex:1;padding:13px;
        background:#2a3942;color:#fff"
        onclick="document.getElementById('npcTalk').style.display='none'">
        👋 Thik hai</button>
    </div>`;
}

function npcBattle(name){
  const pool = MONSTERS.filter(m => m.type === mapState.type);
  const m = pool[Math.floor(Math.random() * pool.length)];
  const main = mainMonster();
  mapState.running = false;
  startBattle({ ...m, lv: Math.max(4, main.lv + 1) }, "npc", name);
}

// ---------- Ghaas me monster aana ----------
function wildEncounter(type){
  sfx("wild");
  const pool = MONSTERS.filter(m => m.type === type);
  // Aam monster zyada, durlabh kam
  const bagPool = [];
  pool.forEach(m => {
    const times = m.rare === 1 ? 6 : m.rare === 2 ? 3 : m.rare === 3 ? 2 : 1;
    for (let i = 0; i < times; i++) bagPool.push(m);
  });
  const m = bagPool[Math.floor(Math.random() * bagPool.length)];
  const main = mainMonster();
  const lv = Math.max(3, main.lv + Math.floor(Math.random() * 5) - 2);
  showToast("❗ Jangli " + m.name + " aa gaya");
  setTimeout(() => startBattle({ ...m, lv }, "wild", null), 450);
}