import { FormEvent, useEffect, useState } from "react";
import { MessageBubble } from "../components/MessageBubble";
import { conversation, dialogs } from "../data/mockData";
import {
  decryptFromSender,
  encryptForRecipient,
  generateParticipantKeys,
  getCryptoSupportState
} from "../lib/secureChat";
import { Message } from "../types";

export function ChatPage() {
  const activeDialog = dialogs[0];
  const [messages, setMessages] = useState<Message[]>(conversation);
  const [draft, setDraft] = useState("");
  const [cryptoReady, setCryptoReady] = useState(false);
  const [isPreparing, setIsPreparing] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [cryptoError, setCryptoError] = useState<string | null>(null);
  const [participants, setParticipants] = useState<{
    me: Awaited<ReturnType<typeof generateParticipantKeys>>;
    them: Awaited<ReturnType<typeof generateParticipantKeys>>;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function prepareKeys() {
      const support = getCryptoSupportState();
      if (!support.supported) {
        if (!isMounted) {
          return;
        }

        setCryptoReady(false);
        setIsPreparing(false);
        setCryptoError(support.reason ?? "Шифрование недоступно");
        return;
      }

      try {
        const [me, them] = await Promise.all([
          generateParticipantKeys("Мила Орлова"),
          generateParticipantKeys(activeDialog.user.fullName)
        ]);

        if (!isMounted) {
          return;
        }

        setParticipants({ me, them });
        setCryptoReady(true);
        setIsPreparing(false);
        setMessages((currentMessages) => [
          ...currentMessages,
          {
            id: Date.now(),
            sender: "system",
            text: "Защищённый канал готов. Новые сообщения будут шифроваться перед отправкой и сразу проверяться у получателя.",
            time: new Date().toLocaleTimeString("ru-RU", {
              hour: "2-digit",
              minute: "2-digit"
            })
          }
        ]);
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setCryptoReady(false);
        setIsPreparing(false);
        setCryptoError(
          error instanceof Error ? error.message : "Не удалось подготовить криптографические ключи"
        );
      }
    }

    void prepareKeys();

    return () => {
      isMounted = false;
    };
  }, [activeDialog.user.fullName]);

  function getTimestamp() {
    return new Date().toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  async function buildEncryptedMessage(
    text: string,
    sender: "me" | "them",
    senderKeys: Awaited<ReturnType<typeof generateParticipantKeys>>,
    recipientKeys: Awaited<ReturnType<typeof generateParticipantKeys>>
  ): Promise<Message> {
    const payload = await encryptForRecipient(text, senderKeys, recipientKeys);
    const decrypted = await decryptFromSender(payload, senderKeys, recipientKeys);

    return {
      id: Date.now() + Math.floor(Math.random() * 1000),
      sender,
      text,
      time: getTimestamp(),
      status: "verified",
      encryptedPayload: payload,
      decryptedForRecipient: decrypted.decryptedText
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedDraft = draft.trim();
    if (!trimmedDraft || !participants) {
      if (!participants) {
        setCryptoError(
          "Ключи ещё не готовы. Дождитесь инициализации или проверьте, что приложение открыто через localhost/HTTPS."
        );
      }
      return;
    }

    try {
      setIsSending(true);
      const nextMessage = await buildEncryptedMessage(
        trimmedDraft,
        "me",
        participants.me,
        participants.them
      );

      setMessages((currentMessages) => [...currentMessages, nextMessage]);
      setDraft("");
      setCryptoError(null);

      if (trimmedDraft.toLowerCase() === "привет") {
        const replyMessage = await buildEncryptedMessage(
          "Hi",
          "them",
          participants.them,
          participants.me
        );

        setMessages((currentMessages) => [...currentMessages, replyMessage]);
      }
    } catch (error) {
      setCryptoError(
        error instanceof Error ? error.message : "Ошибка при шифровании или расшифровке сообщения"
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="chat-layout">
      <aside className="card chat-sidebar">
        <div className="section-heading compact">
          <span className="eyebrow">Диалоги</span>
          <h1>Личные сообщения</h1>
        </div>

        <div className="stack">
          {dialogs.map((dialog, index) => (
            <button
              type="button"
              key={dialog.id}
              className={`dialog-item${index === 0 ? " active" : ""}`}
            >
              <div className="avatar">{dialog.user.avatar}</div>
              <div>
                <strong>{dialog.user.fullName}</strong>
                <p>{dialog.preview}</p>
              </div>
              <span>{dialog.time}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="card chat-panel">
        <div className="chat-header">
          <div>
            <span className="eyebrow">Protected chat</span>
            <h2>{activeDialog.user.fullName}</h2>
          </div>
          <div className="security-pill">
            {cryptoReady ? "encrypted" : isPreparing ? "initializing keys" : "crypto unavailable"}
          </div>
        </div>

        <div className="crypto-note">
          <strong>Как это работает:</strong>
          <p>
            При отправке сообщение шифруется одноразовым ключом `AES-GCM`, этот ключ
            шифруется публичным `RSA-OAEP` ключом получателя, а весь payload подписывается
            отправителем через `RSA-PSS`. После этого demo сразу выполняет проверку подписи
            и расшифровку у получателя.
          </p>
          {cryptoError ? <p className="crypto-error">{cryptoError}</p> : null}
        </div>

        <div className="message-list">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </div>

        <form className="message-form" onSubmit={(event) => void handleSubmit(event)}>
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={!cryptoReady || isSending}
            placeholder={
              cryptoReady
                ? "Введите сообщение. Оно будет зашифровано перед отправкой."
                : "Ожидание готовности криптографического канала"
            }
          />
          <button
            className="primary-button"
            type="submit"
            disabled={!cryptoReady || !draft.trim() || isSending}
          >
            {isSending ? "Шифрование..." : "Отправить"}
          </button>
        </form>
      </section>
    </div>
  );
}
