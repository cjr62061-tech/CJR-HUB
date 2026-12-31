// ===== CJR Game - moregames.js =====
let mini = null;   // jo chhota game chal raha hai

const MORE_GAMES = [
  ["❌⭕","Tic Tac Toe","Computer se","openTicTac()"],
  ["🧠","Memory Match","Jodi milao","openMemory()"],
  ["🔢","2048","Number jodo","open2048()"],
  ["🐦","Flappy","Pipe se bacho","openFlappy()"],
  ["🧱","Brick Breaker","Eent todo","openBrick()"],
  ["🚗","Car Race","Traffic se bacho","openCar()"],
  ["🍉","Fruit Slice","Phal kaato","openFruit()"],
  ["🫧","Bubble Shooter","Rang milao","openBubble()"],
  ["💣","Minesweeper","Bomb dhundho","openMine()"],
  ["❓","Quiz","Sawal jawab","openQuiz()"],
  ["🎯","Aim Trainer","Nishana tez","openAim()"],
  ["🗼","Tower Stack","Kitna uncha","openTower()"]
];
function openMoreGames(){
  stopMini();
  openSub(`
    <div class="grid3">
      ${MORE_GAMES.map(g => `
        <div class="tile" onclick="${g[3]}" style="padding:16px 4px">
          <div class="em" style="font-size:34px">${g[0]}</div>
          <b style="font-size:13px">${g[1]}</b><span>${g[2]}</span>
        </div>`).join("")}
    </div>`, "➕ More Games");
}
function miniShell(title, scoreLabel){
  openSub(`
    <div class="scoreBar">
      <div><b id="miniScore">0</b><span>${scoreLabel}</span></div>
      <div><b>${+localStorage.getItem("best_" + title) || 0}</b>
        <span>🏆 Sabse zyada</span></div>
    </div>
    <div id="miniArea"></div>
    <p id="miniMsg" style="text-align:center;color:#ffd279;min-height:24px"></p>`,
    title);
}
const miniMsg = t => {
  const el = document.getElementById("miniMsg");
  if (el) el.textContent = t;
};
const miniScore = n => {
  const el = document.getElementById("miniScore");
  if (el) el.textContent = n;
};
function stopMini(){
  if (!mini) return;
  cancelAnimationFrame(mini.raf);
  clearInterval(mini.timer);
  if (mini.keyHandler){
    window.removeEventListener("keydown", mini.keyHandler);
    window.removeEventListener("keyup", mini.keyHandler);
  }
  mini = null;
}
// Back dabane par saare game band, app.js ye bulata hai
function stopAllGames(){
  stopMini();
  if (window.stopMario) stopMario();
  if (window.stopRunning) stopRunning();
  if (window.stopFight) stopFight();
  if (window.stopSnake) stopSnake();
  if (typeof chess !== "undefined" && chess && chess.unsub){
    chess.unsub(); chess = null;
  }
}

// ---------- 1. Tic Tac Toe ----------
function openTicTac(){
  stopMini();
  miniShell("❌⭕ Tic Tac Toe", "🏆 Jeet");
  mini = { board:Array(9).fill(""), over:false, wins:0, raf:0 };
  document.getElementById("miniArea").innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;
      max-width:340px;margin:auto" id="ticBoard"></div>
    <button class="bigbtn" onclick="ticReset()">🔄 Naya round</button>`;
  paintTic();
  miniMsg("Tum ❌ ho, pehle tum chalo");
}
function paintTic(){
  const win = ticWinner(mini.board);
  document.getElementById("ticBoard").innerHTML = mini.board.map((v, i) => `
    <button onclick="ticTap(${i})" style="aspect-ratio:1;border-radius:18px;
      border:2px solid ${win && win.line.includes(i) ? "#00a884" : "#26363f"};
      background:${win && win.line.includes(i) ? "#063f33" : "#111b21"};
      font-size:44px;color:#fff">${v}</button>`).join("");
}
function ticWinner(b){
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const line of lines){
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d])
      return { who:b[a], line };
  }
  return b.every(v => v) ? { who:"draw", line:[] } : null;
}
function ticBest(b, isMax){
  const w = ticWinner(b);
  if (w) return w.who === "⭕" ? 10 : w.who === "❌" ? -10 : 0;
  let best = isMax ? -99 : 99;
  b.forEach((v, i) => {
    if (v) return;
    b[i] = isMax ? "⭕" : "❌";
    const s = ticBest(b, !isMax);
    b[i] = "";
    best = isMax ? Math.max(best, s) : Math.min(best, s);
  });
  return best;
}
function ticTap(i){
  if (!mini || mini.over || mini.board[i]) return;
  mini.board[i] = "❌";
  let w = ticWinner(mini.board);
  if (!w){
    // Computer kabhi kabhi galti karega, warna jeetna mushkil hai
    const empty = mini.board.map((v, j) => v ? -1 : j).filter(j => j >= 0);
    let move;
    if (Math.random() < .28)
      move = empty[Math.floor(Math.random() * empty.length)];
    else {
      let best = -99;
      empty.forEach(j => {
        mini.board[j] = "⭕";
        const s = ticBest(mini.board, false);
        mini.board[j] = "";
        if (s > best){ best = s; move = j; }
      });
    }
    mini.board[move] = "⭕";
    w = ticWinner(mini.board);
  }
  paintTic();
  if (w){
    mini.over = true;
    if (w.who === "❌"){
      mini.wins++; miniScore(mini.wins);
      miniMsg("🏆 Jeet gaye! 20 coin");
      saveScore("Tic Tac Toe", mini.wins * 20);
    } else miniMsg(w.who === "draw" ? "🤝 Barabari" : "😢 Computer jeeta");
  }
}
function ticReset(){
  mini.board = Array(9).fill("");
  mini.over = false;
  paintTic();
  miniMsg("Tum ❌ ho, pehle tum chalo");
}

