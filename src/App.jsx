import React, { useState } from "react";
import Login from "./components/Login";
import Sender from "./components/Sender";
import Receiver from "./components/Receiver";

export default function App() {
  const [session, setSession] = useState(null);

  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <Login onJoin={setSession} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {session.role === "sender" ? (
        <Sender room={session.room} />
      ) : (
        <Receiver room={session.room} />
      )}
    </div>
  );
}
