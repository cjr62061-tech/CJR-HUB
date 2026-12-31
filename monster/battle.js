// ===== CJR Monster - battle.js =====
// Ladai, power, ball phenkna, pakadna, jeet haar

let battle = null;

function battleStats(m){
  return {
    maxHp: m.hp + m.lv * 3,
    atk: m.atk + m.lv,
    def: m.def + m.lv,
    spd: m.spd + m.lv
  };
}

function startBattle(enemy, mode, foeName){
  // mode: wild = jangli, npc, friend, online
  const mine = mainMonster();
  battle = {
    mine, enemy, mode, foeName,
    myHp: battleStats(mine).maxHp,
    foeHp: battleStats(enemy).maxHp,
    busy: false,
    berry: 0,
    log: mode === "wild"
      ? "❗ Jangli " + enemy.name + " Lv " + enemy.lv + " aa gaya!"
      : "⚔️ " + foeName + " ka " + enemy.name + " Lv " + enemy.lv + " saamne hai!"
  };
  playMusic("Battle");
  drawBattle();
}

function hpColor(pct){
  return pct > 50 ? "#00c9a7" : pct > 22 ? "#ffb300" : "#ff5252";
}

function drawBattle(){
  const b = battle;
  const myMax = battleStats(b.mine).maxHp;
  const foeMax = battleStats(b.enemy).maxHp;
  const myPct = Math.max(0, b.myHp / myMax * 100);
  const foePct = Math.max(0, b.foeHp / foeMax * 100);
  const caught = monCaught()[b.enemy.id];
  const bagNow = bag();
  const landType = mapState ? mapState.type : "Earth";
  const theme = LAND_THEME[landType];

  const hpBox = (m, hp, max, pct) => `
    <div style="background:rgba(11,20,26,.88);border-radius:14px;
      padding:11px 14px;min-width:190px">
      <div style="display:flex;justify-content:space-between;gap:14px">
        <b style="color:#fff">${m.name}</b>
        <span style="color:#ffd279;font-weight:800">Lv ${m.lv}</span>
      </div>
      <div class="hpBar">
        <div class="hpFill"
          style="width:${pct}%;background:${hpColor(pct)}"></div>
      </div>
      <div style="color:#d7e3ea;font-size:12px;text-align:right">
        ${Math.max(0, Math.ceil(hp))} / ${max} HP</div>
    </div>`;

  openSub(`
    <div class="battleBox"
      style="background:linear-gradient(180deg,${theme.water} 0%,
      ${theme.ground} 58%,${theme.zone} 100%)">
      <div style="display:flex;justify-content:space-between;
        align-items:flex-start;gap:10px">
        ${hpBox(b.enemy, b.foeHp, foeMax, foePct)}
        <span class="typeTag">${MON_TYPES[b.enemy.type].em}
          ${b.enemy.type}${caught ? " ✅" : ""}</span>
      </div>
      <div class="battleMon" id="foeMon">${b.enemy.em}</div>
      <div style="display:flex;justify-content:space-between;
        align-items:flex-end;gap:10px">
        <span class="typeTag">${MON_TYPES[b.mine.type].em}
          ${b.mine.type}</span>
        ${hpBox(b.mine, b.myHp, myMax, myPct)}
      </div>
      <div class="battleMon" id="myMon"
        style="font-size:92px;text-align:left;margin:-6px 0 0 18px">
        ${b.mine.em}</div>
    </div>

    <div class="card" id="battleLog"
      style="font-size:16px;line-height:1.5;min-height:52px">
      ${b.log}</div>

    <p style="color:#8696a0;margin:12px 2px 7px">
      <b style="color:#e9edef">💪 Power chuno</b></p>
    <div class="grid" style="grid-template-columns:1fr 1fr">
      ${b.mine.powers.map((p, i) => `
        <button class="powerBtn" onclick="usePower(${i})">
          ${MON_TYPES[b.mine.type].em} ${p}
          <span>Power ${20 + i * 18}</span>
        </button>`).join("")}
    </div>

    <div class="grid" style="grid-template-columns:1fr 1fr 1fr 1fr;
      margin-top:11px">
      <div class="tile" onclick="throwBall('ball')">
        <div class="em">🔴</div><b>Ball</b><span>${bagNow.ball} hai</span>
      </div>
      <div class="tile" onclick="throwBall('greatBall')">
        <div class="em">🔵</div><b>Great</b><span>${bagNow.greatBall} hai</span>
      </div>
      <div class="tile" onclick="usePotion()">
        <div class="em">🧪</div><b>Potion</b><span>${bagNow.potion} hai</span>
      </div>
      <div class="tile" onclick="useBerry()">
        <div class="em">🫐</div><b>Berry</b><span>${bagNow.berry} hai</span>
      </div>
    </div>

    <button class="bigbtn alt" onclick="runAway()">
      ${b.mode === "wild" ? "🏃 Bhaag jao" : "🏳️ Haar maan lo"}</button>`,
    b.mode === "wild" ? "❗ Jangli Monster" : "⚔️ Ladai");
}

