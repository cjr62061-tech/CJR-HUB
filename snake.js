// ===== CJR Game - snake.js =====
let snake = null;
const SNAKE_FOODS = ["🍎","🍌","🍇","🍓","🍉","🥭","🍊","🍒"];

function openSnake(){
  openSub(`
    <div class="scoreBar">
      <div><b id="snakeScore">0</b><span>🐍 Score</span></div>
      <div><b id="snakeLen">3</b><span>📏 Lambai</span></div>
      <div><b>${+localStorage.getItem("best_Snake") || 0}</b>
        <span>🏆 Sabse zyada</span></div>
    </div>
    <canvas id="snakeCanvas" class="gameCanvas" height="400"
      style="background:#07130c"></canvas>
    <p id="snakeMsg" style="text-align:center;color:#ffd279">
      Phal khao, deewar aur apni poonch se bacho 🍎</p>
    <div class="pad">
      <span></span><button onclick="snakeTurn(0,-1)">⬆️</button><span></span>
      <button onclick="snakeTurn(-1,0)">⬅️</button>
      <button onclick="snakeTurn(0,1)">⬇️</button>
      <button onclick="snakeTurn(1,0)">➡️</button>
    </div>
    <div class="grid3">
      <button class="bigbtn alt" onclick="startSnake(190)">🐢 Dheere</button>
      <button class="bigbtn" onclick="startSnake(130)">▶️ Normal</button>
      <button class="bigbtn alt" onclick="startSnake(85)">🚀 Tez</button>
    </div>`, "🐍 Snake");
  drawSnakeBoard();
}