// ---------- 2. Memory Match ----------
function openMemory(){
  stopMini();
  miniShell("🧠 Memory Match", "👆 Baari");
  const faces = ["🍎","🚗","🐶","⚽","🎸","🚀","🍕","👑"];
  const cards = [...faces, ...faces].sort(() => Math.random() - .5);
  mini = { cards, open:[], done:new Set(), tries:0, lock:false, raf:0 };
  document.getElementById("miniArea").innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px;
      max-width:380px;margin:auto" id="memBoard"></div>
    <button class="bigbtn alt" onclick="openMemory()">🔄 Naya game</button>`;
  paintMemory();
  miniMsg("Do ek jaise card kholo");
}
function paintMemory(){
  document.getElementById("memBoard").innerHTML = mini.cards.map((c, i) => {
    const show = mini.open.includes(i) || mini.done.has(i);
    return `<button onclick="memTap(${i})" style="aspect-ratio:.82;
      border-radius:14px;font-size:34px;color:#fff;
      border:2px solid ${mini.done.has(i) ? "#00a884" : "#26363f"};
      background:${show ? "#1f2c34" : "linear-gradient(145deg,#1565c0,#0d2f57)"}">
      ${show ? c : "❓"}</button>`;
  }).join("");
}
function memTap(i){
  if (!mini || mini.lock || mini.open.includes(i) || mini.done.has(i)) return;
  mini.open.push(i);
  paintMemory();
  if (mini.open.length < 2) return;
  mini.tries++; miniScore(mini.tries);
  const [a, b] = mini.open;
  if (mini.cards[a] === mini.cards[b]){
    mini.done.add(a); mini.done.add(b);
    mini.open = [];
    paintMemory();
    if (mini.done.size === 16){
      const score = Math.max(20, 200 - mini.tries * 8);
      miniMsg(`🏆 Saari jodi mil gayi! ${mini.tries} baari me, score ${score}`);
      saveScore("Memory Match", score);
    } else miniMsg("✅ Jodi mil gayi!");
  } else {
    mini.lock = true;
    setTimeout(() => {
      if (!mini) return;
      mini.open = []; mini.lock = false; paintMemory();
    }, 750);
  }
}

// ---------- 3. 2048 ----------
function open2048(){
  stopMini();
  miniShell("🔢 2048", "🔢 Score");
  mini = { grid:Array(16).fill(0), score:0, over:false, raf:0 };
  document.getElementById("miniArea").innerHTML = `
    <div id="grid2048" style="display:grid;grid-template-columns:repeat(4,1fr);
      gap:8px;max-width:380px;margin:auto;background:#1f2c34;
      padding:10px;border-radius:18px"></div>
    <div class="pad">
      <span></span><button onclick="move2048('up')">⬆️</button><span></span>
      <button onclick="move2048('left')">⬅️</button>
      <button onclick="move2048('down')">⬇️</button>
      <button onclick="move2048('right')">➡️</button>
    </div>
    <button class="bigbtn alt" onclick="open2048()">🔄 Naya game</button>`;
  addTile2048(); addTile2048();
  paint2048();
  miniMsg("Ek jaise number milao, 2048 banao");
  const board = document.getElementById("grid2048");
  let tx = 0, ty = 0;
  board.ontouchstart = e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; };
  board.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    move2048(Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  };
  mini.keyHandler = e => {
    const map = { ArrowUp:"up", ArrowDown:"down",
      ArrowLeft:"left", ArrowRight:"right" };
    if (map[e.key]){ move2048(map[e.key]); e.preventDefault(); }
  };
  window.addEventListener("keydown", mini.keyHandler);
}
function addTile2048(){
  const empty = mini.grid.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  if (empty.length)
    mini.grid[empty[Math.floor(Math.random() * empty.length)]] =
      Math.random() < .9 ? 2 : 4;
}
const TILE_COLORS = { 2:"#eee4da",4:"#ede0c8",8:"#f2b179",16:"#f59563",
  32:"#f67c5f",64:"#f65e3b",128:"#edcf72",256:"#edcc61",512:"#edc850",
  1024:"#edc53f",2048:"#edc22e" };
function paint2048(){
  document.getElementById("grid2048").innerHTML = mini.grid.map(v => `
    <div style="aspect-ratio:1;border-radius:12px;display:flex;
      align-items:center;justify-content:center;font-weight:900;
      font-size:${v >= 1000 ? 22 : 28}px;
      background:${v ? TILE_COLORS[v] || "#3c3a32" : "#2a3942"};
      color:${v <= 4 ? "#776e65" : "#fff"}">${v || ""}</div>`).join("");
  miniScore(mini.score);
}
function slide2048(row){
  const nums = row.filter(v => v);
  const out = [];
  for (let i = 0; i < nums.length; i++){
    if (nums[i] === nums[i + 1]){
      out.push(nums[i] * 2);
      mini.score += nums[i] * 2;
      i++;
    } else out.push(nums[i]);
  }
  while (out.length < 4) out.push(0);
  return out;
}
function move2048(dir){
  if (!mini || mini.over) return;
  const before = mini.grid.join(",");
  const g = mini.grid;
  const lines = [];
  for (let i = 0; i < 4; i++){
    if (dir === "left") lines.push([i*4, i*4+1, i*4+2, i*4+3]);
    if (dir === "right") lines.push([i*4+3, i*4+2, i*4+1, i*4]);
    if (dir === "up") lines.push([i, i+4, i+8, i+12]);
    if (dir === "down") lines.push([i+12, i+8, i+4, i]);
  }
  lines.forEach(idx => {
    const slid = slide2048(idx.map(i => g[i]));
    idx.forEach((pos, k) => g[pos] = slid[k]);
  });
  if (g.join(",") === before) return;
  addTile2048();
  paint2048();
  if (g.includes(2048) && !mini.won){
    mini.won = true;
    miniMsg("🏆 2048 ban gaya! Aage bhi khel sakte ho");
    saveScore("2048", mini.score);
  }
  const stuck = !g.includes(0) && !g.some((v, i) =>
    (i % 4 < 3 && g[i + 1] === v) || (i < 12 && g[i + 4] === v));
  if (stuck){
    mini.over = true;
    miniMsg("💀 Jagah khatam! Score " + mini.score);
    saveScore("2048", mini.score);
  }
}

// ---------- Canvas wale chhote game ka saaman ----------
function miniCanvas(height = 400){
  document.getElementById("miniArea").innerHTML =
    `<canvas id="miniCanvas" class="gameCanvas" height="${height}"></canvas>`;
  const c = document.getElementById("miniCanvas");
  c.width = c.clientWidth * 2; c.height = height * 2;
  const x = c.getContext("2d");
  x.scale(2, 2);
  return { c, x, W: c.clientWidth, H: height };
}