function setLog(text){
  battle.log = text;
  const el = document.getElementById("battleLog");
  if (el) el.innerHTML = text;
}

function shake(id){
  const el = document.getElementById(id);
  if (!el) return;
  el.style.transition = "transform .09s";
  [14, -14, 10, -10, 0].forEach((x, i) =>
    setTimeout(() => el.style.transform = "translateX(" + x + "px)", i * 90));
}

// Type ka fayda: doguna ya aadha
function typeBonus(atkType, defType){
  if (MON_TYPES[atkType].strong === defType) return 2;
  if (MON_TYPES[defType].strong === atkType) return .5;
  return 1;
}

function damage(attacker, defender, powerIndex){
  const a = battleStats(attacker), d = battleStats(defender);
  const power = 20 + powerIndex * 18;
  const bonus = typeBonus(attacker.type, defender.type);
  const raw = (a.atk * power / 55) * bonus - d.def * .22;
  const hit = Math.max(3, Math.round(raw * (0.85 + Math.random() * .3)));
  return { hit, bonus };
}

function usePower(i){
  const b = battle;
  if (!b || b.busy) return;
  b.busy = true;
  const powerName = b.mine.powers[i];
  const r = damage(b.mine, b.enemy, i);
  b.foeHp -= r.hit;
  sfx("attack");
  shake("foeMon");
  setLog(MON_TYPES[b.mine.type].em + " <b>" + b.mine.name + "</b> ne <b>" +
    powerName + "</b> mara! " + r.hit + " nuksaan." +
    (r.bonus === 2 ? "<br>🔥 <b>Bahut zor ka laga!</b>" :
     r.bonus === .5 ? "<br>😐 Zyada asar nahi hua." : ""));
  drawBattleSoon(() => {
    if (b.foeHp <= 0) return winBattle();
    enemyTurn();
  });
}

function enemyTurn(){
  const b = battle;
  const i = Math.floor(Math.random() * b.enemy.powers.length);
  const r = damage(b.enemy, b.mine, i);
  b.myHp -= r.hit;
  sfx("hurt");
  shake("myMon");
  setLog(MON_TYPES[b.enemy.type].em + " <b>" + b.enemy.name + "</b> ne <b>" +
    b.enemy.powers[i] + "</b> mara! Tumhe " + r.hit + " nuksaan." +
    (r.bonus === 2 ? "<br>😖 <b>Bahut zor ka laga!</b>" :
     r.bonus === .5 ? "<br>🛡️ Zyada asar nahi hua." : ""));
  drawBattleSoon(() => {
    b.busy = false;
    if (b.myHp <= 0) loseBattle();
    else drawBattle();
  });
}

