// Внутрішні доменні моделі (не віддаються клієнту «як є»).

export type UserRole = 'admin' | 'author' | 'reader';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string; // внутрішнє поле, НІКОЛИ не повертається в DTO
  createdAt: string; // ISO
  updatedAt: string; // ISO
  deletedAt: string | null; // soft delete
}

// Тип доступу — перенесено з ЛР1 (select: Постійний | Тимчасовий | Разовий).
export type AccessType = 'Постійний' | 'Тимчасовий' | 'Разовий';

// Заявка на доступ — основна доменна сутність (продовження ЛР1).
export interface AccessRequest {
  id: string;
  requesterId: string; // uuid існуючого User
  accessDate: string; // ISO datetime
  accessType: AccessType;
  comments: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  deletedAt: string | null; // soft delete
}

// Уніфікована відповідь для списків.
export interface ListResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Опції запиту списку після парсингу query-параметрів.
export interface ListQuery {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDir: 'asc' | 'desc';
}

// Коментар до заявки — третя таблиця (1:N від access_requests).
export interface RequestComment {
  id: string;
  requestId: string;
  authorName: string;
  body: string;
  createdAt: string; // ISO
}
