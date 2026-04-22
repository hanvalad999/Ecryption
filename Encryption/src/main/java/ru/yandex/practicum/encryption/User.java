package ru.yandex.practicum.encryption;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.PublicKey;

public record User(String name, PublicKey publicKey, PrivateKey privateKey) {
    private static final String BC = "BC";
    private static final int RSA_BITS = 2048;

    public static User generate(String name) {
        try {
            KeyPairGenerator kpg = KeyPairGenerator.getInstance("RSA", BC);
            kpg.initialize(RSA_BITS);
            KeyPair kp = kpg.generateKeyPair();
            return new User(name, kp.getPublic(), kp.getPrivate());
        } catch (Exception e) {
            throw new IllegalStateException("RSA key generation failed", e);
        }
    }
}