// ---------- 4. Flappy ----------
function openFlappy(){
  stopMini();
  miniShell("🐦 Flappy", "🐦 Score");
  mini = { y:190, vy:0, pipes:[], score:0, over:false, started:false,
    raf:0, last:performance.now(), spawn:0 };
  const { c } = miniCanvas(400);
  const flap = e => {
    e.preventDefault();
    if (!mini) return;
    if (mini.over) return openFlappy();
    mini.started = true;
    mini.vy = -330;
  };
  c.onpointerdown = flap;
  mini.keyHandler = e => { if (e.key === " ") flap(e); };
  window.addEventListener("keydown", mini.keyHandler);
  miniMsg("Screen dabao, chidiya udegi 🐦");
  const loop = now => {
    if (!mini) return;
    mini.raf = requestAnimationFrame(loop);
    const dt = Math.min((now - mini.last) / 1000, .04);
    mini.last = now;
    const { x, W, H } = miniCanvasRedraw(400);
    // Aasmaan aur zameen
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#4fc3f7"); sky.addColorStop(1, "#b3e5fc");
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = "#ffffffdd";
    [60, 190, 300].forEach((cx, i) => {
      const px = ((cx - now / (40 + i * 18)) % (W + 120) + W + 120) % (W + 120) - 60;
      x.beginPath();
      x.arc(px, 52 + i * 34, 20, 0, 7);
      x.arc(px + 22, 56 + i * 34, 15, 0, 7); x.fill();
    });
    if (mini.started && !mini.over){
      mini.vy += 950 * dt;
      mini.y += mini.vy * dt;
      mini.spawn -= dt;
      if (mini.spawn <= 0){
        mini.spawn = 1.45;
        mini.pipes.push({ x: W + 30,
          gapY: 90 + Math.random() * (H - 220), passed:false });
      }
      mini.pipes.forEach(p => p.x -= 165 * dt);
      mini.pipes = mini.pipes.filter(p => p.x > -80);
      const bx = W * .3;
      mini.pipes.forEach(p => {
        if (!p.passed && p.x + 62 < bx){
          p.passed = true; mini.score++; miniScore(mini.score);
        }
        if (bx + 17 > p.x && bx - 17 < p.x + 62 &&
            (mini.y - 15 < p.gapY - 62 || mini.y + 15 > p.gapY + 62))
          endFlappy();
      });
      if (mini.y > H - 58 || mini.y < 14) endFlappy();
    }
    // Pipe
    mini.pipes.forEach(p => {
      x.fillStyle = "#2e7d32";
      x.fillRect(p.x, 0, 62, p.gapY - 62);
      x.fillRect(p.x, p.gapY + 62, 62, H - p.gapY - 62);
      x.fillStyle = "#43a047";
      x.fillRect(p.x - 4, p.gapY - 88, 70, 26);
      x.fillRect(p.x - 4, p.gapY + 62, 70, 26);
    });
    x.fillStyle = "#8d6e63"; x.fillRect(0, H - 42, W, 42);
    x.fillStyle = "#66bb6a"; x.fillRect(0, H - 42, W, 13);
    // Chidiya
    const bx = W * .3;
    x.save();
    x.translate(bx, mini.y);
    x.rotate(Math.max(-.45, Math.min(1.1, mini.vy / 520)));
    x.font = "40px sans-serif"; x.textAlign = "center";
    x.fillText("🐦", 0, 14);
    x.restore();
    if (!mini.started){
      x.fillStyle = "#00000066"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#fff"; x.font = "bold 25px sans-serif";
      x.textAlign = "center";
      x.fillText("👆 Dabao, udna shuru", W / 2, H / 2);
    }
    if (mini.over){
      x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#fff"; x.font = "bold 32px sans-serif";
      x.textAlign = "center";
      x.fillText("💥 Takra gayi!", W / 2, H / 2 - 10);
      x.font = "20px sans-serif";
      x.fillText("Score " + mini.score + " • Dabao phir khelo",
        W / 2, H / 2 + 28);
    }
  };
  mini.raf = requestAnimationFrame(loop);
}
function miniCanvasRedraw(height){
  const c = document.getElementById("miniCanvas");
  const x = c.getContext("2d");
  x.setTransform(2, 0, 0, 2, 0, 0);
  return { c, x, W: c.clientWidth, H: height };
}
function endFlappy(){
  if (!mini || mini.over) return;
  mini.over = true;
  miniMsg("💥 Khatam! Score " + mini.score);
  saveScore("Flappy", mini.score * 10);
}

// ---------- 5. Brick Breaker ----------
function openBrick(){
  stopMini();
  miniShell("🧱 Brick Breaker", "🧱 Score");
  mini = { paddleX:.5, ball:{x:.5,y:.72,vx:.34,vy:-.55}, score:0,
    over:false, started:false, raf:0, last:performance.now(), bricks:[] };
  const colors = ["#e53935","#fb8c00","#fdd835","#43a047","#1e88e5","#8e24aa"];
  for (let r = 0; r < 6; r++)
    for (let col = 0; col < 7; col++)
      mini.bricks.push({ r, col, color:colors[r], alive:true });
  const { c } = miniCanvas(420);
  const movePaddle = clientX => {
    const rect = c.getBoundingClientRect();
    mini.paddleX = Math.max(.11, Math.min(.89,
      (clientX - rect.left) / rect.width));
    mini.started = true;
  };
  c.onpointermove = e => movePaddle(e.clientX);
  c.onpointerdown = e => movePaddle(e.clientX);
  miniMsg("Ungli ghumao, ball ko girne mat do 🏓");
  const loop = now => {
    if (!mini) return;
    mini.raf = requestAnimationFrame(loop);
    const dt = Math.min((now - mini.last) / 1000, .04);
    mini.last = now;
    const { x, W, H } = miniCanvasRedraw(420);
    x.fillStyle = "#0d1b2a"; x.fillRect(0, 0, W, H);
    const bw = W / 7, bh = 24, top = 34;
    mini.bricks.forEach(b => {
      if (!b.alive) return;
      x.fillStyle = b.color;
      x.beginPath();
      x.roundRect(b.col * bw + 3, top + b.r * (bh + 5), bw - 6, bh, 6);
      x.fill();
      x.fillStyle = "#ffffff33";
      x.fillRect(b.col * bw + 6, top + b.r * (bh + 5) + 3, bw - 12, 6);
    });
    const pw = W * .22, px = mini.paddleX * W, py = H - 34;
    if (mini.started && !mini.over){
      const ball = mini.ball;
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < .025 || ball.x > .975) ball.vx *= -1;
      if (ball.y < .025) ball.vy = Math.abs(ball.vy);
      if (ball.y > (py - 12) / H && ball.y < py / H &&
          Math.abs(ball.x * W - px) < pw / 2 + 8 && ball.vy > 0){
        ball.vy = -Math.abs(ball.vy) * 1.015;
        ball.vx = ((ball.x * W - px) / (pw / 2)) * .55;
      }
      mini.bricks.forEach(b => {
        if (!b.alive) return;
        const bx = b.col * bw, by = top + b.r * (bh + 5);
        if (ball.x * W > bx && ball.x * W < bx + bw &&
            ball.y * H > by && ball.y * H < by + bh){
          b.alive = false;
          ball.vy *= -1;
          mini.score += 10; miniScore(mini.score);
        }
      });
      if (!mini.bricks.some(b => b.alive)){
        mini.over = true;
        miniMsg("🏆 Saari eent tod di! Score " + mini.score);
        saveScore("Brick Breaker", mini.score);
      }
      if (ball.y > 1.03){
        mini.over = true;
        miniMsg("💀 Ball gir gayi! Score " + mini.score);
        saveScore("Brick Breaker", mini.score);
      }
    }
    x.fillStyle = "#00a884";
    x.beginPath(); x.roundRect(px - pw / 2, py, pw, 14, 7); x.fill();
    x.fillStyle = "#fff";
    x.shadowColor = "#fff"; x.shadowBlur = 12;
    x.beginPath();
    x.arc(mini.ball.x * W, mini.ball.y * H, 9, 0, 7); x.fill();
    x.shadowBlur = 0;
    if (mini.over){
      x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#fff"; x.font = "bold 30px sans-serif";
      x.textAlign = "center";
      x.fillText("Score " + mini.score, W / 2, H / 2);
    }
  };
  mini.raf = requestAnimationFrame(loop);
}

