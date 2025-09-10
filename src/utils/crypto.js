export async function sha256Raw(text) {
  const enc = new TextEncoder();
  const data = enc.encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(hash);
}

export function hexToUint8(hex) {
  const pairs = hex.match(/.{1,2}/g) || [];
  return new Uint8Array(pairs.map(b => parseInt(b,16)));
}

export async function importAesKeyFromRaw(raw) {
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
}

export async function decryptAesGcm(key, ctHex, nonceHex, tagHex) {
  const ct = hexToUint8(ctHex);
  const tag = hexToUint8(tagHex);
  const combined = new Uint8Array(ct.length + tag.length);
  combined.set(ct,0); combined.set(tag,ct.length);
  const iv = hexToUint8(nonceHex);
  const buf = await crypto.subtle.decrypt({name:"AES-GCM",iv}, key, combined);
  return new TextDecoder().decode(buf);
}
