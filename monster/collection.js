// ===== CJR Monster - collection.js =====
// My Monsters 72, ek monster ki power, main monster banana

function openCollection(filter){
  sfx("click");
  const caught = monCaught();
  const types = ["All", ...Object.keys(MON_TYPES)];
  const list = MONSTERS.filter(m => filter === "All" || m.type === filter);
  openSub(`
    <div class="card" style="text-align:center">
      <b style="font-size:20px">👾 ${monCount()} of 72 pakde</b>
      <div class="hpBar">
        <div class="hpFill" style="width:${monCount() / 72 * 100}%"></div>
      </div>
      <p style="color:#8696a0;margin:4px 0 0;font-size:13px">
        ${72 - monCount()} monster aur pakadne hai</p>
    </div>

    <div class="emojiBar">
      ${types.map(t => `
        <button onclick="openCollection('${t}')"
          style="font-size:14px;padding:9px 14px;
          ${t === filter ? "background:#00a884;color:#06281f;font-weight:800" : ""}">
          ${t === "All" ? "🌍 All" : MON_TYPES[t].em + " " + t}
        </button>`).join("")}
    </div>

    <div class="monGrid">
      ${list.map(m => {
        const c = caught[m.id];
        const isMain = mainMonster().id === m.id;
        return `<div class="monCard ${c ? "" : "locked"} ${isMain ? "on" : ""}"
          ${c ? `onclick="openMonsterCard(${m.id})"` : ""}>
          <div class="em">${c ? m.em : "❓"}</div>
          <b>${c ? m.name : "???"}</b>
          <span>${MON_TYPES[m.type].em} ${m.type}</span>
          <span>${c
            ? "Lv " + c.lv + " " + "⭐".repeat(m.rare) + (isMain ? "<br>⭐ Main" : "")
            : "🔒 Nahi pakda"}</span>
        </div>`;
      }).join("")}
    </div>`, "👾 My Monsters");
}

// ---------- Ek monster kholo toh ----------
function openMonsterCard(id){
  sfx("click");
  const m = MONSTERS.find(x => x.id === id);
  const c = monCaught()[id] || { lv:1, xp:0 };
  const t = MON_TYPES[m.type];
  const isMain = mainMonster().id === m.id;

  const bar = (label, val, max) => `
    <div style="display:flex;gap:10px;align-items:center;margin:7px 0">
      <b style="width:86px;font-size:13px">${label}</b>
      <div class="hpBar" style="flex:1;margin:0">
        <div class="hpFill" style="width:${Math.min(100, val / max * 100)}%"></div>
      </div>
      <b style="width:38px;text-align:right">${val}</b>
    </div>`;

  openSub(`
    <div class="battleBox"
      style="background:linear-gradient(180deg,${t.color},#111b21)">
      <div class="battleMon">${m.em}</div>
      <h2 style="text-align:center;margin:4px;color:#fff">${m.name}</h2>
      <p style="text-align:center;margin:0">
        <span class="typeTag">${t.em} ${m.type}</span>
        <span class="typeTag">Lv ${c.lv}</span>
        <span class="typeTag">${"⭐".repeat(m.rare)}</span>
        ${isMain ? '<span class="typeTag">⭐ Main</span>' : ""}
      </p>
    </div>

    <div class="card">
      ${bar("❤️ HP", m.hp + c.lv * 3, 220)}
      ${bar("⚔️ Attack", m.atk + c.lv, 90)}
      ${bar("🛡️ Defense", m.def + c.lv, 80)}
      ${bar("💨 Speed", m.spd + c.lv, 80)}
      ${bar("✨ XP", c.xp || 0, 100)}
      <p style="color:#8696a0;font-size:13px;line-height:1.6">
        ${t.em} ${m.type} wala
        ${MON_TYPES[t.strong].em} ${t.strong} par
        <b style="color:#00c9a7">doguna</b> marega.<br>
        ${MON_TYPES[t.weak].em} ${t.weak} se
        <b style="color:#ff8a80">kamzor</b> hai, usse bachna.</p>
    </div>

    <div class="card">
      <b>💪 Powers</b>
      ${m.powers.map((p, i) => `
        <div class="linkRow">
          <span class="em">${t.em}</span>
          <b>${p}</b>
          <span style="color:#ffd279">Power ${20 + i * 18}</span>
        </div>`).join("")}
    </div>

    ${isMain
      ? `<button class="bigbtn alt" disabled>⭐ Yehi main monster hai</button>`
      : `<button class="bigbtn" onclick="setMainMonster(${m.id})">
           ⭐ Ise main monster banao</button>`}
    <button class="bigbtn alt" onclick="openCollection('All')">
      👾 Saare monster dekho</button>`,
    m.em + " " + m.name);
}

function setMainMonster(id){
  localStorage.setItem("mainMonster", id);
  sfx("levelup");
  const m = MONSTERS.find(x => x.id === id);
  showToast("⭐ " + m.name + " main monster ban gaya, ladai me yahi aayega");
  openMonsterCard(id);
}