// ---------- 6. Car Race ----------
function openCar(){
  stopMini();
  miniShell("🚗 Car Race", "🏁 Doori");
  mini = { lane:1, targetLane:1, dist:0, speed:230, cars:[], coins:[],
    over:false, raf:0, last:performance.now(), spawn:0 };
  const { c } = miniCanvas(440);
  let tx = 0;
  c.ontouchstart = e => tx = e.touches[0].clientX;
  c.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 24) carMove(dx > 0 ? 1 : -1);
  };
  c.onpointerdown = e => {
    const rect = c.getBoundingClientRect();
    carMove(e.clientX - rect.left < rect.width / 2 ? -1 : 1);
  };
  mini.keyHandler = e => {
    if (e.key === "ArrowLeft") carMove(-1);
    if (e.key === "ArrowRight") carMove(1);
  };
  window.addEventListener("keydown", mini.keyHandler);
  miniMsg("Left right dabao ya ungli ghumao 🚗");
  const carEmojis = ["🚙","🚕","🚌","🚚","🚓"];
  const loop = now => {
    if (!mini) return;
    mini.raf = requestAnimationFrame(loop);
    const dt = Math.min((now - mini.last) / 1000, .04);
    mini.last = now;
    const { x, W, H } = miniCanvasRedraw(440);
    x.fillStyle = "#2e7d32"; x.fillRect(0, 0, W, H);
    const roadW = W * .78, roadX = (W - roadW) / 2;
    x.fillStyle = "#37474f"; x.fillRect(roadX, 0, roadW, H);
    x.fillStyle = "#c62828";
    x.fillRect(roadX - 7, 0, 7, H); x.fillRect(roadX + roadW, 0, 7, H);
    x.fillStyle = "#fff";
    [1, 2].forEach(i => {
      for (let y = -60; y < H; y += 64){
        const yy = y + (mini.dist * 3) % 64;
        x.fillRect(roadX + roadW * i / 3 - 3, yy, 6, 36);
      }
    });
    const laneCx = lane => roadX + roadW * (lane + .5) / 3;
    if (!mini.over){
      mini.dist += dt * mini.speed / 14;
      mini.speed = Math.min(430, mini.speed + dt * 5);
      mini.lane += (mini.targetLane - mini.lane) * Math.min(1, dt * 11);
      mini.spawn -= dt;
      if (mini.spawn <= 0){
        mini.spawn = .85 + Math.random() * .55;
        const lane = Math.floor(Math.random() * 3);
        if (Math.random() < .72)
          mini.cars.push({ lane, y:-70,
            em:carEmojis[Math.floor(Math.random() * carEmojis.length)] });
        else
          for (let i = 0; i < 3; i++)
            mini.coins.push({ lane, y:-50 - i * 56 });
      }
      mini.cars.forEach(car => car.y += dt * mini.speed * .72);
      mini.coins.forEach(coin => coin.y += dt * mini.speed);
      const myY = H - 78;
      mini.cars.forEach(car => {
        if (Math.abs(car.lane - mini.lane) < .55 &&
            Math.abs(car.y - myY) < 62){
          mini.over = true;
          miniMsg("💥 Takkar ho gayi! Doori " + Math.floor(mini.dist));
          saveScore("Car Race", Math.floor(mini.dist));
        }
      });
      mini.coins = mini.coins.filter(coin => {
        if (Math.abs(coin.lane - mini.lane) < .5 &&
            Math.abs(coin.y - myY) < 48){
          mini.dist += 12;
          return false;
        }
        return coin.y < H + 50;
      });
      mini.cars = mini.cars.filter(car => car.y < H + 80);
      miniScore(Math.floor(mini.dist));
    }
    x.textAlign = "center";
    mini.coins.forEach(coin => {
      x.font = "30px sans-serif";
      x.fillText("🪙", laneCx(coin.lane), coin.y);
    });
    mini.cars.forEach(car => {
      x.font = "58px sans-serif";
      x.fillText(car.em, laneCx(car.lane), car.y);
    });
    x.font = "66px sans-serif";
    x.fillText("🏎️", laneCx(mini.lane), H - 48);
    if (mini.over){
      x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#fff"; x.font = "bold 32px sans-serif";
      x.fillText("💥 Takkar!", W / 2, H / 2 - 8);
      x.font = "20px sans-serif";
      x.fillText("Doori " + Math.floor(mini.dist), W / 2, H / 2 + 28);
    }
  };
  mini.raf = requestAnimationFrame(loop);
}
function carMove(d){
  if (!mini || mini.over) return;
  mini.targetLane = Math.max(0, Math.min(2, mini.targetLane + d));
}// ---------- 7. Fruit Slice ----------
function openFruit(){
  stopMini();
  miniShell("🍉 Fruit Slice", "🍉 Score");
  mini = { items:[], score:0, lives:3, over:false, raf:0,
    last:performance.now(), spawn:0, blade:[] };
  const { c } = miniCanvas(430);
  const sliceAt = (clientX, clientY) => {
    if (!mini || mini.over) return;
    const rect = c.getBoundingClientRect();
    const px = clientX - rect.left, py = clientY - rect.top;
    mini.blade.push({ x:px, y:py, t:Date.now() });
    mini.items.forEach(it => {
      if (it.cut) return;
      if (Math.hypot(it.x - px, it.y - py) < 42){
        it.cut = true;
        if (it.bomb){
          mini.lives--;
          miniMsg("💣 Bomb kaat diya! Jaan bachi " + mini.lives);
          if (mini.lives <= 0) endFruit();
        } else {
          mini.score += 10;
          miniScore(mini.score);
          it.vx = it.x < px ? -130 : 130;
        }
      }
    });
  };
  c.onpointermove = e => { if (e.buttons || e.pointerType === "touch")
    sliceAt(e.clientX, e.clientY); };
  c.onpointerdown = e => sliceAt(e.clientX, e.clientY);
  miniMsg("Ungli ghuma ke phal kaato, bomb se bacho 💣");
  const fruits = ["🍉","🍎","🍊","🍋","🥝","🍓","🥭","🍍"];
  const loop = now => {
    if (!mini) return;
    mini.raf = requestAnimationFrame(loop);
    const dt = Math.min((now - mini.last) / 1000, .04);
    mini.last = now;
    const { x, W, H } = miniCanvasRedraw(430);
    const bg = x.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#3e2723"); bg.addColorStop(1, "#1b100c");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.font = "22px sans-serif"; x.textAlign = "left";
    x.fillText("❤️".repeat(Math.max(0, mini.lives)), 12, 32);
    if (!mini.over){
      mini.spawn -= dt;
      if (mini.spawn <= 0){
        mini.spawn = .62 + Math.random() * .5;
        const n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++)
          mini.items.push({
            x: 50 + Math.random() * (W - 100), y: H + 40,
            vx: (Math.random() - .5) * 130,
            vy: -(560 + Math.random() * 170),
            em: fruits[Math.floor(Math.random() * fruits.length)],
            bomb: Math.random() < .16, cut:false, rot:0,
            vr:(Math.random() - .5) * 5
          });
      }
      mini.items.forEach(it => {
        it.vy += 760 * dt;
        it.x += it.vx * dt; it.y += it.vy * dt;
        it.rot += it.vr * dt;
        if (!it.cut && !it.bomb && it.y > H + 50 && it.vy > 0){
          it.cut = true;
          mini.lives--;
          miniMsg("😬 Phal gir gaya! Jaan bachi " + mini.lives);
          if (mini.lives <= 0) endFruit();
        }
      });
      mini.items = mini.items.filter(it => it.y < H + 90);
    }
    mini.items.forEach(it => {
      x.save();
      x.translate(it.x, it.y);
      x.rotate(it.rot);
      x.font = "52px sans-serif"; x.textAlign = "center";
      if (it.cut && !it.bomb){
        x.globalAlpha = .75;
        x.fillText(it.em, -17, 12);
        x.fillText(it.em, 17, 12);
      } else x.fillText(it.bomb ? "💣" : it.em, 0, 18);
      x.restore();
    });
    // Talwaar ki lakeer
    mini.blade = mini.blade.filter(p => Date.now() - p.t < 130);
    if (mini.blade.length > 1){
      x.strokeStyle = "#b3e5fc"; x.lineWidth = 4; x.lineCap = "round";
      x.shadowColor = "#4fc3f7"; x.shadowBlur = 12;
      x.beginPath();
      mini.blade.forEach((p, i) =>
        i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y));
      x.stroke(); x.shadowBlur = 0;
    }
    if (mini.over){
      x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#fff"; x.font = "bold 32px sans-serif";
      x.textAlign = "center";
      x.fillText("🍉 Khatam!", W / 2, H / 2 - 8);
      x.font = "20px sans-serif";
      x.fillText("Score " + mini.score, W / 2, H / 2 + 28);
    }
  };
  mini.raf = requestAnimationFrame(loop);
}
function endFruit(){
  if (!mini || mini.over) return;
  mini.over = true;
  miniMsg("🍉 Khatam! Score " + mini.score);
  saveScore("Fruit Slice", mini.score);
}

