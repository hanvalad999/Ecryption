package ru.yandex.practicum.encryption;

import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.security.Security;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CryptoTest {
    @BeforeAll
    static void setupProvider() {
        Security.addProvider(new BouncyCastleProvider());
    }

    @Test
    void encryptDecryptRoundTrip() {
        User sender = User.generate("Alice");
        User recipient = User.generate("Bob");
        byte[] message = "Привет, это тестовое сообщение".getBytes(StandardCharsets.UTF_8);

        EncryptedPayload payload = Crypto.encryptMessage(message, sender, recipient);
        byte[] decrypted = Crypto.decryptMessage(payload, recipient, sender);

        assertArrayEquals(message, decrypted, "Полученное сообщение должно совпадать с исходным");
    }

    @Test
    void tamperingCiphertextFails() {
        User sender = User.generate("Alice");
        User recipient = User.generate("Bob");
        byte[] message = "Attack at dawn".getBytes(StandardCharsets.UTF_8);

        EncryptedPayload payload = Crypto.encryptMessage(message, sender, recipient);
        byte[] tamperedCiphertext = payload.ciphertext().clone();
        tamperedCiphertext[0] ^= 0x01;

        EncryptedPayload tampered = new EncryptedPayload(
                payload.sender(),
                payload.recipient(),
                payload.encryptedAesKey(),
                payload.iv(),
                tamperedCiphertext,
                payload.signature()
        );

        assertThrows(IllegalStateException.class,
                () -> Crypto.decryptMessage(tampered, recipient, sender),
                "Модифицированный ciphertext должен приводить к ошибке");
    }

    @Test
    void tamperingSignatureFails() {
        User sender = User.generate("Alice");
        User recipient = User.generate("Bob");
        byte[] message = "Подпись важна".getBytes(StandardCharsets.UTF_8);

        EncryptedPayload payload = Crypto.encryptMessage(message, sender, recipient);
        byte[] brokenSignature = payload.signature().clone();
        brokenSignature[0] ^= 0x02;

        EncryptedPayload tampered = new EncryptedPayload(
                payload.sender(),
                payload.recipient(),
                payload.encryptedAesKey(),
                payload.iv(),
                payload.ciphertext(),
                brokenSignature
        );

        assertThrows(IllegalStateException.class,
                () -> Crypto.decryptMessage(tampered, recipient, sender),
                "Подмена подписи должна приводить к ошибке");
    }

    @Test
    void mismatchedSenderRejectedBeforeCrypto() {
        User alice = User.generate("Alice");
        User bob = User.generate("Bob");
        User charlie = User.generate("Charlie");
        byte[] message = "Mismatch test".getBytes(StandardCharsets.UTF_8);

        EncryptedPayload payload = Crypto.encryptMessage(message, alice, bob);

        assertThrows(IllegalArgumentException.class,
                () -> Crypto.decryptMessage(payload, bob, charlie),
                "Должен выбрасываться IllegalArgumentException при несовпадении имени отправителя");
    }
}
