export type NavItem = {
  label: string;
  to: string;
};

export type UserPreview = {
  id: number;
  username: string;
  fullName: string;
  title: string;
  avatar: string;
  isOnline?: boolean;
  mutualFriends?: number;
};

export type Post = {
  id: number;
  author: UserPreview;
  createdAt: string;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
};

export type Message = {
  id: number;
  sender: "me" | "them" | "system";
  text: string;
  time: string;
  status?: "encrypted" | "decrypted" | "verified";
  encryptedPayload?: EncryptedPayload;
  decryptedForRecipient?: string;
};

export type EncryptedPayload = {
  algorithm: string;
  ciphertext: string;
  iv: string;
  encryptedKey: string;
  signature: string;
  senderKeyId: string;
  recipientKeyId: string;
};
