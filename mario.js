// ===== CJR Game - mario.js =====
// Character GLB library se aate hai, kuch upload nahi karna
const MARIO_CHARS = [
  { id:"robot", em:"🤖", name:"Robot", note:"Nach bhi leta hai",
    url:"https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb",
    scale:0.55, turn:0 },
  { id:"xbot", em:"🦸", name:"X-Bot", note:"Tez bhaagta hai",
    url:"https://threejs.org/examples/models/gltf/Xbot.glb",
    scale:1, turn:Math.PI },
  { id:"michelle", em:"💃", name:"Michelle", note:"Style wali",
    url:"https://threejs.org/examples/models/gltf/Michelle.glb",
    scale:1, turn:Math.PI }
];
let mario = null;

function openMario(){
  const saved = localStorage.getItem("marioChar") || "robot";
  openSub(`
    <b>Apna character chuno</b>
    <div class="charGrid">
      ${MARIO_CHARS.map(c => `
        <div class="charCard ${c.id === saved ? "on" : ""}"
          id="char-${c.id}" onclick="pickMarioChar('${c.id}')">
          <div class="em">${c.em}</div><b>${c.name}</b><span>${c.note}</span>
        </div>`).join("")}
    </div>
    <button class="bigbtn" onclick="startMario()">▶️ Game shuru karo</button>
    <div id="marioArea"></div>`, "🍄 Mario 3D");
}
function pickMarioChar(id){
  localStorage.setItem("marioChar", id);
  MARIO_CHARS.forEach(c =>
    document.getElementById("char-" + c.id)
      .classList.toggle("on", c.id === id));
}

