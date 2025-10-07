import express from "express";
import { WebSocketServer } from "ws";
import http from "http";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

let users = {}; // Stores connected users
let chats = {}; // Stores all chat messages between users

function chatKey(user1, user2) {
  return [user1, user2].sort().join("-");
}

wss.on("connection", (ws) => {
  let username = null;

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);

      // Join chat
      if (data.type === "join") {
        username = data.username;
        users[username] = ws;
        ws.send(JSON.stringify({ type: "joined", username }));
      }

      // Send message
      if (data.type === "message") {
        const key = chatKey(username, data.to);
        if (!chats[key]) chats[key] = [];
        const msg = { sender: username, text: data.text };
        chats[key].push(msg);

        // Send message to both users
        [users[data.to], users[username]].forEach((client) => {
          if (client && client.readyState === 1) {
            client.send(
              JSON.stringify({
                type: "message",
                from: username,
                text: data.text,
                chatKey: key,
              })
            );
          }
        });
      }

      // Get chat history
      if (data.type === "getChat") {
        const key = chatKey(username, data.with);
        ws.send(JSON.stringify({ type: "chatHistory", chat: chats[key] || [] }));
      }
    } catch (err) {
      console.error("Error:", err);
    }
  });

  ws.on("close", () => {
    if (username && users[username]) delete users[username];
  });
});

app.get("/", (req, res) => res.send("✅ StussyChat Server is running!"));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
