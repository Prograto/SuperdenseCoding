import { io } from "socket.io-client";

const socket = io("https://superdensecodind-stimulation-backend.onrender.com", {
  transports: ["websocket"], // force WebSocket, avoid polling CORS issues
  withCredentials: true
});

export default socket;
