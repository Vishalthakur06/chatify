import { io } from "socket.io-client";

let socket = null;

export const initSocket = (userId) => {
  const URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
  socket = io(URL, { query: { userId }, transports: ["websocket"] });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) { socket.disconnect(); socket = null; }
};
