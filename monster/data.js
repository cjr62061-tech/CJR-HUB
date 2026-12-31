// ===== CJR Monster - data.js =====
// 72 monster, 8 type, power, Land, Bag, pakde hue monster

const MON_TYPES = {
  Fire:    { em:"🔥", color:"#ff7043", strong:"Earth", weak:"Water" },
  Water:   { em:"💧", color:"#42a5f5", strong:"Fire", weak:"Electric" },
  Ghost:   { em:"👻", color:"#ab47bc", strong:"Sky", weak:"Ghost" },
  Air:     { em:"🌪️", color:"#80cbc4", strong:"Earth", weak:"Electric" },
  Earth:   { em:"🪨", color:"#a1887f", strong:"Electric", weak:"Water" },
  Sky:     { em:"☁️", color:"#90caf9", strong:"Air", weak:"Ice" },
  Electric:{ em:"⚡", color:"#ffee58", strong:"Water", weak:"Earth" },
  Ice:     { em:"❄️", color:"#b3e5fc", strong:"Sky", weak:"Fire" }
};

const MON_NAMES = {
  Fire:["Embercub","Pyrox","Flamkit","Magmutt","Blazehorn","Cindervi","Volcaro","Infernox","Solarion"],
  Water:["Aquapup","Bubblit","Tidalfin","Coralisk","Wavehorn","Misturtle","Deepfang","Tsunamole","Leviara"],
  Ghost:["Shadlet","Umbral","Spookid","Gloomoth","Wraithin","Phantowl","Spectrix","Voidreaper","Necrion"],
  Air:["Breezlet","Zephyr","Gustfox","Cyclopuff","Stormwing","Tornadile","Skyfang","Hurricorn","Tempestia"],
  Earth:["Pebblit","Terramole","Rockpup","Mudhorn","Bouldash","Quaketail","Stoneback","Magmarok","Titanterra"],
  Sky:["Cloudlet","Zephy","Skypup","Starwing","Moonfeather","Aurorix","Celestail","Nebulon","Aetherion"],
  Electric:["Voltkit","Sparklet","Joltpup","Amperior","Thundash","Zapwing","Currentail","Gigavolt","Raizion"],
  Ice:["Snowlet","Frostpaw","Icicle","Glacipup","Blizzhorn","Crystalisk","Avalanx","Permafang","Glacion"]
};

const MON_EMOJI = {
  Fire:["🦊","🔥","🐱","🐶","🦏","🐍","🌋","🐲","☀️"],
  Water:["🐶","🫧","🐠","🪸","🦄","🐢","🦈","🐋","🐉"],
  Ghost:["👻","🦇","🎃","🦋","💀","🦉","👁️","⚰️","🌑"],
  Air:["🍃","🦅","🦊","☁️","🪽","🌪️","🦇","🦄","🌀"],
  Earth:["🪨","🦔","🐶","🦏","🐗","🦎","🐢","🌋","🦣"],
  Sky:["☁️","🕊️","🐶","⭐","🌙","🌈","✨","🌌","👑"],
  Electric:["🐱","⚡","🐶","🔋","🐆","🦅","🐀","🌩️","⚡"],
  Ice:["⛄","🐾","🧊","🐶","🦌","💎","🏔️","🐺","❄️"]
};

function monPowers(type, i){
  const p = {
    Fire:["Ember","Fire Blast","Magma Punch","Solar Flare"],
    Water:["Splash","Water Wave","Bubble Beam","Tsunami"],
    Ghost:["Shadow Tap","Shadow Ball","Nightmare","Void Blast"],
    Air:["Gust","Air Storm","Cyclone","Hurricane"],
    Earth:["Rock Throw","Earth Quake","Stone Slam","Titan Crush"],
    Sky:["Star Tap","Sky Beam","Moon Blast","Aether Nova"],
    Electric:["Spark","Thunder Shock","Volt Rush","Gigavolt"],
    Ice:["Snowball","Ice Beam","Blizzard","Absolute Zero"]
  }[type];
  return p.slice(0, i < 2 ? 2 : i < 5 ? 3 : 4);
}

