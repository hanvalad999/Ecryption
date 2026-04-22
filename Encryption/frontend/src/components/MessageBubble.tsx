import { Message } from "../types";

type MessageBubbleProps = {
  message: Message;
};

export function MessageBubble({ message }: MessageBubbleProps) {
  if (message.sender === "system") {
    return (
      <div className="message-row system">
        <div className="system-bubble">
          <p>{message.text}</p>
          <span>{message.time}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`message-row ${message.sender === "me" ? "outgoing" : "incoming"}`}>
      <div className="message-bubble">
        <p>{message.text}</p>
        {message.status ? <small className="message-status">{message.status}</small> : null}
        <span>{message.time}</span>
        {message.encryptedPayload ? (
          <details className="payload-details">
            <summary>Показать payload</summary>
            <div className="payload-grid">
              <code>alg: {message.encryptedPayload.algorithm}</code>
              <code>iv: {message.encryptedPayload.iv}</code>
              <code>key: {message.encryptedPayload.encryptedKey}</code>
              <code>cipher: {message.encryptedPayload.ciphertext}</code>
              <code>sig: {message.encryptedPayload.signature}</code>
            </div>
          </details>
        ) : null}
        {message.decryptedForRecipient ? (
          <div className="decrypted-box">
            <strong>После расшифровки:</strong>
            <p>{message.decryptedForRecipient}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
