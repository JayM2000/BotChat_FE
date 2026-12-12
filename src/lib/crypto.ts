/**
 * Client-side encryption engine using the browser's built-in Web Crypto API.
 * Keys are kept ONLY in browser RAM while unlocked—never saved to localStorage or sent to the server.
 */

// Holds the active AES-256-GCM master key in RAM while the vault is unlocked; null when locked.
let unlockedMasterKey: CryptoKey | null = null;

// Converts raw binary bytes into a Base64 text string so encrypted data can be stored in JSON/SQL.
function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Converts a Base64 text string back into raw binary bytes for Web Crypto decryption.
function fromBase64(encoded: string): Uint8Array<ArrayBuffer> {
  const binary = atob(encoded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Turns the user's Master Passphrase + random salt into a strong 256-bit AES key
 * using PBKDF2 (210,000 rounds), then keeps that key in browser RAM only.
 */
export async function unlockMasterKeyInMemory(
  passphrase: string,
  saltBase64: string
): Promise<CryptoKey> {
  const encoder = new TextEncoder();

  // Import the passphrase as raw key material for PBKDF2 stretching.
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  // Stretch the passphrase into a non-exportable AES-256-GCM encryption key.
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

/** Returns the unlocked key from RAM (or null if the vault is currently locked). */
export function getUnlockedMasterKey(): CryptoKey | null {
  return unlockedMasterKey;
}

/** Clears the master key from RAM immediately when locking or signing out. */
export function lockMasterKeyInMemory(): void {
  unlockedMasterKey = null;
}

/**
 * Encrypts plain text on the user's device using AES-256-GCM with a fresh random 12-byte IV.
 * Returns `"<iv>.<ciphertext>"` in Base64.
 */
export async function encryptTextAesGcm(
  plaintext: string,
  key: CryptoKey
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // Unique random nonce per message.
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );
  return `${toBase64(iv)}.${toBase64(new Uint8Array(cipherBuffer))}`;
}

/**
 * Decrypts an `"<iv>.<ciphertext>"` string created by encryptTextAesGcm back into readable text.
 */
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
