import React, { useState } from "react";
import socket from "../socket";

export default function Login({ onJoin }) {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("sender");
  const [room, setRoom] = useState("room1");

  const join = () => {
    if (!username.trim()) return;
    socket.emit("join", { role, room, username });
    onJoin({ role, room, username });
  };

  return (
    <div className="bg-white shadow-lg rounded-2xl p-8 w-96">
      <h2 className="text-2xl font-bold mb-6 text-center text-indigo-600">
        Quantum Secure Demo
      </h2>
      <input
        className="w-full border rounded-lg p-2 mb-3"
        placeholder="Enter username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <select
        className="w-full border rounded-lg p-2 mb-3"
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        <option value="sender">Sender</option>
        <option value="receiver">Receiver</option>
      </select>
      <input
        className="w-full border rounded-lg p-2 mb-4"
        placeholder="Room name"
        value={room}
        onChange={(e) => setRoom(e.target.value)}
      />
      <button
        onClick={join}
        className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
      >
        Join Room
      </button>
    </div>
  );
}
