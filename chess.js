// ===== CJR Game - chess.js =====
const PIECE_ICON = { k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" };
const PIECE_VAL = { p:100, n:320, b:330, r:500, q:900, k:20000 };
let chess = null;

function startBoard(){
  const back = "rnbqkbnr";
  const b = Array(64).fill("");
  for (let i = 0; i < 8; i++){
    b[i] = "b" + back[i];
    b[8 + i] = "bp";
    b[48 + i] = "wp";
    b[56 + i] = "w" + back[i];
  }
  return b;
}
const rowOf = i => Math.floor(i / 8), colOf = i => i % 8;
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const colorOf = p => p ? p[0] : "";
const typeOf = p => p ? p[1] : "";
const enemy = c => c === "w" ? "b" : "w";

function pseudoMoves(board, i, ep){
  const p = board[i], color = colorOf(p), type = typeOf(p);
  const r = rowOf(i), c = colOf(i), moves = [];
  const add = (rr, cc) => {
    if (!inside(rr, cc)) return false;
    const t = board[rr * 8 + cc];
    if (!t){ moves.push(rr * 8 + cc); return true; }
    if (colorOf(t) !== color) moves.push(rr * 8 + cc);
    return false;
  };
  if (type === "p"){
    const dir = color === "w" ? -1 : 1;
    const startRow = color === "w" ? 6 : 1;
    if (inside(r + dir, c) && !board[(r + dir) * 8 + c]){
      moves.push((r + dir) * 8 + c);
      if (r === startRow && !board[(r + dir * 2) * 8 + c])
        moves.push((r + dir * 2) * 8 + c);
    }
    [-1, 1].forEach(dc => {
      const rr = r + dir, cc = c + dc;
      if (!inside(rr, cc)) return;
      const t = board[rr * 8 + cc];
      if ((t && colorOf(t) !== color) || rr * 8 + cc === ep)
        moves.push(rr * 8 + cc);
    });
  } else if (type === "n"){
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]
      .forEach(([dr, dc]) => add(r + dr, c + dc));
  } else if (type === "k"){
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++)
        if (dr || dc) add(r + dr, c + dc);
  } else {
    const dirs = type === "r" ? [[-1,0],[1,0],[0,-1],[0,1]]
      : type === "b" ? [[-1,-1],[-1,1],[1,-1],[1,1]]
      : [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
    dirs.forEach(([dr, dc]) => {
      let rr = r + dr, cc = c + dc;
      while (add(rr, cc)){ rr += dr; cc += dc; }
    });
  }
  return moves;
}
function kingIndex(board, color){
  return board.findIndex(p => p === color + "k");
}
function inCheck(board, color, ep = -1){
  const k = kingIndex(board, color);
  if (k < 0) return false;
  for (let i = 0; i < 64; i++)
    if (board[i] && colorOf(board[i]) !== color)
      if (pseudoMoves(board, i, ep).includes(k)) return true;
  return false;
}
function legalMoves(board, i, ep){
  const color = colorOf(board[i]);
  return pseudoMoves(board, i, ep).filter(to => {
    const copy = board.slice();
    copy[to] = copy[i]; copy[i] = "";
    return !inCheck(copy, color);
  });
}
function allLegal(board, color, ep){
  const out = [];
  for (let i = 0; i < 64; i++)
    if (board[i] && colorOf(board[i]) === color)
      legalMoves(board, i, ep).forEach(to => out.push([i, to]));
  return out;
}
function applyMove(state, from, to){
  const board = state.board.slice();
  let piece = board[from];
  const captured = board[to];
  // En passant se mara
  if (typeOf(piece) === "p" && to === state.ep && !captured)
    board[to + (colorOf(piece) === "w" ? 8 : -8)] = "";
  board[to] = piece; board[from] = "";
  // Pawn aakhir tak gaya toh Rani ban gaya
  if (typeOf(piece) === "p" && (rowOf(to) === 0 || rowOf(to) === 7))
    board[to] = colorOf(piece) + "q";
  const ep = typeOf(piece) === "p" && Math.abs(rowOf(to) - rowOf(from)) === 2
    ? (from + to) / 2 : -1;
  return { board, ep, captured };
}
function evaluate(board){
  let s = 0;
  board.forEach(p => {
    if (p) s += (colorOf(p) === "w" ? 1 : -1) * PIECE_VAL[typeOf(p)];
  });
  return s;
}
function botBest(state, depth){
  const moves = allLegal(state.board, "b", state.ep);
  if (!moves.length) return null;
  let best = null, bestScore = Infinity;
  moves.sort(() => Math.random() - .5);
  for (const [from, to] of moves){
    const next = applyMove(state, from, to);
    const score = search(next, depth - 1, true);
    if (score < bestScore){ bestScore = score; best = [from, to]; }
  }
  return best;
}
function search(state, depth, whiteTurn){
  if (depth === 0) return evaluate(state.board);
  const color = whiteTurn ? "w" : "b";
  const moves = allLegal(state.board, color, state.ep);
  if (!moves.length)
    return inCheck(state.board, color) ? (whiteTurn ? -99999 : 99999) : 0;
  let best = whiteTurn ? -Infinity : Infinity;
  for (const [from, to] of moves){
    const s = search(applyMove(state, from, to), depth - 1, !whiteTurn);
    best = whiteTurn ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}

// ---------- Screen ----------
function openChess(){
  openSub(`
    <div class="grid">
      <div class="tile" onclick="startChessBot()">
        <div class="em">🤖</div><b>Bot ke saath</b><span>Turant khelo</span></div>
      <div class="tile" onclick="chessOnlineMenu()">
        <div class="em">🌐</div><b>Online dost ke saath</b><span>Code se judo</span></div>
    </div>
    <div id="chessArea" style="margin-top:14px"></div>`, "♟️ Chess");
}
function chessHtml(){
  return `
    <div class="scoreBar">
      <div><b id="chessTurn">Safed ki baari</b><span id="chessMode"></span></div>
      <div><b id="chessCaptured">-</b><span>Maare hue</span></div>
    </div>
    <div class="chessBoard" id="chessBoard"></div>
    <p id="chessMsg" style="text-align:center;color:#ffd279;min-height:22px"></p>
    <button class="bigbtn alt" onclick="openChess()">🔄 Naya game</button>`;
}
function paintChess(){
  const box = document.getElementById("chessBoard");
  if (!box || !chess) return;
  const flip = chess.myColor === "b";
  const order = [...Array(64).keys()];
  if (flip) order.reverse();
  const hints = chess.sel >= 0
    ? legalMoves(chess.board, chess.sel, chess.ep) : [];
  box.innerHTML = order.map(i => {
    const p = chess.board[i];
    const light = (rowOf(i) + colOf(i)) % 2 === 0;
    const cls = ["sq", light ? "light" : "dark",
      i === chess.sel ? "sel" : "",
      hints.includes(i) ? "hint" : "",
      chess.last.includes(i) ? "last" : ""].join(" ");
    const style = p
      ? `color:${colorOf(p) === "w" ? "#fff" : "#111"};
         text-shadow:0 1px 2px #0009` : "";
    return `<div class="${cls}" style="${style}"
      onclick="tapSquare(${i})">${p ? PIECE_ICON[typeOf(p)] : ""}</div>`;
  }).join("");
  document.getElementById("chessTurn").textContent =
    chess.over ? "Game khatam"
    : (chess.turn === "w" ? "⚪ Safed ki baari" : "⚫ Kaale ki baari");
  document.getElementById("chessMode").textContent = chess.modeText;
  document.getElementById("chessCaptured").textContent =
    chess.captured.map(p => PIECE_ICON[typeOf(p)]).join("") || "-";
  document.getElementById("chessMsg").textContent = chess.msg || "";
}
function newChess(mode, myColor, modeText){
  chess = { board: startBoard(), ep: -1, turn: "w", sel: -1,
    last: [], captured: [], over: false, mode, myColor, modeText,
    msg: "", code: "", unsub: null };
  document.getElementById("chessArea").innerHTML = chessHtml();
  paintChess();
}
function finishIfOver(){
  const moves = allLegal(chess.board, chess.turn, chess.ep);
  if (moves.length) {
    chess.msg = inCheck(chess.board, chess.turn) ? "⚠️ Shah! Bachao" : "";
    return false;
  }
  chess.over = true;
  if (inCheck(chess.board, chess.turn)){
    const winner = enemy(chess.turn);
    chess.msg = winner === chess.myColor
      ? "🏆 Shahmat! Tum jeet gaye" : "😢 Shahmat! Haar gaye";
    if (winner === chess.myColor) saveScore("Chess", 100);
  } else chess.msg = "🤝 Barabari ho gayi";
  return true;
}
function doMove(from, to){
  const next = applyMove(chess, from, to);
  if (next.captured) chess.captured.push(next.captured);
  chess.board = next.board; chess.ep = next.ep;
  chess.last = [from, to]; chess.sel = -1;
  chess.turn = enemy(chess.turn);
  finishIfOver();
  paintChess();
}
function tapSquare(i){
  if (!chess || chess.over) return;
  if (chess.turn !== chess.myColor) return;
  const p = chess.board[i];
  if (chess.sel >= 0 &&
      legalMoves(chess.board, chess.sel, chess.ep).includes(i)){
    const from = chess.sel;
    doMove(from, i);
    if (chess.mode === "bot" && !chess.over){
      chess.msg = "🤖 Bot soch raha hai..."; paintChess();
      setTimeout(() => {
        const mv = botBest(chess, 2);
        if (mv) doMove(mv[0], mv[1]);
      }, 350);
    }
    if (chess.mode === "online") pushOnlineMove();
    return;
  }
  chess.sel = p && colorOf(p) === chess.myColor ? i : -1;
  paintChess();
}

// ---------- Bot ----------
function startChessBot(){
  newChess("bot", "w", "🤖 Bot ke saath, tum safed");
}

// ---------- Online ----------
function chessOnlineMenu(){
  document.getElementById("chessArea").innerHTML = `
    <div class="card">
      <b>Naya online game banao</b>
      <p style="color:#8696a0;font-size:13px">
      Code banega, dost ko bhej do. Tum safed rahoge.</p>
      <button class="bigbtn" onclick="createOnlineChess()">
        🌐 Code banao</button>
      <div class="orLine"><span>ya</span></div>
      <b>Dost ke code se judo</b>
      <input id="chessCodeInput" placeholder="Code likho, jaise CJR123"
        style="text-transform:uppercase">
      <button class="bigbtn alt" onclick="joinOnlineChess()">
        🤝 Jud jao</button>
      <p id="chessOnlineMsg" style="color:#ffd279"></p>
    </div>`;
}
async function createOnlineChess(){
  const code = "CJR" + Math.floor(100 + Math.random() * 900);
  newChess("online", "w", "🌐 Online, code " + code);
  chess.code = code;
  chess.msg = "Code dost ko bhejo: " + code + " ⏳ uska intezaar hai";
  paintChess();
  await createChessRoom(code, {
    board: chess.board, ep: -1, turn: "w", last: [], captured: [],
    guest: "", guestName: ""
  });
  watchOnline();
}
async function joinOnlineChess(){
  const code = document.getElementById("chessCodeInput")
    .value.trim().toUpperCase();
  const msg = document.getElementById("chessOnlineMsg");
  if (!code) return msg.textContent = "Code likho pehle";
  const room = await getChessRoom(code);
  if (!room) return msg.textContent = "Ye code nahi mila, sahi likho";
  if (room.guest && room.guest !== me.uid)
    return msg.textContent = "Is game me pehle se do khiladi hai";
  newChess("online", "b", "🌐 Online, code " + code);
  chess.code = code;
  chess.board = room.board; chess.turn = room.turn;
  chess.ep = room.ep; chess.last = room.last || [];
  chess.captured = room.captured || [];
  chess.msg = "Jud gaye 🤝 Tum kaale ho";
  paintChess();
  await updateChessRoom(code,
    { guest: me.uid, guestName: myProfile.name || "Dost" });
  watchOnline();
}
function watchOnline(){
  if (chess.unsub) chess.unsub();
  chess.unsub = watchChessRoom(chess.code, room => {
    if (!room || !chess) return;
    if (room.turn === chess.myColor || chess.turn !== chess.myColor){
      chess.board = room.board; chess.turn = room.turn;
      chess.ep = room.ep; chess.last = room.last || [];
      chess.captured = room.captured || [];
      chess.sel = -1;
      if (room.guestName && chess.myColor === "w")
        chess.msg = "🤝 " + room.guestName + " jud gaya";
      finishIfOver();
      paintChess();
    }
  });
}
async function pushOnlineMove(){
  try {
    await updateChessRoom(chess.code, {
      board: chess.board, ep: chess.ep, turn: chess.turn,
      last: chess.last, captured: chess.captured
    });
  } catch(e){ chess.msg = "Move nahi gaya: " + e.message; paintChess(); }
}