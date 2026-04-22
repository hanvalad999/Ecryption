import { EncryptedPayload } from "../types";

type ParticipantKeys = {
  id: string;
  name: string;
  encryptionKeys: CryptoKeyPair;
  signingKeys: CryptoKeyPair;
};

export type SecureMessageResult = {
  payload: EncryptedPayload;
  decryptedText: string;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function getCryptoSupportState(): { supported: boolean; reason?: string } {
  if (typeof window === "undefined") {
    return { supported: false, reason: "Нет доступа к браузерному окружению" };
  }

  if (!window.isSecureContext) {
    return {
      supported: false,
      reason:
        "Web Crypto API работает только в secure context. Откройте приложение через localhost или HTTPS."
    };
  }

  if (!window.crypto?.subtle) {
    return {
      supported: false,
      reason: "В этом браузере недоступен crypto.subtle для AES-GCM и RSA."
    };
  }

  return { supported: true };
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function buildSignedBytes(payload: Omit<EncryptedPayload, "signature">): Uint8Array {
  return encoder.encode(
    [
      payload.algorithm,
      payload.senderKeyId,
      payload.recipientKeyId,
      payload.encryptedKey,
      payload.iv,
      payload.ciphertext
    ].join(".")
  );
}

export async function generateParticipantKeys(name: string): Promise<ParticipantKeys> {
  const [encryptionKeys, signingKeys] = await Promise.all([
    crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256"
      },
      true,
      ["encrypt", "decrypt"]
    ),
    crypto.subtle.generateKey(
      {
        name: "RSA-PSS",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256"
      },
      true,
      ["sign", "verify"]
    )
  ]);

  return {
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    encryptionKeys,
    signingKeys
  };
}

export async function encryptForRecipient(
  plaintext: string,
  sender: ParticipantKeys,
  recipient: ParticipantKeys
): Promise<EncryptedPayload> {
  const aesKey = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plaintextBytes = encoder.encode(plaintext);
  const ciphertextBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    plaintextBytes
  );

  const rawAesKey = new Uint8Array(await crypto.subtle.exportKey("raw", aesKey));
  const encryptedKeyBuffer = await crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    recipient.encryptionKeys.publicKey,
    rawAesKey
  );

  const unsignedPayload = {
    algorithm: "AES-256-GCM + RSA-OAEP + RSA-PSS",
    ciphertext: bytesToBase64(new Uint8Array(ciphertextBuffer)),
    iv: bytesToBase64(iv),
    encryptedKey: bytesToBase64(new Uint8Array(encryptedKeyBuffer)),
    senderKeyId: sender.id,
    recipientKeyId: recipient.id
  };

  const signatureBuffer = await crypto.subtle.sign(
    { name: "RSA-PSS", saltLength: 32 },
    sender.signingKeys.privateKey,
    buildSignedBytes(unsignedPayload)
  );

  return {
    ...unsignedPayload,
    signature: bytesToBase64(new Uint8Array(signatureBuffer))
  };
}

export async function decryptFromSender(
  payload: EncryptedPayload,
  sender: ParticipantKeys,
  recipient: ParticipantKeys
): Promise<SecureMessageResult> {
  const isValidSignature = await crypto.subtle.verify(
    { name: "RSA-PSS", saltLength: 32 },
    sender.signingKeys.publicKey,
    base64ToBytes(payload.signature),
    buildSignedBytes({
      algorithm: payload.algorithm,
      ciphertext: payload.ciphertext,
      iv: payload.iv,
      encryptedKey: payload.encryptedKey,
      senderKeyId: payload.senderKeyId,
      recipientKeyId: payload.recipientKeyId
    })
  );

  if (!isValidSignature) {
    throw new Error("Подпись сообщения не прошла проверку");
  }

  const rawAesKeyBuffer = await crypto.subtle.decrypt(
    { name: "RSA-OAEP" },
    recipient.encryptionKeys.privateKey,
    base64ToBytes(payload.encryptedKey)
  );

  const aesKey = await crypto.subtle.importKey(
    "raw",
    rawAesKeyBuffer,
    { name: "AES-GCM" },
    false,
    ["decrypt"]
  );

  const plaintextBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBytes(payload.iv) },
    aesKey,
    base64ToBytes(payload.ciphertext)
  );

  return {
    payload,
    decryptedText: decoder.decode(plaintextBuffer)
  };
}
