"use client";

import { io, type Socket } from "socket.io-client";

// Keep one shared Socket.IO client instance across the browser app.
let socket: Socket | null = null;

/**
 * Returns the singleton Socket.IO client (created lazily with autoConnect: false
 * so we only connect after attaching the user's verified Clerk JWT).
 */
export function getSocketClient(): Socket {
  if (!socket) {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    socket = io(apiUrl, { autoConnect: false });
  }
  return socket;
}
