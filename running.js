// ===== CJR Game - running.js =====
let run = null;

function openRunning(){
  openSub(`
    <div class="scoreBar">
      <div><b id="runScore">0</b><span>🏃 Doori</span></div>
      <div><b id="runCoins">0</b><span>🪙 Coin</span></div>
      <div><b>${+localStorage.getItem("best_Running") || 0}</b>
        <span>🏆 Sabse zyada</span></div>
    </div>
    <canvas id="runCanvas" class="gameCanvas" height="420"></canvas>
    <p id="runMsg" style="text-align:center;color:#ffd279">
      ⬅️ ➡️ lane badlo, ⬆️ kudo, ⬇️ jhuko. Screen par ungli bhi ghuma sakte ho</p>
    <div class="pad">
      <span></span><button onclick="runMove('jump')">⬆️</button><span></span>
      <button onclick="runMove('left')">⬅️</button>
      <button onclick="runMove('down')">⬇️</button>
      <button onclick="runMove('right')">➡️</button>
    </div>
    <button class="bigbtn" id="runStartBtn" onclick="startRunning()">
      ▶️ Bhaagna shuru karo</button>`, "🏃 Running");
  drawRunScene();
}

function drawRunScene(){
  const c = document.getElementById("runCanvas");
  if (!c) return;
  c.width = c.clientWidth * 2; c.height = 840;
  const x = c.getContext("2d");
  x.scale(2, 2);
  const W = c.clientWidth, H = 420;
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#4fc3f7"); sky.addColorStop(.55, "#b3e5fc");
  sky.addColorStop(.56, "#66bb6a"); sky.addColorStop(1, "#2e7d32");
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  // Suraj aur badal
  x.fillStyle = "#ffeb3b";
  x.beginPath(); x.arc(W - 55, 55, 30, 0, 7); x.fill();
  x.fillStyle = "#ffffffdd";
  [[70,50],[180,80],[W-150,40]].forEach(([cx, cy]) => {
    x.beginPath();
    x.arc(cx, cy, 22, 0, 7); x.arc(cx + 24, cy + 4, 17, 0, 7);
    x.arc(cx - 24, cy + 5, 16, 0, 7); x.fill();
  });
  // Sadak, 3 lane wali, door jaati hui
  const horizon = H * .56, bottom = H;
  const roadTop = W * .16, roadBot = W * .46;
  x.fillStyle = "#37474f";
  x.beginPath();
  x.moveTo(W/2 - roadTop, horizon); x.lineTo(W/2 + roadTop, horizon);
  x.lineTo(W/2 + roadBot, bottom); x.lineTo(W/2 - roadBot, bottom);
  x.fill();
  return { c, x, W, H, horizon, roadTop, roadBot };
}
function laneX(scene, lane, t){
  // t 0 door, 1 paas
  const half = scene.roadTop + (scene.roadBot - scene.roadTop) * t;
  return scene.W / 2 + lane * half * .62;
}
function depthY(scene, t){
  return scene.horizon + (scene.H - scene.horizon) * t * t;
}