// ---------- 8. Bubble Shooter ----------
function openBubble(){
  stopMini();
  miniShell("🫧 Bubble Shooter", "🫧 Score");
  const colors = ["#e53935","#1e88e5","#43a047","#fdd835","#8e24aa"];
  mini = { colors, cols:9, rows:11, grid:[], score:0, over:false,
    shot:null, aim:0, raf:0,
    current:colors[Math.floor(Math.random() * 5)],
    next:colors[Math.floor(Math.random() * 5)] };
  for (let r = 0; r < 5; r++)
    for (let col = 0; col < mini.cols; col++)
      mini.grid[r * mini.cols + col] =
        colors[Math.floor(Math.random() * 5)];
  const { c } = miniCanvas(450);
  const aimAt = (clientX, clientY) => {
    const rect = c.getBoundingClientRect();
    const px = clientX - rect.left, py = clientY - rect.top;
    mini.aim = Math.atan2(px - rect.width / 2, 418 - py);
    mini.aim = Math.max(-1.15, Math.min(1.15, mini.aim));
  };
  c.onpointermove = e => aimAt(e.clientX, e.clientY);
  c.onpointerdown = e => aimAt(e.clientX, e.clientY);
  c.onpointerup = () => shootBubble();
  miniMsg("Nishana lagao, ungli uthao toh goli chalegi 🫧");
  const loop = () => {
    if (!mini) return;
    mini.raf = requestAnimationFrame(loop);
    paintBubble();
  };
  loop();
}
function bubblePos(r, col, W){
  const size = W / mini.cols;
  return { x:(col + .5) * size, y:26 + r * size * .88, r:size * .47 };
}
function paintBubble(){
  const { x, W, H } = miniCanvasRedraw(450);
  x.fillStyle = "#101a2e"; x.fillRect(0, 0, W, H);
  const drawBall = (bx, by, r, color) => {
    const g = x.createRadialGradient(bx - r * .35, by - r * .35, r * .15,
      bx, by, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(.35, color);
    g.addColorStop(1, color);
    x.fillStyle = g;
    x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill();
  };
  mini.grid.forEach((color, i) => {
    if (!color) return;
    const p = bubblePos(Math.floor(i / mini.cols), i % mini.cols, W);
    drawBall(p.x, p.y, p.r, color);
  });
  // Nishane wali lakeer
  const sx = W / 2, sy = 418;
  if (!mini.shot && !mini.over){
    x.strokeStyle = "#ffffff77"; x.lineWidth = 2;
    x.setLineDash([7, 8]);
    x.beginPath(); x.moveTo(sx, sy);
    x.lineTo(sx + Math.sin(mini.aim) * 130, sy - Math.cos(mini.aim) * 130);
    x.stroke(); x.setLineDash([]);
  }
  if (mini.shot){
    mini.shot.x += mini.shot.vx;
    mini.shot.y += mini.shot.vy;
    const r = W / mini.cols * .47;
    if (mini.shot.x < r || mini.shot.x > W - r) mini.shot.vx *= -1;
    drawBall(mini.shot.x, mini.shot.y, r, mini.shot.color);
    let hit = mini.shot.y < 30;
    mini.grid.forEach((color, i) => {
      if (!color || hit) return;
      const p = bubblePos(Math.floor(i / mini.cols), i % mini.cols, W);
      if (Math.hypot(p.x - mini.shot.x, p.y - mini.shot.y) < r * 1.82)
        hit = true;
    });
    if (hit) landBubble(W);
  }
  // Neeche wali banduk
  x.fillStyle = "#263238";
  x.beginPath(); x.arc(sx, sy + 16, 34, Math.PI, 0); x.fill();
  drawBall(sx, sy, W / mini.cols * .47, mini.current);
  x.fillStyle = "#fff"; x.font = "13px sans-serif"; x.textAlign = "center";
  x.fillText("Agla", sx + 74, sy - 16);
  drawBall(sx + 74, sy + 8, 15, mini.next);
  if (mini.over){
    x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#fff"; x.font = "bold 31px sans-serif";
    x.fillText(mini.won ? "🏆 Saaf kar diya!" : "💀 Neeche aa gaye!",
      W / 2, H / 2 - 8);
    x.font = "20px sans-serif";
    x.fillText("Score " + mini.score, W / 2, H / 2 + 28);
  }
}
function shootBubble(){
  if (!mini || mini.over || mini.shot) return;
  const c = document.getElementById("miniCanvas");
  mini.shot = { x:c.clientWidth / 2, y:418,
    vx:Math.sin(mini.aim) * 11, vy:-Math.cos(mini.aim) * 11,
    color:mini.current };
  mini.current = mini.next;
  mini.next = mini.colors[Math.floor(Math.random() * 5)];
}
function landBubble(W){
  const size = W / mini.cols;
  let col = Math.round(mini.shot.x / size - .5);
  let row = Math.round((mini.shot.y - 26) / (size * .88));
  col = Math.max(0, Math.min(mini.cols - 1, col));
  row = Math.max(0, Math.min(mini.rows - 1, row));
  // Jagah bhari hai toh paas wali khaali dhundho
  if (mini.grid[row * mini.cols + col]){
    let found = false;
    for (let dr = 0; dr <= 2 && !found; dr++)
      for (let dc = -2; dc <= 2 && !found; dc++){
        const r2 = row + dr, c2 = col + dc;
        if (r2 < mini.rows && c2 >= 0 && c2 < mini.cols &&
            !mini.grid[r2 * mini.cols + c2]){
          row = r2; col = c2; found = true;
        }
      }
  }
  const idx = row * mini.cols + col;
  mini.grid[idx] = mini.shot.color;
  mini.shot = null;
  // Ek rang ke jude hue dhundho
  const color = mini.grid[idx];
  const seen = new Set([idx]), stack = [idx];
  while (stack.length){
    const cur = stack.pop();
    const r = Math.floor(cur / mini.cols), cc = cur % mini.cols;
    [[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]].forEach(([rr, c2]) => {
      if (rr < 0 || c2 < 0 || c2 >= mini.cols) return;
      const j = rr * mini.cols + c2;
      if (mini.grid[j] === color && !seen.has(j)){
        seen.add(j); stack.push(j);
      }
    });
  }
  if (seen.size >= 3){
    seen.forEach(j => mini.grid[j] = null);
    mini.score += seen.size * 10;
    miniScore(mini.score);
    miniMsg(`🫧 ${seen.size} gubbare phode!`);
    dropFloating();
  }
  if (!mini.grid.some(v => v)){
    mini.over = true; mini.won = true;
    miniMsg("🏆 Saaf kar diya! Score " + mini.score);
    saveScore("Bubble Shooter", mini.score + 100);
  } else if (row >= mini.rows - 2){
    mini.over = true;
    miniMsg("💀 Gubbare neeche aa gaye! Score " + mini.score);
    saveScore("Bubble Shooter", mini.score);
  }
}
function dropFloating(){
  // Upar se jude hue hi bache, baaki gir jaye
  const keep = new Set(), stack = [];
  for (let col = 0; col < mini.cols; col++)
    if (mini.grid[col]){ keep.add(col); stack.push(col); }
  while (stack.length){
    const cur = stack.pop();
    const r = Math.floor(cur / mini.cols), cc = cur % mini.cols;
    [[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]].forEach(([rr, c2]) => {
      if (rr < 0 || c2 < 0 || c2 >= mini.cols) return;
      const j = rr * mini.cols + c2;
      if (mini.grid[j] && !keep.has(j)){ keep.add(j); stack.push(j); }
    });
  }
  let dropped = 0;
  mini.grid.forEach((v, i) => {
    if (v && !keep.has(i)){ mini.grid[i] = null; dropped++; }
  });
  if (dropped){
    mini.score += dropped * 15;
    miniScore(mini.score);
    miniMsg(`🫧 ${dropped} aur gir gaye, bonus!`);
  }
}

// ---------- 9. Minesweeper ----------
function openMine(){
  stopMini();
  miniShell("💣 Minesweeper", "🚩 Khule");
  const cols = 9, rows = 11, bombs = 14;
  mini = { cols, rows, bombs, cells:[], over:false, opened:0,
    flagMode:false, raf:0, started:false };
  for (let i = 0; i < cols * rows; i++)
    mini.cells.push({ bomb:false, open:false, flag:false, near:0 });
  document.getElementById("miniArea").innerHTML = `
    <div id="mineBoard" style="display:grid;
      grid-template-columns:repeat(${cols},1fr);gap:4px;
      max-width:380px;margin:auto"></div>
    <div class="grid">
      <button class="bigbtn alt" id="flagBtn" onclick="toggleFlag()">
        🚩 Jhanda lagana: band</button>
      <button class="bigbtn" onclick="openMine()">🔄 Naya game</button>
    </div>`;
  paintMine();
  miniMsg("Dabba kholo, number batayega paas kitne bomb hai 💣");
}
function plantBombs(safe){
  let placed = 0;
  while (placed < mini.bombs){
    const i = Math.floor(Math.random() * mini.cells.length);
    const r = Math.floor(i / mini.cols), c = i % mini.cols;
    const sr = Math.floor(safe / mini.cols), sc = safe % mini.cols;
    if (mini.cells[i].bomb || (Math.abs(r - sr) <= 1 && Math.abs(c - sc) <= 1))
      continue;
    mini.cells[i].bomb = true;
    placed++;
  }
  mini.cells.forEach((cell, i) => {
    const r = Math.floor(i / mini.cols), c = i % mini.cols;
    let n = 0;
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++){
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && cc >= 0 && cc < mini.cols && rr < mini.rows &&
            mini.cells[rr * mini.cols + cc].bomb) n++;
      }
    cell.near = n;
  });
}
function paintMine(){
  const colors = ["","#42a5f5","#66bb6a","#ef5350","#ab47bc",
    "#ffa726","#26c6da","#ec407a","#bdbdbd"];
  document.getElementById("mineBoard").innerHTML =
    mini.cells.map((cell, i) => {
      let text = "", bg = "linear-gradient(145deg,#2e7d32,#1b5e20)";
      if (cell.open){
        bg = cell.bomb ? "#c62828" : "#1f2c34";
        text = cell.bomb ? "💣"
          : cell.near ? `<span style="color:${colors[cell.near]}">
              ${cell.near}</span>` : "";
      } else if (cell.flag) text = "🚩";
      return `<button onclick="mineTap(${i})" style="aspect-ratio:1;
        border:0;border-radius:7px;background:${bg};color:#fff;
        font-size:17px;font-weight:900;padding:0">${text}</button>`;
    }).join("");
  miniScore(mini.opened);
}
function toggleFlag(){
  mini.flagMode = !mini.flagMode;
  document.getElementById("flagBtn").textContent =
    "🚩 Jhanda lagana: " + (mini.flagMode ? "chalu" : "band");
}
function mineTap(i){
  if (!mini || mini.over) return;
  const cell = mini.cells[i];
  if (mini.flagMode && !cell.open){
    cell.flag = !cell.flag;
    return paintMine();
  }
  if (cell.open || cell.flag) return;
  if (!mini.started){ plantBombs(i); mini.started = true; }
  if (cell.bomb){
    mini.over = true;
    mini.cells.forEach(c => { if (c.bomb) c.open = true; });
    paintMine();
    miniMsg("💥 Bomb phat gaya! " + mini.opened + " dabbe khole the");
    saveScore("Minesweeper", mini.opened * 5);
    return;
  }
  // Khaali jagah apne aap khulti jayegi
  const stack = [i];
  while (stack.length){
    const cur = stack.pop();
    const c = mini.cells[cur];
    if (c.open || c.flag) continue;
    c.open = true;
    mini.opened++;
    if (c.near === 0){
      const r = Math.floor(cur / mini.cols), cc = cur % mini.cols;
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++){
          const rr = r + dr, c2 = cc + dc;
          if (rr >= 0 && c2 >= 0 && c2 < mini.cols && rr < mini.rows)
            stack.push(rr * mini.cols + c2);
        }
    }
  }
  paintMine();
  if (mini.opened === mini.cells.length - mini.bombs){
    mini.over = true;
    miniMsg("🏆 Saare bomb dhundh liye!");
    saveScore("Minesweeper", 200);
  }
}

