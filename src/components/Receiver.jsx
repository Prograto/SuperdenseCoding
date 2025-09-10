import React, { useEffect, useState } from "react";
import socket from "../socket";
import { sha256Raw, importAesKeyFromRaw, decryptAesGcm } from "../utils/crypto";

export default function Receiver({ room }) {
  const [qkd, setQkd] = useState(null);
  const [cipherHex, setCipherHex] = useState(null);
  const [steps, setSteps] = useState([]);
  const [plain, setPlain] = useState("");
  const [totalChunks, setTotalChunks] = useState(0);
  const [bell, setBell] = useState(null);
  const [aesKey, setAesKey] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [qubitStates, setQubitStates] = useState([]);

  useEffect(() => {
    socket.on("bell_pair", (d) => setBell(d));
    socket.on("qkd_key", (d) => setQkd(d.key));
    socket.on("aes_key", (d) => setAesKey(d.hex));

    socket.on("superdense_step", (d) => {
      setSteps((s) => [...s, d]);
    });

    socket.on("transmission_complete", async (d) => {
      setCipherHex(d.ciphertext_hex);
      if (!qkd) return;
      const raw = await sha256Raw(qkd);
      const key = await importAesKeyFromRaw(raw);
      try {
        const m = await decryptAesGcm(key, d.ciphertext_hex, d.nonce_hex, d.tag_hex);
        setPlain(m);
      } catch (e) {
        console.error("Decryption failed", e);
      }
    });

    socket.on("qubit_state", (data) => {
      setQubitStates((prev) => [...prev, `${data.step}:\n${data.state}\n`]);
    });

    return () => {
      socket.off("bell_pair");
      socket.off("qkd_key");
      socket.off("aes_key");
      socket.off("superdense_step");
      socket.off("transmission_complete");
      socket.off("qubit_state");
    };
  }, [qkd]);

  useEffect(() => {
    if (steps.length > 0 && totalChunks === 0) setTotalChunks(steps.length);
  }, [steps]);

  const toggleExpand = (idx) => {
    setExpanded((e) => ({ ...e, [idx]: !e[idx] }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Bell Pair */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold text-indigo-700">Step 0: Bell Pair</h3>
        <p className="mt-2 font-mono">{bell ? bell.state : "Waiting for sender..."}</p>
      </div>

      {/* QKD Key */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold text-indigo-700">Step 1: QKD Key</h3>
        <p className="mt-2 font-mono">{qkd ? `${qkd.slice(0, 64)}...` : "Waiting..."}</p>
      </div>

      {/* AES Key */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold text-indigo-700">Shared AES-256 Key</h3>
        <p className="mt-2 font-mono">{aesKey || "Waiting for key..."}</p>
      </div>

      {/* Ciphertext */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold text-indigo-700">Step 2: AES Ciphertext</h3>
        <p className="mt-2 font-mono">{cipherHex || "Ciphertext will appear after transmission."}</p>
      </div>

      {/* Superdense Transmission Table */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold text-indigo-700 mb-4">Step 3: Superdense Transmission</h3>

        <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
          <div
            className="bg-indigo-600 h-3 rounded-full transition-all"
            style={{
              width: totalChunks ? `${(steps.length / totalChunks) * 100}%` : `${steps.length}%`,
            }}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 border">Chunk</th>
                <th className="px-3 py-2 border">Input</th>
                <th className="px-3 py-2 border">Op</th>
                <th className="px-3 py-2 border">Details</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((s, i) => (
                <React.Fragment key={i}>
                  <tr className="even:bg-gray-50">
                    <td className="border px-3 py-2">{s.index}</td>
                    <td className="border px-3 py-2 font-mono">{s.encoded}</td>
                    <td className="border px-3 py-2">{s.op}</td>
                    <td className="border px-3 py-2">
                      <button
                        onClick={() => toggleExpand(s.index)}
                        className="text-indigo-600 hover:underline"
                      >
                        {expanded[s.index] ? "Hide" : "Show"} steps
                      </button>
                    </td>
                  </tr>

                  {expanded[s.index] && (
                    <tr className="bg-gray-50">
                      <td colSpan={5} className="p-3 border text-sm font-mono">
                        <div className="mb-2">
                          <div className="font-semibold mb-1">All Gates Applied (Alice + Bob):</div>
                          {(s.steps || []).map((step, j) => (
                            <div key={j}>• {step}</div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Qubit State Evolution */}
      <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
        <h4 className="font-semibold mb-2">Qubit State Evolution (All Gates)</h4>
        <pre className="text-xs font-mono">{qubitStates.join("\n")}</pre>
      </div>

      {/* Decryption */}
      <div className="bg-green-100 p-6 rounded-xl shadow-md text-center">
        <h3 className="text-xl font-bold text-green-700">Step 4: Decryption</h3>
        <p className="mt-3 text-3xl font-extrabold text-green-800">{plain || "Waiting for full transmission..."}</p>
      </div>
    </div>
  );
}