function startRunning(){
  stopRunning();
  document.getElementById("runStartBtn").textContent = "🔄 Phir se bhaago";
  document.getElementById("runMsg").textContent = "Bhaago! Rukawat se bacho 🏃";
  run = { lane:0, jumpY:0, vy:0, duck:0, dist:0, coins:0,
    speed:.55, items:[], spawn:0, over:false, raf:0, last:performance.now() };

  const canvas = document.getElementById("runCanvas");
  let touchX = 0, touchY = 0;
  canvas.ontouchstart = e => {
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
  };
  canvas.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 24)
      runMove(dx > 0 ? "right" : "left");
    else if (dy < -24) runMove("jump");
    else if (dy > 24) runMove("down");
  };
  run.keyHandler = e => {
    const map = { ArrowLeft:"left", ArrowRight:"right",
      ArrowUp:"jump", ArrowDown:"down", " ":"jump" };
    if (map[e.key]){ runMove(map[e.key]); e.preventDefault(); }
  };
  window.addEventListener("keydown", run.keyHandler);

  const loop = now => {
    if (!run) return;
    run.raf = requestAnimationFrame(loop);
    const dt = Math.min((now - run.last) / 1000, .05);
    run.last = now;
    if (!run.over){
      run.dist += dt * run.speed * 26;
      run.speed = Math.min(1.5, run.speed + dt * .012);
      run.spawn -= dt;
      if (run.spawn <= 0){
        run.spawn = .75 + Math.random() * .6;
        const lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
        const kind = Math.random();
        if (kind < .38)
          for (let i = 0; i < 4; i++)
            run.items.push({ type:"coin", lane, t:-i * .09 });
        else
          run.items.push({ type: kind < .72 ? "barrier" : "overhead",
            lane, t:0 });
      }
      run.items.forEach(it => it.t += dt * run.speed * .62);
      // Kudna
      if (run.vy || run.jumpY > 0){
        run.jumpY += run.vy * dt;
        run.vy -= 900 * dt;
        if (run.jumpY <= 0){ run.jumpY = 0; run.vy = 0; }
      }
      if (run.duck > 0) run.duck -= dt;
      // Takkar
      run.items = run.items.filter(it => {
        if (it.t > 1.06) return false;
        if (it.t > .93 && it.t < 1.02 && it.lane === run.lane){
          if (it.type === "coin"){
            run.coins++;
            document.getElementById("runCoins").textContent = run.coins;
            return false;
          }
          if (it.type === "barrier" && run.jumpY < 55) endRunning();
          if (it.type === "overhead" && run.duck <= 0) endRunning();
        }
        return true;
      });
      document.getElementById("runScore").textContent =
        Math.floor(run.dist);
    }
    paintRunning();
  };
  run.raf = requestAnimationFrame(loop);
}

