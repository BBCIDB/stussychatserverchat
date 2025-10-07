// Replace this with your Railway URL
const socket = new WebSocket("wss://stussychatserverchat-production.up.railway.app");

let username = "";
let chattingWith = "";

const welcomeScreen = document.getElementById("welcome-screen");
const selectScreen = document.getElementById("select-screen");
const chatScreen = document.getElementById("chat-screen");
const chatTitle = document.getElementById("chatTitle");
const messagesDiv = document.getElementById("messages");

document.getElementById("joinBtn").onclick = () => {
  username = document.getElementById("usernameInput").value.trim();
  if (!username) return alert("Enter a username!");
  socket.send(JSON.stringify({ type: "join", username }));
  welcomeScreen.classList.add("hidden");
  selectScreen.classList.remove("hidden");
};

document.getElementById("startChatBtn").onclick = () => {
  chattingWith = document.getElementById("chatWithInput").value.trim();
  if (!chattingWith) return alert("Enter a friend's username!");
  selectScreen.classList.add("hidden");
  chatScreen.classList.remove("hidden");
  chatTitle.textContent = `Let's get stussy! (${username} & ${chattingWith})`;
  socket.send(JSON.stringify({ type: "getChat", with: chattingWith }));
};

document.getElementById("sendBtn").onclick = sendMessage;
document.getElementById("messageInput").addEventListener("keypress", e => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const text = document.getElementById("messageInput").value.trim();
  if (!text) return;
  socket.send(JSON.stringify({ type: "message", to: chattingWith, text }));
  document.getElementById("messageInput").value = "";
}

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.type === "message") {
    const div = document.createElement("div");
    div.className = "message " + (data.from === username ? "you" : "them");
    div.textContent = `${data.from}: ${data.text}`;
    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  if (data.type === "chatHistory") {
    messagesDiv.innerHTML = "";
    data.chat.forEach(msg => {
      const div = document.createElement("div");
      div.className = "message " + (msg.sender === username ? "you" : "them");
      div.textContent = `${msg.sender}: ${msg.text}`;
      messagesDiv.appendChild(div);
    });
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }
};
