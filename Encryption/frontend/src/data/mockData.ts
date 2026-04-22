import { Message, Post, UserPreview } from "../types";

export const currentUser: UserPreview = {
  id: 1,
  username: "cryptomila",
  fullName: "Мила Орлова",
  title: "Java Developer • App Security",
  avatar: "MO",
  isOnline: true
};

export const suggestedUsers: UserPreview[] = [
  {
    id: 2,
    username: "alexsec",
    fullName: "Алексей Миронов",
    title: "Security Engineer",
    avatar: "AM",
    isOnline: true,
    mutualFriends: 8
  },
  {
    id: 3,
    username: "olga_dev",
    fullName: "Ольга Савина",
    title: "Backend • Spring Boot",
    avatar: "OS",
    mutualFriends: 4
  },
  {
    id: 4,
    username: "romanux",
    fullName: "Роман Белый",
    title: "Product Designer",
    avatar: "RB",
    isOnline: true,
    mutualFriends: 2
  }
];

export const posts: Post[] = [
  {
    id: 101,
    author: suggestedUsers[0],
    createdAt: "12 мин назад",
    content:
      "Собрал демо безопасного мессенджера внутри учебной соцсети: JWT для API, Argon2 для паролей и AES-GCM для хранения приватных полей.",
    tags: ["spring-security", "argon2", "aes-gcm"],
    likes: 42,
    comments: 11
  },
  {
    id: 102,
    author: currentUser,
    createdAt: "1 час назад",
    content:
      "Следующий шаг по проекту: разделить backend на auth, profile, feed и messaging модули, чтобы криптография не размазывалась по всему коду.",
    tags: ["architecture", "java", "education"],
    likes: 29,
    comments: 5
  },
  {
    id: 103,
    author: suggestedUsers[1],
    createdAt: "Сегодня, 09:20",
    content:
      "Для учебных проектов лучше сразу закладывать DTO, валидацию и глобальный обработчик ошибок. Потом это экономит много времени при расширении API.",
    tags: ["rest-api", "dto", "validation"],
    likes: 33,
    comments: 7
  }
];

export const dialogs = [
  {
    id: 201,
    user: suggestedUsers[0],
    preview: "Скинул схему хранения ключей для сообщений.",
    time: "11:40"
  },
  {
    id: 202,
    user: suggestedUsers[1],
    preview: "Давай вынесем auth в отдельный пакет.",
    time: "10:05"
  },
  {
    id: 203,
    user: suggestedUsers[2],
    preview: "Нужна ещё мобильная версия профиля.",
    time: "Вчера"
  }
];

export const conversation: Message[] = [
  {
    id: 1,
    sender: "them",
    text: "Я подготовил схему для encrypted private messages. Хотите, чтобы payload включал подпись отправителя?",
    time: "11:31"
  },
  {
    id: 2,
    sender: "me",
    text: "Да. Для учебного проекта это хорошо показывает проверку целостности и авторства.",
    time: "11:33"
  },
  {
    id: 3,
    sender: "them",
    text: "Тогда в сообщении будут ciphertext, iv, encryptedKey и signature. На UI можно показать статус protected.",
    time: "11:35"
  }
];
