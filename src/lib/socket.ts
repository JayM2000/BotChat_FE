"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

/** Returns the singleton Socket.IO client for real-time Cloud Shift sync & chat. */
export function getSocketClient(): Socket {
  if (!socket) {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    socket = io(apiUrl, { autoConnect: false });
  }
  return socket;
}
