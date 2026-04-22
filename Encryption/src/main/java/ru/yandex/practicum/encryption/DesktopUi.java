package ru.yandex.practicum.encryption;

import org.bouncycastle.jce.provider.BouncyCastleProvider;

import javax.swing.JButton;
import javax.swing.JComboBox;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;
import javax.swing.SwingUtilities;
import java.awt.BorderLayout;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.Insets;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.security.Security;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

public final class DesktopUi {
    private static final Path KEY_DIRECTORY = Path.of("keys");

    private final Map<String, User> users;
    private final JComboBox<String> senderCombo;
    private final JComboBox<String> recipientCombo;
    private final JTextArea messageArea;
    private final JTextArea logArea;

    private DesktopUi(Map<String, User> users) {
        this.users = users;
        this.senderCombo = new JComboBox<>(users.keySet().toArray(String[]::new));
        this.recipientCombo = new JComboBox<>(users.keySet().toArray(String[]::new));
        this.messageArea = new JTextArea(4, 40);
        this.logArea = new JTextArea();
        this.logArea.setEditable(false);
        this.logArea.setLineWrap(true);
        this.logArea.setWrapStyleWord(true);
    }

    public static void main(String[] args) {
        Security.addProvider(new BouncyCastleProvider());
        UserStore store = new UserStore(KEY_DIRECTORY);
        launch(store);
    }

    public static void launch(UserStore store) {
        SwingUtilities.invokeLater(() -> {
            Map<String, User> defaultUsers = loadDefaultUsers(store);
            DesktopUi ui = new DesktopUi(defaultUsers);
            ui.showFrame();
        });
    }

    private static Map<String, User> loadDefaultUsers(UserStore store) {
        Map<String, User> map = new LinkedHashMap<>();
        map.put("Alice", store.loadOrCreate("Alice"));
        map.put("Bob", store.loadOrCreate("Bob"));
        return map;
    }

    private void showFrame() {
        JFrame frame = new JFrame("Encrypted Messenger Demo");
        frame.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);
        frame.setLayout(new BorderLayout(8, 8));
        frame.add(buildControlPanel(), BorderLayout.NORTH);
        frame.add(new JScrollPane(messageArea), BorderLayout.CENTER);
        frame.add(new JScrollPane(logArea), BorderLayout.SOUTH);
        frame.pack();
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
    }

    private JPanel buildControlPanel() {
        JPanel panel = new JPanel(new GridBagLayout());
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(4, 4, 4, 4);
        gbc.anchor = GridBagConstraints.WEST;

        gbc.gridx = 0;
        gbc.gridy = 0;
        panel.add(new JLabel("Отправитель"), gbc);
        gbc.gridx = 1;
        senderCombo.setSelectedIndex(0);
        panel.add(senderCombo, gbc);

        gbc.gridx = 0;
        gbc.gridy = 1;
        panel.add(new JLabel("Получатель"), gbc);
        gbc.gridx = 1;
        recipientCombo.setSelectedIndex(Math.min(1, recipientCombo.getItemCount() - 1));
        panel.add(recipientCombo, gbc);

        gbc.gridx = 0;
        gbc.gridy = 2;
        gbc.gridwidth = 2;
        JButton sendButton = new JButton("Отправить");
        sendButton.addActionListener(e -> sendMessage());
        panel.add(sendButton, gbc);

        return panel;
    }

    private void sendMessage() {
        String senderName = (String) senderCombo.getSelectedItem();
        String recipientName = (String) recipientCombo.getSelectedItem();
        if (senderName == null || recipientName == null) {
            showError("Выберите отправителя и получателя");
            return;
        }
        if (senderName.equals(recipientName)) {
            showError("Отправитель и получатель должны различаться");
            return;
        }
        String message = messageArea.getText().trim();
        if (message.isEmpty()) {
            showError("Введите текст сообщения");
            return;
        }

        User sender = users.get(senderName);
        User recipient = users.get(recipientName);

        try {
            EncryptedPayload payload = Crypto.encryptMessage(
                    message.getBytes(StandardCharsets.UTF_8),
                    sender,
                    recipient
            );
            byte[] decrypted = Crypto.decryptMessage(payload, recipient, sender);
            appendLog(payload, new String(decrypted, StandardCharsets.UTF_8));
            messageArea.setText("");
        } catch (Exception ex) {
            showError("Ошибка отправки: " + ex.getMessage());
        }
    }

    private void appendLog(EncryptedPayload payload, String plaintext) {
        Base64.Encoder encoder = Base64.getEncoder();
        StringBuilder builder = new StringBuilder();
        builder.append(payload.sender()).append(" -> ").append(payload.recipient()).append('\n');
        builder.append("Plaintext: ").append(plaintext).append('\n');
        builder.append("encryptedAesKey=").append(encoder.encodeToString(payload.encryptedAesKey())).append('\n');
        builder.append("iv=").append(encoder.encodeToString(payload.iv())).append('\n');
        builder.append("ciphertext=").append(encoder.encodeToString(payload.ciphertext())).append('\n');
        builder.append("signature=").append(encoder.encodeToString(payload.signature())).append('\n');
        builder.append("---\n\n");
        logArea.append(builder.toString());
        logArea.setCaretPosition(logArea.getDocument().getLength());
    }

    private void showError(String message) {
        JOptionPane.showMessageDialog(null, message, "Ошибка", JOptionPane.ERROR_MESSAGE);
    }
}
