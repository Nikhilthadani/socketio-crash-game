import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  transports: ["websocket"], // force WS, avoid polling
  autoConnect: true,
  forceNew: true,
});

socket.on("connect", () => {
  console.log("Connected with id:", socket.id);
});

socket.on("waiting", (data) => {
  console.log("WAITING:", data);
});

socket.on("multiplier", (data) => {
  console.log("MULTIPLIER:", data);
});

socket.on("ended", (data) => {
  console.log("ENDED:", data);
});
