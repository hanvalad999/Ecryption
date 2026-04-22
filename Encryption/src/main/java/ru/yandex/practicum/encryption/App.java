package ru.yandex.practicum.encryption;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.Security;
import java.util.Base64;
import java.util.Scanner;

import org.bouncycastle.jce.provider.BouncyCastleProvider;

public final class App {
    private static final Path KEY_DIRECTORY = Path.of("keys");

    public static void main(String[] args) {
        Security.addProvider(new BouncyCastleProvider());

        UserStore userStore = new UserStore(KEY_DIRECTORY);
        User alice = userStore.loadOrCreate("Alice");
        User bob = userStore.loadOrCreate("Bob");

        System.out.println("Готово. Пользователи созданы: Alice и Bob (RSA-ключи сгенерированы).");
        System.out.println("Команды: send, demo, exit");

        try (Scanner scanner = new Scanner(System.in, StandardCharsets.UTF_8)) {
            while (true) {
                System.out.print("> ");
                String cmd = scanner.nextLine().trim().toLowerCase();
                switch (cmd) {
                    case "exit" -> {
                        return;
                    }
                    case "demo" -> runDemo(alice, bob);
                    case "send" -> runSend(scanner, alice, bob);
                    case "" -> {
                        // ignore
                    }
                    default -> System.out.println("Неизвестная команда. Используйте: send, demo, exit");
                }
            }
        }
    }

    private static void runDemo(User alice, User bob) {
        String message = "Привет, Bob! Это секретное сообщение от Alice.";
        EncryptedPayload payload = Crypto.encryptMessage(
                message.getBytes(StandardCharsets.UTF_8),
                alice,
                bob
        );

        System.out.println("Зашифрованный пакет (Base64):");
        printPayload(payload);

        byte[] decrypted = Crypto.decryptMessage(payload, bob, alice);
        System.out.println("Расшифровка у Bob:");
        System.out.println(new String(decrypted, StandardCharsets.UTF_8));
    }

    private static void runSend(Scanner scanner, User alice, User bob) {
        System.out.print("Отправитель (alice/bob): ");
        String senderName = scanner.nextLine().trim().toLowerCase();
        System.out.print("Получатель (alice/bob): ");
        String recipientName = scanner.nextLine().trim().toLowerCase();

        User sender = switch (senderName) {
            case "alice" -> alice;
            case "bob" -> bob;
            default -> null;
        };
        User recipient = switch (recipientName) {
            case "alice" -> alice;
            case "bob" -> bob;
            default -> null;
        };

        if (sender == null || recipient == null || sender == recipient) {
            System.out.println("Ошибка: укажите разных пользователей (alice/bob).");
            return;
        }

        System.out.print("Введите сообщение: ");
        String message = scanner.nextLine();

        EncryptedPayload payload = Crypto.encryptMessage(
                message.getBytes(StandardCharsets.UTF_8),
                sender,
                recipient
        );

        System.out.println("Пакет для передачи (Base64):");
        printPayload(payload);

        byte[] decrypted = Crypto.decryptMessage(payload, recipient, sender);
        System.out.println("Расшифровка у " + recipient.name() + ":");
        System.out.println(new String(decrypted, StandardCharsets.UTF_8));
    }

    private static void printPayload(EncryptedPayload payload) {
        Base64.Encoder b64 = Base64.getEncoder();
        System.out.println("sender=" + payload.sender());
        System.out.println("recipient=" + payload.recipient());
        System.out.println("encryptedAesKey=" + b64.encodeToString(payload.encryptedAesKey()));
        System.out.println("iv=" + b64.encodeToString(payload.iv()));
        System.out.println("ciphertext=" + b64.encodeToString(payload.ciphertext()));
        System.out.println("signature=" + b64.encodeToString(payload.signature()));
    }
}