function paintRunning(){
  const s = drawRunScene();
  if (!s || !run) return;
  const { x, W, H } = s;
  // Lane ki safed patti, chalti hui
  x.fillStyle = "#ffffffcc";
  [-0.5, 0.5].forEach(off => {
    for (let i = 0; i < 9; i++){
      const t = ((i / 9) + (run.dist * .02) % (1 / 9));
      const y = depthY(s, t), w = 2 + t * 7;
      x.fillRect(laneX(s, off * 1.24, t) - w / 2, y, w, 3 + t * 16);
    }
  });
  // Ped kinare par
  for (let i = 0; i < 7; i++){
    const t = ((i / 7) + (run.dist * .014) % (1 / 7));
    [-1.75, 1.75].forEach(off => {
      const px = laneX(s, off, t), py = depthY(s, t), size = 8 + t * 46;
      x.fillStyle = "#6d4c41";
      x.fillRect(px - size * .07, py - size * .5, size * .14, size * .5);
      x.fillStyle = "#2e7d32";
      x.beginPath(); x.arc(px, py - size * .75, size * .42, 0, 7); x.fill();
    });
  }
  // Coin aur rukawat, door wale pehle
  run.items.slice().sort((a, b) => a.t - b.t).forEach(it => {
    if (it.t < 0) return;
    const px = laneX(s, it.lane, it.t), py = depthY(s, it.t);
    const size = 6 + it.t * 62;
    if (it.type === "coin"){
      x.fillStyle = "#ffd600";
      x.strokeStyle = "#f9a825"; x.lineWidth = 2;
      x.beginPath();
      x.ellipse(px, py - size * .55, size * .26, size * .34, 0, 0, 7);
      x.fill(); x.stroke();
      x.fillStyle = "#f57f17";
      x.font = `bold ${size * .34}px sans-serif`;
      x.textAlign = "center";
      x.fillText("₹", px, py - size * .43);
    } else if (it.type === "barrier"){
      x.fillStyle = "#c62828";
      x.fillRect(px - size * .55, py - size * .62, size * 1.1, size * .62);
      x.fillStyle = "#fff";
      for (let i = 0; i < 3; i++)
        x.fillRect(px - size * .55 + i * size * .4,
          py - size * .62, size * .2, size * .62);
      x.font = `${size * .4}px sans-serif`; x.textAlign = "center";
      x.fillText("🚧", px, py - size * .68);
    } else {
      x.fillStyle = "#5d4037";
      x.fillRect(px - size * .6, py - size * 1.55, size * .12, size * 1.55);
      x.fillRect(px + size * .48, py - size * 1.55, size * .12, size * 1.55);
      x.fillStyle = "#ef6c00";
      x.fillRect(px - size * .62, py - size * 1.6, size * 1.24, size * .55);
      x.fillStyle = "#fff";
      x.font = `bold ${size * .3}px sans-serif`; x.textAlign = "center";
      x.fillText("⬇️ JHUKO", px, py - size * 1.22);
    }
  });
  // Bhaagne wala
  const px = laneX(s, run.lane, 1);
  const groundY = H - 18;
  const ducking = run.duck > 0;
  const bodyH = ducking ? 44 : 76;
  const py = groundY - run.jumpY;
  x.fillStyle = "#00000033";
  x.beginPath();
  x.ellipse(px, groundY + 4, 30 - run.jumpY * .08, 8, 0, 0, 7); x.fill();
  const step = Math.sin(run.dist * 1.6) * (run.jumpY ? 6 : 16);
  x.strokeStyle = "#1565c0"; x.lineWidth = 11; x.lineCap = "round";
  x.beginPath();
  x.moveTo(px, py - bodyH * .45);
  x.lineTo(px - step, py - 4);
  x.moveTo(px, py - bodyH * .45);
  x.lineTo(px + step, py - 4);
  x.stroke();
  x.fillStyle = "#c62828";
  x.beginPath();
  x.roundRect(px - 19, py - bodyH, 38, bodyH * .62, 12); x.fill();
  x.strokeStyle = "#ffcc99"; x.lineWidth = 9;
  x.beginPath();
  x.moveTo(px - 17, py - bodyH * .88);
  x.lineTo(px - 17 - step * .7, py - bodyH * .5);
  x.moveTo(px + 17, py - bodyH * .88);
  x.lineTo(px + 17 + step * .7, py - bodyH * .5);
  x.stroke();
  x.fillStyle = "#ffcc99";
  x.beginPath(); x.arc(px, py - bodyH - 15, 17, 0, 7); x.fill();
  x.fillStyle = "#c62828";
  x.beginPath(); x.arc(px, py - bodyH - 21, 18, Math.PI, 0); x.fill();
  x.fillRect(px - 18, py - bodyH - 23, 40, 6);
  if (run.over){
    x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = "bold 34px sans-serif";
    x.fillText("💥 Takra gaye!", W / 2, H / 2 - 14);
    x.font = "20px sans-serif";
    x.fillText(`Doori ${Math.floor(run.dist)} • Coin ${run.coins}`,
      W / 2, H / 2 + 24);
  }
}
function runMove(dir){
  if (!run || run.over) return;
  if (dir === "left") run.lane = Math.max(-1, run.lane - 1);
  if (dir === "right") run.lane = Math.min(1, run.lane + 1);
  if (dir === "jump" && run.jumpY === 0){ run.vy = 520; run.duck = 0; }
  if (dir === "down"){ run.duck = .55; if (run.jumpY > 0) run.vy = -700; }
}
function endRunning(){
  if (!run || run.over) return;
  run.over = true;
  const score = Math.floor(run.dist) + run.coins * 10;
  document.getElementById("runMsg").textContent =
    `💥 Khatam! Doori ${Math.floor(run.dist)}, coin ${run.coins}, score ${score}`;
  saveScore("Running", score);
}
function stopRunning(){
  if (!run) return;
  cancelAnimationFrame(run.raf);
  window.removeEventListener("keydown", run.keyHandler);
  run = null;
}