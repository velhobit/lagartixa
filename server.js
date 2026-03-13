const express = require("express");
const { WebcastPushConnection } = require("tiktok-live-connector");
const WebSocket = require("ws");
const http = require("http");

const username = "lagartixa.raivosa";

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.get("/widget", (req,res)=>{
  res.sendFile(__dirname + "/widget.html")
})

const tiktok = new WebcastPushConnection(username, {
  enableExtendedGiftInfo: true
});

function broadcast(data) {
  const payload = JSON.stringify(data);

  wss.clients.forEach(client => {
	if (client.readyState === WebSocket.OPEN) {
	  client.send(payload);
	}
  });
}

tiktok.connect()
.then(state => {
  console.log("Conectado à live");
  console.log("RoomId:", state.roomId);
})
.catch(err => {
  console.error("Erro ao conectar:", err);
});

tiktok.on("connected", () => {
  console.log("Conexão estabelecida com a live");
});

tiktok.on("disconnected", () => {
  console.log("Desconectado da live");
});

tiktok.on("chat", data => {
  const evento = {
	tipo: "chat",
	usuario: data.nickname,
	mensagem: data.comment
  };

 // console.log("Chat:", evento);
  broadcast(evento);
});

tiktok.on("member", data => {
  const evento = {
	tipo: "entrada",
	usuario: data.nickname
  };

 // console.log("Usuário entrou:", evento);
  broadcast(evento);
});

tiktok.on("like", data => {
  const evento = {
	tipo: "like",
	usuario: data.nickname,
	quantidade: data.likeCount
  };

//  console.log("Like:", evento);
  broadcast(evento);
});

tiktok.on("follow", data => {
  const evento = {
	tipo: "follow",
	usuario: data.nickname
  };

 // console.log("Novo seguidor:", evento);
  broadcast(evento);
});

tiktok.on("gift", data => {
  const evento = {
	tipo: "gift",
	usuario: data.nickname,
	presente: data.giftName,
	quantidade: data.repeatCount || 1,
	diamantes: data.diamondCount
  };

 // console.log("Gift:", evento);
  broadcast(evento);
});

tiktok.on("share", data => {
  const evento = {
	tipo: "share",
	usuario: data.nickname
  };

 // console.log("Compartilhou a live:", evento);
  broadcast(evento);
});

wss.on("connection", ws => {
  //console.log("Widget conectado via WebSocket");

  ws.send(JSON.stringify({
	tipo: "status",
	mensagem: "Conectado ao servidor"
  }));
});

app.get("/", (req, res) => {
  res.send("Servidor de eventos TikTok rodando");
});

server.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});