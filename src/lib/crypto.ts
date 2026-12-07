/**
 * Client-side Web Crypto utilities and ephemeral in-memory key cache.
 * Keys remain in RAM only while unlocked and are cleared on lock/unload.
 */

let unlockedMasterKey: CryptoKey | null = null;

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(encoded: string): Uint8Array<ArrayBuffer> {
  const binary = atob(encoded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Derives an AES-256-GCM key from a passphrase and stores it in RAM only. */
export async function unlockMasterKeyInMemory(
  passphrase: string,
  saltBase64: string
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  const derived = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: fromBase64(saltBase64),
      iterations: 210_000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt", "wrapKey", "unwrapKey"]
  );

  unlockedMasterKey = derived;
  return derived;
}

export function getUnlockedMasterKey(): CryptoKey | null {
  return unlockedMasterKey;
}

export function lockMasterKeyInMemory(): void {
  unlockedMasterKey = null;
}

/** Encrypts UTF-8 plaintext with AES-256-GCM, returning base64 `iv.ciphertext`. */
export async function encryptTextAesGcm(
  plaintext: string,
  key: CryptoKey
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );
  return `${toBase64(iv)}.${toBase64(new Uint8Array(cipherBuffer))}`;
}

/** Decrypts a base64 `iv.ciphertext` payload produced by `encryptTextAesGcm`. */
export async function decryptTextAesGcm(
  payload: string,
  key: CryptoKey
): Promise<string> {
  const [ivB64, dataB64] = payload.split(".");
  if (!ivB64 || !dataB64) {
    throw new Error("Invalid encrypted payload format.");
  }
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(ivB64) },
    key,
    fromBase64(dataB64)
  );
  return new TextDecoder().decode(decrypted);
}