function newFood(){
  while (true){
    const f = { x: Math.floor(Math.random() * snake.cols),
      y: Math.floor(Math.random() * snake.rows),
      em: SNAKE_FOODS[Math.floor(Math.random() * SNAKE_FOODS.length)],
      bonus: Math.random() < .14 };
    if (!snake.body.some(b => b.x === f.x && b.y === f.y)) return f;
  }
}
function startSnake(speed){
  stopSnake();
  snake = { cols:20, rows:20, speed, over:false, score:0,
    body:[{x:10,y:10},{x:9,y:10},{x:8,y:10}],
    dir:{x:1,y:0}, nextDir:{x:1,y:0}, timer:0, bonusTimer:0 };
  snake.food = newFood();
  document.getElementById("snakeMsg").textContent = "Chal pada 🐍";
  document.getElementById("snakeScore").textContent = "0";
  document.getElementById("snakeLen").textContent = "3";

  const canvas = document.getElementById("snakeCanvas");
  let tx = 0, ty = 0;
  canvas.ontouchstart = e => {
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  };
  canvas.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) snakeTurn(dx > 0 ? 1 : -1, 0);
    else snakeTurn(0, dy > 0 ? 1 : -1);
  };
  snake.keyHandler = e => {
    const map = { ArrowUp:[0,-1], ArrowDown:[0,1],
      ArrowLeft:[-1,0], ArrowRight:[1,0],
      w:[0,-1], s:[0,1], a:[-1,0], d:[1,0] };
    if (map[e.key]){ snakeTurn(...map[e.key]); e.preventDefault(); }
  };
  window.addEventListener("keydown", snake.keyHandler);
  snake.timer = setInterval(stepSnake, speed);
  drawSnakeBoard();
}
function snakeTurn(x, y){
  if (!snake || snake.over) return;
  // Ulta ghumna mana hai, apne me ghus jayega
  if (snake.dir.x === -x && snake.dir.y === -y) return;
  snake.nextDir = { x, y };
}
function stepSnake(){
  if (!snake || snake.over) return;
  snake.dir = snake.nextDir;
  const head = { x: snake.body[0].x + snake.dir.x,
    y: snake.body[0].y + snake.dir.y };
  if (head.x < 0 || head.y < 0 ||
      head.x >= snake.cols || head.y >= snake.rows ||
      snake.body.some(b => b.x === head.x && b.y === head.y))
    return endSnake();
  snake.body.unshift(head);
  if (head.x === snake.food.x && head.y === snake.food.y){
    const gain = snake.food.bonus ? 50 : 10;
    snake.score += gain;
    document.getElementById("snakeScore").textContent = snake.score;
    document.getElementById("snakeMsg").textContent = snake.food.bonus
      ? "⭐ Bonus phal! 50 number" : snake.food.em + " Khaya! +10";
    snake.food = newFood();
    // Har 5 phal par thoda tez
    if (snake.body.length % 5 === 0 && snake.speed > 65){
      snake.speed -= 8;
      clearInterval(snake.timer);
      snake.timer = setInterval(stepSnake, snake.speed);
    }
  } else snake.body.pop();
  document.getElementById("snakeLen").textContent = snake.body.length;
  drawSnakeBoard();
}
function drawSnakeBoard(){
  const c = document.getElementById("snakeCanvas");
  if (!c) return;
  const size = Math.min(c.clientWidth, 460);
  c.width = size * 2; c.height = size * 2;
  c.style.height = size + "px";
  const x = c.getContext("2d");
  x.scale(2, 2);
  const cell = size / 20;
  // Board, halki jaali
  for (let r = 0; r < 20; r++)
    for (let col = 0; col < 20; col++){
      x.fillStyle = (r + col) % 2 ? "#0a1f12" : "#0d2817";
      x.fillRect(col * cell, r * cell, cell, cell);
    }
  if (!snake){
    x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = "64px sans-serif";
    x.fillText("🐍", size / 2, size / 2 - 8);
    x.font = "bold 19px sans-serif";
    x.fillText("Neeche se speed chuno", size / 2, size / 2 + 36);
    return;
  }
  // Phal
  const f = snake.food;
  const pulse = 1 + Math.sin(Date.now() / 160) * .12;
  x.font = `${cell * 1.05 * pulse}px sans-serif`;
  x.textAlign = "center"; x.textBaseline = "middle";
  if (f.bonus){
    x.fillStyle = "#ffd60055";
    x.beginPath();
    x.arc((f.x + .5) * cell, (f.y + .5) * cell, cell * .72, 0, 7);
    x.fill();
    x.fillText("⭐", (f.x + .5) * cell, (f.y + .52) * cell);
  } else x.fillText(f.em, (f.x + .5) * cell, (f.y + .54) * cell);
  // Saanp, poonch se sir tak, chamakta hua
  snake.body.slice().reverse().forEach((b, ri) => {
    const i = snake.body.length - 1 - ri;
    const t = i / Math.max(1, snake.body.length - 1);
    const r = cell * (.46 - t * .17);
    const cx = (b.x + .5) * cell, cy = (b.y + .5) * cell;
    x.fillStyle = i === 0 ? "#00e676"
      : `rgb(${Math.round(0 + t * 40)},${Math.round(200 - t * 90)},90)`;
    x.shadowColor = "#00e676"; x.shadowBlur = i === 0 ? 16 : 7;
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.shadowBlur = 0;
    if (i === 0){
      // Aankhen, jis taraf ja raha hai udhar
      const ex = snake.dir.x * cell * .13, ey = snake.dir.y * cell * .13;
      const sideX = snake.dir.y * cell * .17, sideY = snake.dir.x * cell * .17;
      x.fillStyle = "#fff";
      [[1,1],[-1,-1]].forEach(([sx, sy]) => {
        x.beginPath();
        x.arc(cx + ex + sideX * sx, cy + ey + sideY * sy,
          cell * .13, 0, 7); x.fill();
        x.fillStyle = "#111";
        x.beginPath();
        x.arc(cx + ex * 1.7 + sideX * sx, cy + ey * 1.7 + sideY * sy,
          cell * .065, 0, 7); x.fill();
        x.fillStyle = "#fff";
      });
      // Jeebh
      x.strokeStyle = "#e53935"; x.lineWidth = 2.4;
      x.beginPath();
      x.moveTo(cx + snake.dir.x * r, cy + snake.dir.y * r);
      x.lineTo(cx + snake.dir.x * (r + cell * .3),
        cy + snake.dir.y * (r + cell * .3));
      x.stroke();
    }
  });
  x.textBaseline = "alphabetic";
  if (snake.over){
    x.fillStyle = "#000000b3"; x.fillRect(0, 0, size, size);
    x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = "52px sans-serif";
    x.fillText("💀", size / 2, size / 2 - 34);
    x.font = "bold 30px sans-serif";
    x.fillText("Khatam!", size / 2, size / 2 + 12);
    x.font = "19px sans-serif";
    x.fillText("Score " + snake.score, size / 2, size / 2 + 44);
  }
}
function endSnake(){
  if (!snake || snake.over) return;
  snake.over = true;
  clearInterval(snake.timer);
  document.getElementById("snakeMsg").textContent =
    `💀 Khatam! Score ${snake.score}, lambai ${snake.body.length}`;
  saveScore("Snake", snake.score);
  drawSnakeBoard();
}
function stopSnake(){
  if (!snake) return;
  clearInterval(snake.timer);
  window.removeEventListener("keydown", snake.keyHandler);
  snake = null;
}