// HP patti badli hui dikhao, phir aage badho
function drawBattleSoon(next){
  const log = battle.log;
  drawBattle();
  setLog(log);
  setTimeout(next, 950);
}

// ---------- Ball phenkna ----------
function throwBall(kind){
  const b = battle;
  if (!b || b.busy) return;
  if (b.mode !== "wild")
    return alert("Dost ke monster ko nahi pakad sakte bhai 😄");
  const bagNow = bag();
  if (!bagNow[kind])
    return alert(kind === "ball"
      ? "Ball khatam ho gayi 🔴 Shop se kharido"
      : "Great Ball khatam ho gayi 🔵 Shop se kharido");
  bagNow[kind]--;
  bagSave(bagNow);
  b.busy = true;
  sfx("ball");

  const foeMax = battleStats(b.enemy).maxHp;
  const hpPct = Math.max(0, b.foeHp / foeMax);
  // HP kam, berry khilayi, Great Ball = pakadna aasan
  let chance = .18 + (1 - hpPct) * .62 + b.berry * .12;
  if (kind === "greatBall") chance += .22;
  chance -= (b.enemy.rare - 1) * .07;
  chance = Math.max(.06, Math.min(.96, chance));

  const foe = document.getElementById("foeMon");
  if (foe) foe.textContent = kind === "ball" ? "🔴" : "🔵";
  setLog((kind === "ball" ? "🔴" : "🔵") + " Ball phenki... " +
    "ek... do... teen...");

  setTimeout(() => {
    if (Math.random() < chance) catchMonster();
    else {
      sfx("escape");
      setLog("💨 <b>" + b.enemy.name + "</b> ball todkar nikal gaya!" +
        (hpPct > .5 ? "<br>HP aur kam karo, phir phenko." : ""));
      drawBattleSoon(() => { b.busy = false; enemyTurn(); });
    }
  }, 1400);
}

function catchMonster(){
  const b = battle;
  const caught = monCaught();
  const isNew = !caught[b.enemy.id];
  if (isNew) caught[b.enemy.id] = { lv: b.enemy.lv, xp: 0 };
  else caught[b.enemy.id].xp = (caught[b.enemy.id].xp || 0) + 30;
  monSave(caught);
  sfx("catch");
  const coinGain = 15 + b.enemy.rare * 10;
  gainReward(coinGain, 25);
  playMusic(mapState ? mapState.type : "Menu");

  openSub(`
    <div class="installCard">
      <div style="font-size:92px">${b.enemy.em}</div>
      <h2>${isNew ? "🎉 Naya monster pakda!" : "🎉 Pakad liya!"}</h2>
      <p><b style="font-size:20px">${b.enemy.name}</b> Lv ${b.enemy.lv}<br>
      ${MON_TYPES[b.enemy.type].em} ${b.enemy.type} •
      ${"⭐".repeat(b.enemy.rare)}<br>
      👾 ${monCount()} of 72 ho gaye<br>
      🪙 +${coinGain} coin &nbsp; ⭐ +25 XP</p>
    </div>
    <button class="bigbtn" onclick="setMainMonster(${b.enemy.id})">
      ⭐ Ise main monster banao</button>
    <button class="bigbtn alt" onclick="backToMap()">
      🗺️ Map par wapas</button>
    <button class="bigbtn alt" onclick="openCollection('All')">
      👾 My Monsters dekho</button>`,
    "🎉 Pakad liya");
  battle = null;
}

// ---------- Potion aur Berry ----------
function usePotion(){
  const b = battle;
  if (!b || b.busy) return;
  const bagNow = bag();
  if (!bagNow.potion) return alert("Potion khatam 🧪 Shop se kharido");
  const max = battleStats(b.mine).maxHp;
  if (b.myHp >= max) return alert("HP pehle se poora hai ❤️");
  bagNow.potion--;
  bagSave(bagNow);
  b.busy = true;
  b.myHp = Math.min(max, b.myHp + 45);
  sfx("heal");
  setLog("🧪 Potion pilaya, <b>" + b.mine.name + "</b> ka HP badh gaya ❤️");
  drawBattleSoon(() => { b.busy = false; enemyTurn(); });
}