// ---------- 10. Quiz ----------
const QUIZ = [
  ["Bharat ki rajdhani kya hai?",["Mumbai","New Delhi","Kolkata","Chennai"],1],
  ["Sabse bada grah kaun sa hai?",["Mangal","Prithvi","Brihaspati","Shani"],2],
  ["Paani ka formula kya hai?",["CO2","O2","H2O","NaCl"],2],
  ["Cricket me ek team me kitne khiladi?",["9","10","11","12"],2],
  ["Taj Mahal kis shahar me hai?",["Delhi","Agra","Jaipur","Lucknow"],1],
  ["Suraj kis disha se nikalta hai?",["Paschim","Uttar","Purab","Dakshin"],2],
  ["1 ghante me kitne second?",["600","3600","60","360"],1],
  ["Sabse tez jaanwar kaun sa hai?",["Sher","Ghoda","Cheeta","Hiran"],2],
  ["Computer ka dimaag kise kehte hai?",["Monitor","CPU","Keyboard","Mouse"],1],
  ["Bharat ka rashtriya phal?",["Kela","Seb","Aam","Angoor"],2],
  ["Chand par pehle kaun gaya tha?",["Yuri Gagarin","Neil Armstrong","Rakesh Sharma","Kalpana Chawla"],1],
  ["15 + 27 kitna hota hai?",["32","42","52","41"],1],
  ["Sabse lambi nadi Bharat me?",["Yamuna","Ganga","Godavari","Narmada"],1],
  ["Football me kitne khiladi ek team me?",["11","9","7","10"],0],
  ["Barf kis par pighalti hai?",["Thand","Garmi","Hawa","Paani"],1]
];
function openQuiz(){
  stopMini();
  miniShell("❓ Quiz", "✅ Sahi");
  const qs = QUIZ.slice().sort(() => Math.random() - .5).slice(0, 10);
  mini = { qs, at:0, right:0, raf:0, lock:false };
  paintQuiz();
}
function paintQuiz(){
  if (mini.at >= mini.qs.length){
    document.getElementById("miniArea").innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:64px">${mini.right >= 8 ? "🏆" :
          mini.right >= 5 ? "👍" : "📚"}</div>
        <h2>${mini.right} / ${mini.qs.length} sahi</h2>
        <button class="bigbtn" onclick="openQuiz()">🔄 Phir khelo</button>
      </div>`;
    miniMsg("Quiz khatam");
    saveScore("Quiz", mini.right * 15);
    return;
  }
  const [q, options] = mini.qs[mini.at];
  document.getElementById("miniArea").innerHTML = `
    <div class="card">
      <p style="color:#8696a0;margin:0">Sawal ${mini.at + 1} / ${mini.qs.length}</p>
      <h2 style="margin:8px 0 14px">${esc(q)}</h2>
      ${options.map((o, i) => `
        <button class="bigbtn alt" id="quizOpt${i}"
          onclick="quizAnswer(${i})" style="text-align:left">
          ${"ABCD"[i]}. ${esc(o)}</button>`).join("")}
    </div>`;
  miniScore(mini.right);
  miniMsg("Sahi jawab chuno 🤔");
}
function quizAnswer(i){
  if (!mini || mini.lock) return;
  mini.lock = true;
  const correct = mini.qs[mini.at][2];
  document.getElementById("quizOpt" + correct).style.background = "#00a884";
  document.getElementById("quizOpt" + correct).style.color = "#06281f";
  if (i === correct){
    mini.right++;
    miniMsg("✅ Sahi jawab!");
  } else {
    document.getElementById("quizOpt" + i).style.background = "#c62828";
    document.getElementById("quizOpt" + i).style.color = "#fff";
    miniMsg("❌ Galat, hara wala sahi tha");
  }
  miniScore(mini.right);
  setTimeout(() => {
    if (!mini) return;
    mini.at++; mini.lock = false; paintQuiz();
  }, 1100);
}

// ---------- 11. Aim Trainer ----------
function openAim(){
  stopMini();
  miniShell("🎯 Aim Trainer", "🎯 Nishana");
  mini = { hits:0, shots:0, timeLeft:30, over:false, raf:0, timer:0,
    target:null };
  document.getElementById("miniArea").innerHTML = `
    <div id="aimArea" style="position:relative;height:400px;
      background:radial-gradient(circle at 50% 40%,#1a2b36,#0b141a);
      border:1px solid #26363f;border-radius:18px;overflow:hidden">
      <div id="aimTarget" style="position:absolute;width:64px;height:64px;
        font-size:56px;line-height:64px;text-align:center;cursor:pointer;
        user-select:none">🎯</div>
    </div>
    <button class="bigbtn" onclick="openAim()">🔄 Phir se</button>`;
  const area = document.getElementById("aimArea");
  area.onpointerdown = e => {
    if (!mini || mini.over) return;
    if (e.target.id !== "aimTarget") mini.shots++;
  };
  document.getElementById("aimTarget").onpointerdown = e => {
    e.stopPropagation();
    if (!mini || mini.over) return;
    mini.hits++; mini.shots++;
    miniScore(mini.hits);
    placeTarget();
  };
  placeTarget();
  miniMsg("30 second me kitne nishane lagate ho 🎯");
  mini.timer = setInterval(() => {
    if (!mini) return;
    mini.timeLeft--;
    miniMsg(`⏰ ${mini.timeLeft} second bache • Nishana ${mini.hits}`);
    if (mini.timeLeft <= 0){
      clearInterval(mini.timer);
      mini.over = true;
      const acc = mini.shots
        ? Math.round(mini.hits / mini.shots * 100) : 0;
      miniMsg(`🏁 Khatam! ${mini.hits} nishana, ${acc}% sahi`);
      document.getElementById("aimTarget").style.display = "none";
      saveScore("Aim Trainer", mini.hits * 10);
    }
  }, 1000);
}
function placeTarget(){
  const area = document.getElementById("aimArea");
  const target = document.getElementById("aimTarget");
  if (!area || !target) return;
  const size = Math.max(40, 72 - mini.hits * 1.6);
  target.style.width = target.style.height = size + "px";
  target.style.fontSize = size * .88 + "px";
  target.style.lineHeight = size + "px";
  target.style.left = Math.random() * (area.clientWidth - size) + "px";
  target.style.top = Math.random() * (area.clientHeight - size) + "px";
}

// ---------- 12. Tower Stack ----------
function openTower(){
  stopMini();
  miniShell("🗼 Tower Stack", "🗼 Manzil");
  mini = { blocks:[], moving:null, dir:1, speed:2.6, over:false,
    raf:0, camY:0 };
  const { c } = miniCanvas(440);
  c.onpointerdown = () => dropBlock();
  mini.keyHandler = e => { if (e.key === " ") dropBlock(); };
  window.addEventListener("keydown", mini.keyHandler);
  miniMsg("Screen dabao, block girao. Kinara kata toh block chhota hoga 🗼");
  const colors = ["#e53935","#fb8c00","#fdd835","#43a047","#00acc1",
    "#1e88e5","#8e24aa","#ec407a"];
  mini.colors = colors;
  mini.blocks.push({ x:.22, w:.56, color:colors[0] });
  newMovingBlock();
  const loop = () => {
    if (!mini) return;
    mini.raf = requestAnimationFrame(loop);
    const { x, W, H } = miniCanvasRedraw(440);
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0d2137"); sky.addColorStop(1, "#274b63");
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = "#ffffff99";
    for (let i = 0; i < 30; i++)
      x.fillRect((i * 53) % W, (i * 37) % 200, 2, 2);
    x.fillStyle = "#fff8e1";
    x.beginPath(); x.arc(W - 46, 44, 21, 0, 7); x.fill();
    const bh = 30;
    const targetCam = Math.max(0, (mini.blocks.length - 8) * bh);
    mini.camY += (targetCam - mini.camY) * .08;
    const baseY = H - 26 + mini.camY;
    x.fillStyle = "#37474f";
    x.fillRect(0, baseY, W, H - baseY + 40);
    const drawBlock = (b, level) => {
      const y = baseY - (level + 1) * bh;
      x.fillStyle = b.color;
      x.beginPath();
      x.roundRect(b.x * W, y + 2, b.w * W, bh - 4, 5); x.fill();
      x.fillStyle = "#ffffff33";
      x.fillRect(b.x * W + 4, y + 5, b.w * W - 8, 6);
      x.fillStyle = "#00000033";
      x.fillRect(b.x * W + 4, y + bh - 9, b.w * W - 8, 5);
    };
    mini.blocks.forEach((b, i) => drawBlock(b, i));
    if (mini.moving && !mini.over){
      mini.moving.x += mini.dir * mini.speed / W * 2.4;
      if (mini.moving.x < 0){ mini.moving.x = 0; mini.dir = 1; }
      if (mini.moving.x + mini.moving.w > 1){
        mini.moving.x = 1 - mini.moving.w; mini.dir = -1;
      }
      drawBlock(mini.moving, mini.blocks.length);
    }
    if (mini.over){
      x.fillStyle = "#000000aa"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#fff"; x.font = "bold 31px sans-serif";
      x.textAlign = "center";
      x.fillText("🗼 Gir gaya!", W / 2, H / 2 - 8);
      x.font = "20px sans-serif";
      x.fillText((mini.blocks.length - 1) + " manzil banayi",
        W / 2, H / 2 + 28);
    }
  };
  mini.raf = requestAnimationFrame(loop);
}
function newMovingBlock(){
  const top = mini.blocks[mini.blocks.length - 1];
  mini.moving = { x:0, w:top.w,
    color:mini.colors[mini.blocks.length % mini.colors.length] };
  mini.dir = 1;
}
function dropBlock(){
  if (!mini || mini.over || !mini.moving) return;
  const top = mini.blocks[mini.blocks.length - 1];
  const m = mini.moving;
  const left = Math.max(m.x, top.x);
  const right = Math.min(m.x + m.w, top.x + top.w);
  const overlap = right - left;
  if (overlap <= 0){
    mini.over = true;
    miniMsg("🗼 Gir gaya! " + (mini.blocks.length - 1) + " manzil");
    saveScore("Tower Stack", (mini.blocks.length - 1) * 15);
    return;
  }
  const perfect = Math.abs(m.x - top.x) < .012;
  mini.blocks.push({ x:left, w:perfect ? top.w : overlap, color:m.color });
  miniScore(mini.blocks.length - 1);
  mini.speed = Math.min(6.5, mini.speed + .16);
  miniMsg(perfect ? "🎯 Ekdam sahi rakha!" :
    (mini.blocks.length - 1) + " manzil ho gayi");
  newMovingBlock();
}