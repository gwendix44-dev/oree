// Orée — déchiffrement (même format que scripts/crypto.mjs d'oree-data).
// PBKDF2-SHA256 → AES-256-GCM. La clé dérivée est gardée en mémoire le temps de la session.
const enc = new TextEncoder();
const dec = new TextDecoder();
const cache = new Map();

const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(passphrase, saltB64, iterations) {
  const id = `${saltB64}:${iterations}`; // vidé quand la phrase secrète change
  if (cache.has(id)) return cache.get(id);
  const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(saltB64), iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  cache.set(id, key);
  return key;
}

export async function decryptJSON(box, passphrase) {
  const key = await deriveKey(passphrase, box.salt, box.it || 600000);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
  return JSON.parse(dec.decode(pt));
}

export const forgetKeys = () => cache.clear();