function useBerry(){
  const b = battle;
  if (!b || b.busy) return;
  if (b.mode !== "wild")
    return alert("Berry sirf jangli monster ko khilate hai 🫐");
  const bagNow = bag();
  if (!bagNow.berry) return alert("Berry khatam 🫐 Shop se kharido");
  bagNow.berry--;
  bagSave(bagNow);
  b.busy = true;
  b.berry++;
  sfx("heal");
  setLog("🫐 <b>" + b.enemy.name + "</b> ne berry khayi, khush ho gaya 😋" +
    "<br>Ab ball phenko, pakadna aasan hoga.");
  drawBattleSoon(() => { b.busy = false; drawBattle(); });
}

// ---------- Jeet, haar, bhaagna ----------
function gainReward(coinGain, xpGain){
  localStorage.setItem("coins", coins() + coinGain);
  localStorage.setItem("xp", xp() + xpGain);
  paintTop();
  // Main monster ka level badhna
  const caught = monCaught();
  const main = mainMonster();
  const c = caught[main.id];
  if (c){
    c.xp = (c.xp || 0) + xpGain;
    while (c.xp >= 100){
      c.xp -= 100;
      c.lv++;
      sfx("levelup");
      showToast("⭐ " + main.name + " ka level " + c.lv + " ho gaya!");
    }
    monSave(caught);
  }
}

function winBattle(){
  const b = battle;
  sfx("win");
  const coinGain = b.mode === "wild" ? 10 + b.enemy.rare * 8
                                     : 30 + b.enemy.rare * 15;
  const xpGain = b.mode === "wild" ? 20 : 45;
  gainReward(coinGain, xpGain);
  playMusic(mapState ? mapState.type : "Menu");

  openSub(`
    <div class="installCard">
      <div style="font-size:88px">🏆</div>
      <h2>Jeet gaye bhai!</h2>
      <p>${b.mine.em} <b>${b.mine.name}</b> ne
      ${b.enemy.em} <b>${b.enemy.name}</b> ko haraya<br>
      🪙 +${coinGain} coin &nbsp; ⭐ +${xpGain} XP</p>
    </div>
    ${b.mode === "wild"
      ? `<p style="color:#8696a0;text-align:center">
           Agli baar ball phenkna, pakad bhi loge 🔴</p>` : ""}
    <button class="bigbtn" onclick="backToMap()">🗺️ Map par wapas</button>
    <button class="bigbtn alt" onclick="openMonster()">👾 Menu</button>`,
    "🏆 Jeet");
  battle = null;
}

function loseBattle(){
  const b = battle;
  sfx("lose");
  playMusic("Menu");
  openSub(`
    <div class="installCard">
      <div style="font-size:88px">😵</div>
      <h2>${b.mine.em} ${b.mine.name} gir gaya</h2>
      <p>${b.enemy.em} <b>${b.enemy.name}</b> jeet gaya.<br>
      Koi baat nahi bhai, HP bhar gaya hai.<br>
      Dusra type wala monster leke aao, jeet jaoge.</p>
    </div>
    <button class="bigbtn" onclick="openCollection('All')">
      👾 Dusra monster chuno</button>
    <button class="bigbtn alt" onclick="backToMap()">
      🗺️ Map par wapas</button>`,
    "😵 Haar");
  battle = null;
}

function runAway(){
  const b = battle;
  if (b && b.busy) return;
  sfx("escape");
  showToast(b && b.mode === "wild" ? "🏃 Bhaag gaye" : "🏳️ Haar maan li");
  battle = null;
  backToMap();
}

function backToMap(){
  battle = null;
  if (mapState){
    playMusic(mapState.type);
    enterLand(mapState.type, mapState.landName);
  } else openMonster();
}