function startMario(){
  stopMario();
  const char = MARIO_CHARS.find(
    c => c.id === (localStorage.getItem("marioChar") || "robot"));
  document.getElementById("marioArea").innerHTML = `
    <div class="scoreBar">
      <div><b id="marioCoins">0</b><span>🪙 Coin</span></div>
      <div><b id="marioTime">60</b><span>⏰ Second</span></div>
      <div><b>${char.em} ${char.name}</b><span>Character</span></div>
    </div>
    <canvas id="marioCanvas" class="gameCanvas" height="380"></canvas>
    <p id="marioMsg" style="text-align:center;color:#ffd279">
      Character aa raha hai library se... ⏳</p>
    <div class="pad">
      <span></span><button data-k="up">⬆️</button><span></span>
      <button data-k="left">⬅️</button>
      <button data-k="jump">🅰️</button>
      <button data-k="right">➡️</button>
      <span></span><button data-k="down">⬇️</button><span></span>
    </div>
    <p style="text-align:center;color:#8696a0;font-size:13px">
    Computer par teer wale button aur Space bhi chalega</p>`;

  const canvas = document.getElementById("marioCanvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true });
  renderer.setSize(canvas.clientWidth, 380);
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 30, 90);
  const camera = new THREE.PerspectiveCamera(
    55, canvas.clientWidth / 380, .1, 200);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a7d44, .95));
  const sun = new THREE.DirectionalLight(0xffffff, .9);
  sun.position.set(12, 22, 10);
  sun.castShadow = true;
  scene.add(sun);

  // Zameen, ghaas wali patti
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(70, 1, 70),
    new THREE.MeshLambertMaterial({ color:0x43a047 }));
  ground.position.y = -.5;
  ground.receiveShadow = true;
  scene.add(ground);
  for (let i = -3; i <= 3; i++){
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(70, .06, 2),
      new THREE.MeshLambertMaterial({ color: i % 2 ? 0x4caf50 : 0x388e3c }));
    strip.position.set(0, .03, i * 9);
    scene.add(strip);
  }
  // Eent wale dabbe aur pipe
  const blocks = [];
  const blockAt = (x, y, z, color = 0xc62828) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2),
      new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    scene.add(m); blocks.push(m);
    return m;
  };
  blockAt(-6, 1, -8); blockAt(-4, 1, -8, 0xef6c00);
  blockAt(-6, 3, -8, 0xf9a825); blockAt(7, 1, -12);
  blockAt(9, 1, -12, 0x6a1b9a); blockAt(0, 1, -20, 0x1565c0);
  blockAt(-12, 1, 4, 0x00897b); blockAt(12, 1, 6, 0xad1457);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.4, 20),
    new THREE.MeshLambertMaterial({ color:0x2e7d32 }));
  pipe.position.set(5, 1.7, 2); pipe.castShadow = true;
  scene.add(pipe); blocks.push(pipe);
  // Ped
  for (let i = 0; i < 14; i++){
    const x = (Math.random() - .5) * 60, z = (Math.random() - .5) * 60;
    if (Math.abs(x) < 6 && Math.abs(z) < 6) continue;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.3, .4, 2, 8),
      new THREE.MeshLambertMaterial({ color:0x6d4c41 }));
    trunk.position.set(x, 1, z); scene.add(trunk);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 10),
      new THREE.MeshLambertMaterial({ color:0x2e7d32 }));
    leaf.position.set(x, 3.2, z); leaf.castShadow = true; scene.add(leaf);
  }
  // Coin
  const coins3d = [];
  const coinGeo = new THREE.CylinderGeometry(.55, .55, .12, 20);
  const coinMat = new THREE.MeshLambertMaterial({ color:0xffd600 });
  for (let i = 0; i < 24; i++){
    const c = new THREE.Mesh(coinGeo, coinMat);
    c.rotation.x = Math.PI / 2;
    c.position.set((Math.random() - .5) * 52, 1.1,
      (Math.random() - .5) * 52);
    scene.add(c); coins3d.push(c);
  }
  // Jhanda, aakhir wala
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 7, 8),
    new THREE.MeshLambertMaterial({ color:0xeeeeee }));
  pole.position.set(0, 3.5, -28); scene.add(pole);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, .08),
    new THREE.MeshLambertMaterial({ color:0xc62828 }));
  flag.position.set(1.25, 6.1, -28); scene.add(flag);

  mario = { renderer, scene, camera, coins3d, blocks, char,
    player:null, mixer:null, actions:{}, current:"",
    keys:{}, angle:Math.PI, vy:0, grounded:true,
    coinCount:0, timeLeft:60, over:false,
    clock:new THREE.Clock(), raf:0, timer:0 };

  // Character library se lao
  new THREE.GLTFLoader().load(char.url, gltf => {
    if (!mario) return;
    const model = gltf.scene;
    model.scale.setScalar(char.scale);
    model.traverse(o => { if (o.isMesh) o.castShadow = true; });
    scene.add(model);
    mario.player = model;
    mario.mixer = new THREE.AnimationMixer(model);
    gltf.animations.forEach(clip => {
      mario.actions[clip.name.toLowerCase()] =
        mario.mixer.clipAction(clip);
    });
    document.getElementById("marioMsg").textContent =
      "🪙 Coin ikatthe karo, 60 second hai!";
  }, undefined, () => {
    // Library na khule toh dabba wala character, game rukega nahi
    if (!mario) return;
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.1, .6),
      new THREE.MeshLambertMaterial({ color:0xc62828 }));
    body.position.y = .95; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.42, 14, 12),
      new THREE.MeshLambertMaterial({ color:0xffcc99 }));
    head.position.y = 1.85; g.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .22, 14),
      new THREE.MeshLambertMaterial({ color:0xc62828 }));
    cap.position.y = 2.18; g.add(cap);
    scene.add(g);
    mario.player = g;
    document.getElementById("marioMsg").textContent =
      "Library nahi khuli, dabba wala character de diya 🪙";
  });

  // Button aur keyboard
  document.querySelectorAll("#marioArea .pad button").forEach(btn => {
    const k = btn.dataset.k;
    const on = e => { e.preventDefault(); mario.keys[k] = true; };
    const off = () => { if (mario) mario.keys[k] = false; };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
  });
  mario.keyHandler = e => {
    if (!mario) return;
    const map = { ArrowUp:"up", ArrowDown:"down", ArrowLeft:"left",
      ArrowRight:"right", " ":"jump" };
    if (map[e.key]){ mario.keys[map[e.key]] = e.type === "keydown";
      e.preventDefault(); }
  };
  window.addEventListener("keydown", mario.keyHandler);
  window.addEventListener("keyup", mario.keyHandler);

  mario.timer = setInterval(() => {
    if (!mario || mario.over) return;
    mario.timeLeft--;
    const el = document.getElementById("marioTime");
    if (el) el.textContent = mario.timeLeft;
    if (mario.timeLeft <= 0) endMario("⏰ Time khatam!");
  }, 1000);

  const playAnim = name => {
    if (!mario.mixer || mario.current === name) return;
    const next = mario.actions[name] ||
      Object.entries(mario.actions)
        .find(([k]) => k.includes(name))?.[1];
    if (!next) return;
    const prev = mario.actions[mario.current];
    next.reset().fadeIn(.18).play();
    if (prev) prev.fadeOut(.18);
    mario.current = name;
  };

  const loop = () => {
    if (!mario) return;
    mario.raf = requestAnimationFrame(loop);
    const dt = Math.min(mario.clock.getDelta(), .05);
    if (mario.mixer) mario.mixer.update(dt);
    const p = mario.player;
    if (p && !mario.over){
      let mx = 0, mz = 0;
      if (mario.keys.up) mz -= 1;
      if (mario.keys.down) mz += 1;
      if (mario.keys.left) mx -= 1;
      if (mario.keys.right) mx += 1;
      const moving = mx || mz;
      if (moving){
        const len = Math.hypot(mx, mz);
        p.position.x += mx / len * 8 * dt;
        p.position.z += mz / len * 8 * dt;
        mario.angle = Math.atan2(mx, mz);
        playAnim("run");
        if (!mario.actions.run && !mario.actions["running"])
          playAnim("walk");
      } else playAnim("idle");
      p.position.x = Math.max(-33, Math.min(33, p.position.x));
      p.position.z = Math.max(-33, Math.min(33, p.position.z));
      p.rotation.y += ((mario.angle + char.turn) - p.rotation.y) * .22;

      // Kudna aur girna
      if (mario.keys.jump && mario.grounded){
        mario.vy = 8.5; mario.grounded = false;
        playAnim("jump");
      }
      mario.vy -= 22 * dt;
      p.position.y += mario.vy * dt;
      if (p.position.y <= 0){
        p.position.y = 0; mario.vy = 0; mario.grounded = true;
      }
      // Coin lena
      mario.coins3d.forEach(c => {
        if (!c.visible) return;
        c.rotation.z += dt * 4;
        if (c.position.distanceTo(
            new THREE.Vector3(p.position.x, 1.1, p.position.z)) < 1.3){
          c.visible = false;
          mario.coinCount++;
          document.getElementById("marioCoins").textContent =
            mario.coinCount;
        }
      });
      // Jhande tak pahuncha toh jeet
      if (Math.abs(p.position.x) < 2 && p.position.z < -26)
        endMario("🏁 Jhande tak pahunch gaye!");
      camera.position.lerp(new THREE.Vector3(
        p.position.x, p.position.y + 8, p.position.z + 12), .08);
      camera.lookAt(p.position.x, p.position.y + 1.4, p.position.z);
    } else {
      camera.position.set(0, 8, 13);
      camera.lookAt(0, 1.4, 0);
    }
    renderer.render(scene, camera);
  };
  loop();
}
function endMario(text){
  if (!mario || mario.over) return;
  mario.over = true;
  const score = mario.coinCount * 10 + Math.max(0, mario.timeLeft);
  document.getElementById("marioMsg").innerHTML =
    `${text}<br>🪙 ${mario.coinCount} coin, score ${score}`;
  saveScore("Mario 3D", score);
}
function stopMario(){
  if (!mario) return;
  cancelAnimationFrame(mario.raf);
  clearInterval(mario.timer);
  window.removeEventListener("keydown", mario.keyHandler);
  window.removeEventListener("keyup", mario.keyHandler);
  mario.renderer.dispose();
  mario = null;
}