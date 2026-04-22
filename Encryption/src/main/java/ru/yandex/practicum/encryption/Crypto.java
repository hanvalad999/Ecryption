package ru.yandex.practicum.encryption;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.SecureRandom;
import java.security.Signature;

public final class Crypto {
    private static final String BC = "BC";
    private static final SecureRandom RNG = new SecureRandom();

    private static final int AES_BITS = 256;
    private static final int GCM_TAG_BITS = 128;
    private static final int GCM_IV_BYTES = 12;

    private Crypto() {
    }

    public static EncryptedPayload encryptMessage(byte[] plaintext, User sender, User recipient) {
        try {
            // 1. Генерация симметричного AES-ключа
            SecretKey aesKey = generateAesKey();

            // 2. Создание вектора инициализации (IV)
            byte[] iv = new byte[GCM_IV_BYTES];
            RNG.nextBytes(iv);

            //  ШИФРОВАНИЕ СООБЩЕНИЯ (AES)
            byte[] ciphertext = aesGcmEncrypt(aesKey, iv, plaintext);

            //  ШИФРОВАНИЕ КЛЮЧА (RSA-OAEP)
            byte[] encryptedAesKey = rsaOaepEncrypt(recipient.publicKey(), aesKey.getEncoded());

            // 3. Подпись данных
            byte[] signature = signPayload(sender.privateKey(), buildSignedData(
                    sender.name(),
                    recipient.name(),
                    encryptedAesKey,
                    iv,
                    ciphertext
            ));

            return new EncryptedPayload(
                    sender.name(),
                    recipient.name(),
                    encryptedAesKey,
                    iv,
                    ciphertext,
                    signature
            );
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Encryption failed", e);
        }
    }

    public static byte[] decryptMessage(EncryptedPayload payload, User recipient, User sender) {
        // 1. Проверка имён
        if (!payload.sender().equals(sender.name())) {
            throw new IllegalArgumentException("Имя отправителя в пакете не совпадает с ожидаемым");
        }
        if (!payload.recipient().equals(recipient.name())) {
            throw new IllegalArgumentException("Имя получателя в пакете не совпадает с ожидаемым");
        }

        try {
            // 2. Проверка подписи
            byte[] signatureData = buildSignedData(
                    payload.sender(),
                    payload.recipient(),
                    payload.encryptedAesKey(),
                    payload.iv(),
                    payload.ciphertext()
            );
            verifySignature(sender.publicKey(), signatureData, payload.signature());

            // РАСШИФРОВКА КЛЮЧА (RSA)
            byte[] aesKeyBytes = rsaOaepDecrypt(recipient.privateKey(), payload.encryptedAesKey());
            SecretKey aesKey = new SecretKeySpec(aesKeyBytes, "AES");

            // РАСШИФРОВКА СООБЩЕНИЯ (AES)
            return aesGcmDecrypt(aesKey, payload.iv(), payload.ciphertext());
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Decryption failed", e);
        }
    }

    private static byte[] buildSignedData(String sender,
                                          String recipient,
                                          byte[] encryptedAesKey,
                                          byte[] iv,
                                          byte[] ciphertext) {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        buffer.writeBytes(sender.getBytes(StandardCharsets.UTF_8));
        buffer.write(0);
        buffer.writeBytes(recipient.getBytes(StandardCharsets.UTF_8));
        buffer.write(0);
        buffer.writeBytes(encryptedAesKey);
        buffer.writeBytes(iv);
        buffer.writeBytes(ciphertext);
        return buffer.toByteArray();
    }

    private static SecretKey generateAesKey() throws GeneralSecurityException {
        KeyGenerator kg = KeyGenerator.getInstance("AES", BC);
        kg.init(AES_BITS, RNG);
        return kg.generateKey();
    }

    private static byte[] aesGcmEncrypt(SecretKey key, byte[] iv, byte[] plaintext) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding", BC);
        cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_BITS, iv), RNG);
        return cipher.doFinal(plaintext);
    }

    private static byte[] aesGcmDecrypt(SecretKey key, byte[] iv, byte[] ciphertext) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding", BC);
        cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_BITS, iv));
        return cipher.doFinal(ciphertext);
    }

    private static byte[] rsaOaepEncrypt(PublicKey key, byte[] data) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding", BC);
        cipher.init(Cipher.ENCRYPT_MODE, key, RNG);
        return cipher.doFinal(data);
    }

    private static byte[] rsaOaepDecrypt(PrivateKey key, byte[] data) throws GeneralSecurityException {
        Cipher cipher = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding", BC);
        cipher.init(Cipher.DECRYPT_MODE, key);
        return cipher.doFinal(data);
    }

    private static byte[] signPayload(PrivateKey key, byte[] data) throws GeneralSecurityException {
        Signature signature = Signature.getInstance("SHA256withRSAandMGF1", BC);
        signature.initSign(key, RNG);
        signature.update(data);
        return signature.sign();
    }

    private static void verifySignature(PublicKey key, byte[] data, byte[] signatureBytes) throws GeneralSecurityException {
        Signature signature = Signature.getInstance("SHA256withRSAandMGF1", BC);
        signature.initVerify(key);
        signature.update(data);
        if (!signature.verify(signatureBytes)) {
            throw new GeneralSecurityException("Signature verification failed");
        }
    }
}