// 8 type x 9 = 72 monster
const MONSTERS = [];
Object.keys(MON_TYPES).forEach(type => {
  MON_NAMES[type].forEach((name, i) => {
    MONSTERS.push({
      id: MONSTERS.length + 1,
      name, type,
      em: MON_EMOJI[type][i],
      rare: i < 3 ? 1 : i < 6 ? 2 : i < 8 ? 3 : 4,
      hp: 40 + i * 12,
      atk: 10 + i * 4,
      def: 8 + i * 3,
      spd: 9 + i * 3,
      powers: monPowers(type, i)
    });
  });
});

// 6 Land, level badhne par khulegi
const LANDS = [
  ["🪨","Earth Land","Earth",1,"#8d6e63"],
  ["💧","Water Land","Water",10,"#1565c0"],
  ["🔥","Fire Land","Fire",15,"#bf360c"],
  ["🌪️","Air Land","Air",20,"#00897b"],
  ["👻","Ghost Land","Ghost",25,"#6a1b9a"],
  ["☁️","Sky Land","Sky",35,"#3949ab"]
];

// Har Land ka rang aur jagah
const LAND_THEME = {
  Earth:{ ground:"#58a447", path:"#d9b77c", zone:"#2e7d32", zoneEm:"🌿", water:"#42a5f5", tree:"🌳", house:"🏠" },
  Water:{ ground:"#4db6ac", path:"#ffe0b2", zone:"#00897b", zoneEm:"🌿", water:"#1565c0", tree:"🌴", house:"🏖️" },
  Fire:{ ground:"#6d4c41", path:"#a1887f", zone:"#bf360c", zoneEm:"🔥", water:"#ff5722", tree:"🌋", house:"🏠" },
  Air:{ ground:"#a5d6a7", path:"#fff9c4", zone:"#80cbc4", zoneEm:"🌪️", water:"#b3e5fc", tree:"🌳", house:"🛖" },
  Ghost:{ ground:"#37474f", path:"#78909c", zone:"#4a148c", zoneEm:"👻", water:"#311b92", tree:"🪦", house:"🏚️" },
  Sky:{ ground:"#bbdefb", path:"#ffffff", zone:"#90caf9", zoneEm:"☁️", water:"#64b5f6", tree:"⭐", house:"🏰" }
};

// Pakde hue monster, phone me jama rahenge
function monCaught(){
  let c = JSON.parse(localStorage.getItem("monCaught") || "null");
  if (!c){
    // Shuru me 3 monster muft: Fire, Water, Earth
    c = { 1:{lv:5,xp:0}, 10:{lv:5,xp:0}, 37:{lv:5,xp:0} };
    localStorage.setItem("monCaught", JSON.stringify(c));
  }
  return c;
}
function monSave(c){ localStorage.setItem("monCaught", JSON.stringify(c)); }
function monCount(){ return Object.keys(monCaught()).length; }

// Ladai me aane wala main monster
function mainMonster(){
  const caught = monCaught();
  const id = +localStorage.getItem("mainMonster") || 1;
  const m = MONSTERS.find(x => x.id === id && caught[x.id]) ||
            MONSTERS.find(x => caught[x.id]) || MONSTERS[0];
  return { ...m, lv: (caught[m.id] || {}).lv || 5 };
}

// Mera Friend Code
function myCode(){
  let code = localStorage.getItem("myFriendCode");
  if (!code){
    code = "CJR-" + Math.floor(1000 + Math.random() * 9000);
    localStorage.setItem("myFriendCode", code);
  }
  return code;
}

// Bag: ball, potion, berry
function bag(){
  return JSON.parse(localStorage.getItem("monBag") ||
    '{"ball":10,"greatBall":3,"potion":5,"berry":5}');
}
function bagSave(b){ localStorage.setItem("monBag", JSON.stringify(b)); }