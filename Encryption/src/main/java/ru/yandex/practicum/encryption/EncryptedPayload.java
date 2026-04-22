package ru.yandex.practicum.encryption;

public record EncryptedPayload(
        String sender,
        String recipient,
        byte[] encryptedAesKey,
        byte[] iv,
        byte[] ciphertext,
        byte[] signature
) {
}
