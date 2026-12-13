/**
 * Client-side zero-knowledge encryption engine (Web Crypto API).
 * - Your Master Passphrase derives a wrapping key locally via PBKDF2 (210,000 rounds).
 * - That wrapping key unwraps your real 256-bit Master Vault Key into browser RAM only.
 * - Plaintext passphrases and raw Master Keys never leave your browser.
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

// Derives a key-wrapping AES-256-GCM key from the user's passphrase + random salt.
async function deriveWrappingKey(
  passphrase: string,
  saltBase64: string
): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: fromBase64(saltBase64),
      iterations: 210_000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey", "unwrapKey"]
  );
}

/**
 * First-time Vault setup:
 * Creates a random 256-bit Master Vault Key, wraps it with the user's passphrase,
 * keeps the Master Key in RAM, and returns `{ authSalt, encryptedMasterKeyBlob }`
 * for safe storage in Neon PostgreSQL.
 */
export async function createNewVaultKeySetup(passphrase: string): Promise<{
  authSalt: string;
  encryptedMasterKeyBlob: string;
}> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const authSalt = toBase64(saltBytes);
  const wrappingKey = await deriveWrappingKey(passphrase, authSalt);

  // Generate the user's real Master Vault Key (extractable once so it can be wrapped).
  const rawMasterKey = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const wrapped = await crypto.subtle.wrapKey(
    "raw",
    rawMasterKey,
    wrappingKey,
    { name: "AES-GCM", iv }
  );

  // Store a non-extractable runtime copy in RAM for encrypting/decrypting vault data.
  unlockedMasterKey = await crypto.subtle.unwrapKey(
    "raw",
    wrapped,
    wrappingKey,
    { name: "AES-GCM", iv },
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );

  return {
    authSalt,
    encryptedMasterKeyBlob: `${toBase64(iv)}.${toBase64(new Uint8Array(wrapped))}`,
  };
}

/**
 * Returning-user Vault unlock:
 * Unwraps the stored encryptedMasterKeyBlob using the entered passphrase and stores
 * the Master Vault Key in RAM. Throws an error if the passphrase is wrong.
 */
export async function unlockExistingVaultKey(
  passphrase: string,
  authSalt: string,
  encryptedMasterKeyBlob: string
): Promise<CryptoKey> {
  const [ivB64, wrappedB64] = encryptedMasterKeyBlob.split(".");
  if (!ivB64 || !wrappedB64) {
    throw new Error("Corrupted vault key setup.");
  }

  const wrappingKey = await deriveWrappingKey(passphrase, authSalt);
  try {
    const masterKey = await crypto.subtle.unwrapKey(
      "raw",
      fromBase64(wrappedB64),
      wrappingKey,
      { name: "AES-GCM", iv: fromBase64(ivB64) },
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
    unlockedMasterKey = masterKey;
    return masterKey;
  } catch {
    throw new Error("Incorrect Vault Master Passphrase.");
  }
}

/** Returns the unlocked Master Vault Key from RAM (or null if locked). */
export function getUnlockedMasterKey(): CryptoKey | null {
  return unlockedMasterKey;
}

/** Clears the Master Vault Key from RAM immediately on lock or sign-out. */
export function lockMasterKeyInMemory(): void {
  unlockedMasterKey = null;
}

/**
 * Encrypts UTF-8 plaintext on the user's device using AES-256-GCM.
 * Returns `"<iv>.<ciphertext>"` in Base64.
 */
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

/**
 * Decrypts `"<iv>.<ciphertext>"` back into readable UTF-8 text.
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
