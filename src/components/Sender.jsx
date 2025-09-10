import React, { useState, useEffect } from "react";
import socket from "../socket";

export default function Sender({ room }) {
  const [msg, setMsg] = useState("Hello Quantum!");
  const [useQKD, setUseQKD] = useState(true);
  const [logs, setLogs] = useState([]);
  const [chunkDetails, setChunkDetails] = useState({});
  const [qubitStates, setQubitStates] = useState([]);

  const [bell, setBell] = useState(null);
  const [aesKey, setAesKey] = useState(null);

  useEffect(() => {
    socket.off("superdense_step").on("superdense_step", (data) => {
      setLogs((l) => [
        ...l,
        `Chunk ${data.index}: Input=${data.encoded} | Op=${data.op}`,
      ]);

      // store full step array for each chunk
      setChunkDetails((prev) => ({
        ...prev,
        [data.index]: { steps: data.steps || [] },
      }));
    });

    socket.off("transmission_complete").on("transmission_complete", (data) => {
      setLogs((l) => [...l, `✅ Transmission Complete | ciphertext: ${data.ciphertext_hex}`]);
    });

    socket.on("bell_pair", (d) => setBell(d));
    socket.on("aes_key", (d) => setAesKey(d.hex));
    socket.on("qubit_state", (d) => setQubitStates((prev) => [...prev, `${d.step}:\n${d.state}\n`]));

    return () => {
      socket.off("superdense_step");
      socket.off("transmission_complete");
      socket.off("bell_pair");
      socket.off("aes_key");
      socket.off("qubit_state");
    };
  }, []);

  const send = () => {
    setLogs([]);
    setChunkDetails({});
    setQubitStates([]);
    socket.emit("send_message", { room, message: msg, use_qkd: useQKD });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
        <h3 className="text-2xl font-bold text-indigo-700 mb-4">Sender Panel</h3>

        <textarea
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          rows={4}
          className="w-full border border-gray-300 rounded-lg p-3 mb-4 font-mono"
        />

        <label className="flex items-center mb-4 text-gray-700">
          <input
            type="checkbox"
            checked={useQKD}
            onChange={(e) => setUseQKD(e.target.checked)}
            className="mr-2 h-4 w-4 text-indigo-600 border-gray-300 rounded"
          />
          Use QKD
        </label>

        <div className="flex gap-3">
          <button
            onClick={send}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold"
          >
            Encode & Send
          </button>
        </div>
      </div>

      {/* Bell & AES */}
      {bell && (
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-700">Bell Pair Created</h4>
          <p className="text-sm font-mono">{bell.state}</p>
        </div>
      )}
      {aesKey && (
        <div className="bg-purple-50 p-4 rounded-lg">
          <h4 className="font-semibold text-purple-700">AES-256 Key</h4>
          <p className="text-xs font-mono break-all">{aesKey}</p>
        </div>
      )}

      {/* Transmission Log */}
      <div className="bg-gray-50 p-4 rounded-lg shadow-inner max-h-40 overflow-y-auto">
        <h4 className="font-semibold mb-2">Transmission Log</h4>
        <pre className="text-sm font-mono">{logs.join("\n")}</pre>
      </div>

      {/* Sender-side Steps */}
      <div className="bg-white p-4 rounded-lg border">
        <h4 className="font-semibold mb-3">Detailed Steps per Chunk</h4>
        {Object.keys(chunkDetails).length === 0 && (
          <p className="text-sm text-gray-500">No chunks yet — start a transmission.</p>
        )}

        {Object.entries(chunkDetails).map(([idx, obj]) => (
          <div key={idx} className="mb-3 p-3 border rounded-lg bg-gray-50">
            <div className="font-medium mb-2">Chunk {idx}</div>
            <div className="text-sm font-mono space-y-1">
              {obj.steps.map((line, i) => (
                <div key={i}>• {line}</div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Qubit State Evolution */}
      <div className="bg-gray-100 p-4 rounded-lg max-h-80 overflow-y-auto">
        <h4 className="font-semibold mb-2">Qubit State Evolution</h4>
        <pre className="text-xs font-mono">{qubitStates.join("\n")}</pre>
      </div>
    </div>
  );
}
