package ru.yandex.practicum.encryption;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Locale;

public final class UserStore {
    private static final String BC = "BC";

    private final Path directory;

    public UserStore(Path directory) {
        this.directory = directory;
        try {
            Files.createDirectories(directory);
        } catch (IOException e) {
            throw new IllegalStateException("Не удалось создать директорию для ключей: " + directory, e);
        }
    }

    public User loadOrCreate(String name) {
        String normalized = normalize(name);
        Path publicKeyFile = directory.resolve(normalized + ".pub");
        Path privateKeyFile = directory.resolve(normalized + ".priv");

        boolean publicExists = Files.exists(publicKeyFile);
        boolean privateExists = Files.exists(privateKeyFile);

        if (publicExists && privateExists) {
            return new User(name, readPublicKey(publicKeyFile), readPrivateKey(privateKeyFile));
        }

        if (publicExists ^ privateExists) {
            Path missing = publicExists ? privateKeyFile : publicKeyFile;
            Path present = publicExists ? publicKeyFile : privateKeyFile;
            throw new IllegalStateException(
                    "Неполный набор ключей для «" + name + "»: есть " + present.getFileName()
                            + ", отсутствует " + missing.getFileName()
                            + ". Удалите оставшийся файл или восстановите пару вручную.");
        }

        User user = User.generate(name);
        persistKeys(user, publicKeyFile, privateKeyFile);
        return user;
    }

    private void persistKeys(User user, Path publicKeyFile, Path privateKeyFile) {
        try {
            Base64.Encoder encoder = Base64.getEncoder();
            Files.writeString(publicKeyFile,
                    encoder.encodeToString(user.publicKey().getEncoded()),
                    StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
            Files.writeString(privateKeyFile,
                    encoder.encodeToString(user.privateKey().getEncoded()),
                    StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Не удалось сохранить ключи пользователя " + user.name(), e);
        }
    }

    private PublicKey readPublicKey(Path file) {
        try {
            byte[] encoded = readBase64(file);
            KeyFactory keyFactory = KeyFactory.getInstance("RSA", BC);
            return keyFactory.generatePublic(new X509EncodedKeySpec(encoded));
        } catch (IOException | GeneralSecurityException e) {
            throw new IllegalStateException("Не удалось загрузить публичный ключ из " + file, e);
        }
    }

    private PrivateKey readPrivateKey(Path file) {
        try {
            byte[] encoded = readBase64(file);
            KeyFactory keyFactory = KeyFactory.getInstance("RSA", BC);
            return keyFactory.generatePrivate(new PKCS8EncodedKeySpec(encoded));
        } catch (IOException | GeneralSecurityException e) {
            throw new IllegalStateException("Не удалось загрузить приватный ключ из " + file, e);
        }
    }

    private static byte[] readBase64(Path file) throws IOException {
        String data = Files.readString(file).trim();
        return Base64.getDecoder().decode(data);
    }

    private static String normalize(String name) {
        return name.toLowerCase(Locale.ROOT);
    }
}
