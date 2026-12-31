// ===== CJR Game - chat.js =====
const CHAT_ROOMS = {
  international: { title: "🌍 Chat International", emojiOnly: false },
  world:         { title: "🌐 Chat World",         emojiOnly: false },
  emoji:         { title: "😀 Chat Emoji",         emojiOnly: true }
};
const EMOJIS = ["😀","😂","🥰","😎","🤔","😴","😭","😡","🥳","🤯",
  "👍","👎","🙏","👏","🔥","❤️","💯","🎮","👑","⚽",
  "🍕","🍔","🚗","✈️","🌍","⭐","🎁","💰","🐶","🐱"];
let unsubChat = null;
let activeRoom = null;

function openChat(room){
  const info = CHAT_ROOMS[room];
  activeRoom = room;
  openSub(`
    <div id="chatArea" class="chatArea">
      <p style="text-align:center;color:#8696a0">Chat khul raha hai...</p>
    </div>
    <div class="emojiBar">
      ${EMOJIS.map(e =>
        `<button onclick="tapEmoji('${e}')">${e}</button>`).join("")}
    </div>
    <div class="sendBar">
      <label style="flex:none">
        <button type="button" title="Photo kheecho"
          onclick="this.parentElement.querySelector('input').click()">📷</button>
        <input type="file" accept="image/*" capture="environment"
          style="display:none" onchange="sendChatPhoto(this)">
      </label>
      <label style="flex:none">
        <button type="button" title="Gallery se bhejo"
          onclick="this.parentElement.querySelector('input').click()">🖼️</button>
        <input type="file" accept="image/*" style="display:none"
          onchange="sendChatPhoto(this)">
      </label>
      <input id="chatInput" placeholder="${info.emojiOnly
        ? "Sirf emoji bhejo 😀" : "Message likho"}"
        onkeydown="if(event.key==='Enter')sendChatText()">
      <button class="send" onclick="sendChatText()">➤</button>
    </div>`, info.title);

  if (unsubChat) unsubChat();
  unsubChat = watchChatRoom(room, list => paintChat(list));
}

function paintChat(list){
  const box = document.getElementById("chatArea");
  if (!box) return;
  if (!list.length){
    box.innerHTML = `<p style="text-align:center;color:#8696a0;padding:30px">
      Abhi koi message nahi hai.<br>Pehla tum bhejo 👋</p>`;
    return;
  }
  box.innerHTML = list.map(m => {
    const mine = me && m.uid === me.uid;
    const time = m.time && m.time.toDate
      ? m.time.toDate().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})
      : "";
    let body = "";
    if (m.type === "image")
      body = `<img src="${esc(m.url)}" alt="photo">` +
             (m.text ? `<div>${esc(m.text)}</div>` : "");
    else if (m.type === "big")
      body = `<span class="bigEmoji">${esc(m.text)}</span>`;
    else
      body = esc(m.text || "");
    const dp = m.pic
      ? `<img class="msgDp" src="${esc(m.pic)}" alt="">`
      : `<div class="msgDp">👤</div>`;
    return `<div class="msgRow ${mine ? "mine" : ""}">
      ${dp}
      <div class="msgBody">
        <p class="msgName">${esc(m.name || "Dost")}</p>
        <div class="msgBubble">${body}</div>
        <p class="msgTime">${time}${mine ? " ✔️✔️" : ""}</p>
      </div>
    </div>`;
  }).join("");
  box.scrollTop = box.scrollHeight;
}

async function sendChatText(){
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text || !activeRoom) return;
  if (CHAT_ROOMS[activeRoom].emojiOnly && /[a-zA-Z0-9]/.test(text))
    return alert("Is chat me sirf emoji chalega 😀");
  input.value = "";
  const onlyEmoji = [...text].length <= 2 && !/[a-zA-Z0-9]/.test(text);
  try {
    await sendChatMsg(activeRoom,
      { type: onlyEmoji ? "big" : "text", text });
  } catch(e){ alert("Message nahi gaya: " + e.message); }
}
function tapEmoji(e){
  const input = document.getElementById("chatInput");
  if (CHAT_ROOMS[activeRoom].emojiOnly){
    sendChatMsg(activeRoom, { type: "big", text: e })
      .catch(err => alert("Nahi gaya: " + err.message));
  } else {
    input.value += e;
    input.focus();
  }
}
function sendChatPhoto(input){
  const f = input.files[0];
  if (!f || !activeRoom) return;
  shrinkImage(f, 900, async url => {
    try { await sendChatMsg(activeRoom, { type: "image", url, text: "" }); }
    catch(e){ alert("Photo nahi gayi: " + e.message); }
  });
  input.value = "";
}
function closeChat(){
  if (unsubChat){ unsubChat(); unsubChat = null; }
  activeRoom = null;
}