// ===== CJR Monster - sound.js =====
// Har Land ki dhun alag, kadam, ball, jeet, haar ki awaaz
// Koi sound file nahi chahiye, phone ke andar awaaz banti hai

let audioCtx = null, musicTimer = null, musicStep = 0, nowMusic = "";
let soundOn = localStorage.getItem("monSound") !== "off";

function initAudio(){
  if (audioCtx){
    if (audioCtx.state === "suspended") audioCtx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) audioCtx = new AC();
}
// Pehla button dabate hi sound chalu, browser ka niyam hai
document.addEventListener("pointerdown", initAudio);

// Ek sur bajana
function tone(freq, dur, type = "sine", vol = .12, slideTo = null, delay = 0){
  if (!soundOn || !audioCtx) return;
  const t = audioCtx.currentTime + delay;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(audioCtx.destination);
  o.start(t);
  o.stop(t + dur + .02);
}

// Hawa, paani, ghaas jaisi awaaz
function noiseSnd(dur, vol = .08, freq = 800){
  if (!soundOn || !audioCtx) return;
  const len = Math.floor(audioCtx.sampleRate * dur);
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const f = audioCtx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(vol, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + dur);
  src.connect(f).connect(g).connect(audioCtx.destination);
  src.start();
}

// Chhoti awaazein, naam bolke bajao
function sfx(name){
  initAudio();
  if (name === "click") tone(700, .07, "triangle", .08);
  if (name === "stepGrass") noiseSnd(.12, .05, 1800);
  if (name === "stepWater"){ noiseSnd(.18, .09, 600); tone(300, .15, "sine", .05, 180); }
  if (name === "stepPath") noiseSnd(.07, .04, 400);
  if (name === "wild"){
    tone(220, .35, "sawtooth", .12, 660);
    tone(660, .3, "square", .07, 440, .18);
  }
  if (name === "attack"){ noiseSnd(.22, .14, 1200); tone(500, .22, "sawtooth", .1, 120); }
  if (name === "hurt") tone(300, .25, "square", .1, 140);
  if (name === "ball"){
    tone(500, .45, "sine", .1, 1200);
    [0, .35, .7].forEach(d => tone(180, .1, "triangle", .13, null, .55 + d));
  }
  if (name === "catch")
    [523,659,784,1047].forEach((f,i) => tone(f, .28, "triangle", .13, null, i * .14));
  if (name === "escape") tone(600, .4, "sine", .1, 220);
  if (name === "win")
    [392,523,659,784].forEach((f,i) => tone(f, .3, "triangle", .12, null, i * .13));
  if (name === "lose")
    [392,330,262,196].forEach((f,i) => tone(f, .35, "triangle", .11, null, i * .18));
  if (name === "coin"){
    tone(1320, .09, "square", .07);
    tone(1760, .16, "square", .07, null, .08);
  }
  if (name === "levelup")
    [523,659,784,1047,1319].forEach((f,i) => tone(f, .25, "triangle", .12, null, i * .1));
  if (name === "heal")
    [440,554,659].forEach((f,i) => tone(f, .3, "sine", .1, null, i * .12));
}

// Har jagah ki dhun, sur aur raftaar alag
const MUSIC = {
  Earth: { notes:[262,330,392,330,294,392,440,392], speed:420, type:"triangle", vol:.055 },
  Water: { notes:[294,370,440,370,330,440,494,440], speed:500, type:"sine",     vol:.06 },
  Fire:  { notes:[196,233,294,233,175,262,294,233], speed:360, type:"sawtooth", vol:.035 },
  Air:   { notes:[330,392,494,392,440,494,587,494], speed:380, type:"sine",     vol:.05 },
  Ghost: { notes:[220,220,208,196,185,196,165,147], speed:650, type:"sine",     vol:.065 },
  Sky:   { notes:[392,494,587,659,587,494,440,494], speed:400, type:"triangle", vol:.055 },
  Battle:{ notes:[262,262,330,262,294,294,392,330], speed:240, type:"square",   vol:.04 },
  Menu:  { notes:[330,392,440,392,330,294,330,392], speed:460, type:"triangle", vol:.05 }
};

function playMusic(name){
  if (nowMusic === name && musicTimer) return;
  stopMusic();
  nowMusic = name;
  const m = MUSIC[name];
  if (!m) return;
  const tick = () => {
    initAudio();
    if (soundOn && audioCtx){
      tone(m.notes[musicStep % m.notes.length],
           m.speed / 1000 * 1.6, m.type, m.vol);
      // Jagah ki awaaz beech beech me
      if (musicStep % 8 === 4){
        if (name === "Earth" || name === "Sky") tone(1560, .12, "sine", .04, 1900);
        if (name === "Water") noiseSnd(.7, .045, 500);
        if (name === "Fire") noiseSnd(.25, .06, 900);
        if (name === "Air") noiseSnd(.9, .04, 1100);
        if (name === "Ghost") tone(880, .8, "sine", .035, 840);
        if (name === "Battle") noiseSnd(.12, .09, 180);
      }
    }
    musicStep++;
    musicTimer = setTimeout(tick, m.speed);
  };
  tick();
}

function stopMusic(){
  if (musicTimer) clearTimeout(musicTimer);
  musicTimer = null;
  musicStep = 0;
}

function toggleSound(){
  soundOn = !soundOn;
  localStorage.setItem("monSound", soundOn ? "on" : "off");
  showToast(soundOn ? "🔊 Sound chalu" : "🔇 Sound band");
  if (soundOn && nowMusic){
    const n = nowMusic;
    nowMusic = "";
    playMusic(n);
  }
}