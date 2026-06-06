const WALLETS_KEY = 'sepolia_wallets_encrypted_v2';
const HISTORY_PREFIX = 'sepolia_wallet_history_v2_';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function fromBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function deriveKey(password, salt) {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 250000,
      hash: 'SHA-256'
    },
    baseKey,
    {
      name: 'AES-GCM',
      length: 256
    },
    false,
    ['encrypt', 'decrypt']
  );
}

export function getWallets() {
  const raw = localStorage.getItem(WALLETS_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveWallets(wallets) {
  localStorage.setItem(WALLETS_KEY, JSON.stringify(wallets));
}

export async function createEncryptedWalletRecord({ name, privateKey, address, password }) {
  if (!name || name.trim().length < 2) {
    throw new Error('Numele wallet-ului trebuie să aibă minim 2 caractere.');
  }

  if (!password || password.length < 8) {
    throw new Error('Parola trebuie să aibă minim 8 caractere.');
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);

  const payload = JSON.stringify({
    privateKey,
    address,
    name: name.trim(),
    createdAt: new Date().toISOString()
  });

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv
    },
    key,
    encoder.encode(payload)
  );

  return {
    id: crypto.randomUUID(),
    version: 2,
    name: name.trim(),
    address,
    salt: toBase64(salt),
    iv: toBase64(iv),
    encrypted: toBase64(encrypted),
    createdAt: new Date().toISOString()
  };
}

export async function addWalletRecord(walletData) {
  const record = await createEncryptedWalletRecord(walletData);
  const wallets = getWallets();
  saveWallets([record, ...wallets]);
  return record;
}

export async function decryptWalletRecord(record, password) {
  const salt = new Uint8Array(fromBase64(record.salt));
  const iv = new Uint8Array(fromBase64(record.iv));
  const encrypted = fromBase64(record.encrypted);
  const key = await deriveKey(password, salt);

  try {
    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv
      },
      key,
      encrypted
    );

    return JSON.parse(decoder.decode(decrypted));
  } catch {
    throw new Error('Parolă greșită sau wallet corupt.');
  }
}

export function deleteWalletRecord(id) {
  const wallets = getWallets().filter((wallet) => wallet.id !== id);
  saveWallets(wallets);
  localStorage.removeItem(HISTORY_PREFIX + id);
}

export function importWalletRecords(records) {
  const existing = getWallets();
  const existingIds = new Set(existing.map((wallet) => wallet.id));
  const existingAddresses = new Set(existing.map((wallet) => wallet.address.toLowerCase()));

  const validRecords = records.filter((record) => {
    return (
      record.id &&
      record.name &&
      record.address &&
      record.salt &&
      record.iv &&
      record.encrypted &&
      !existingIds.has(record.id) &&
      !existingAddresses.has(record.address.toLowerCase())
    );
  });

  saveWallets([...validRecords, ...existing]);
  return validRecords.length;
}

function historyKey(walletId) {
  return HISTORY_PREFIX + walletId;
}

export function getHistory(walletId) {
  const raw = localStorage.getItem(historyKey(walletId));
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function addHistoryItem(walletId, item) {
  const history = getHistory(walletId);
  const updated = [
    {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...item
    },
    ...history
  ];

  localStorage.setItem(historyKey(walletId), JSON.stringify(updated));
  return updated;
}

export function clearHistory(walletId) {
  localStorage.removeItem(historyKey(walletId));
}
