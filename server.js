// server.js
const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = createServer(app);
const io = new Server(server, {
	cors: {
		origin: [process.env.ORIGIN_URL],
		methods: ["GET", "POST"],
	},
});

io.on("connection", (socket) => {
	console.log("Utilisateur connecté:", socket.id);

	socket.on("authenticate", ({ userId }) => {
		socket.userId = userId;
		socket.join(`user_${userId}`);
		socket.emit("authenticated", { userId });
	});

	socket.on("join_conversation", ({ conversationId }) => {
		socket.join(`conversation_${conversationId}`);
	});

	socket.on("send_message", ({ conversationId, content, messageType }) => {
		// Logique pour envoyer le message
		io.to(`conversation_${conversationId}`).emit("new_message", {
			content,
			messageType,
			userId: socket.userId,
			conversationId,
			timestamp: Date.now(),
		});
	});

	socket.on("disconnect", () => {
		console.log("Utilisateur déconnecté:", socket.id);
	});
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
	console.log(`Serveur WebSocket sur le port ${PORT}`);
});
