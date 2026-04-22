package ru.yandex.practicum.encryption;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class UserStoreTest {
    @Test
    void incompleteKeyPair_rejectsWhenOnlyPublicExists(@TempDir Path dir) throws Exception {
        Files.writeString(dir.resolve("alice.pub"), "stub");
        UserStore store = new UserStore(dir);
        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> store.loadOrCreate("Alice"));
        assertTrue(ex.getMessage().contains("alice.priv"), ex.getMessage());
    }

    @Test
    void incompleteKeyPair_rejectsWhenOnlyPrivateExists(@TempDir Path dir) throws Exception {
        Files.writeString(dir.resolve("alice.priv"), "stub");
        UserStore store = new UserStore(dir);
        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> store.loadOrCreate("Alice"));
        assertTrue(ex.getMessage().contains("alice.pub"), ex.getMessage());
    }
}
