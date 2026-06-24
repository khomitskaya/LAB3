-- Схема БД для ЛР3. Увесь SQL для створення таблиць зібраний тут.
-- Ідемпотентно: CREATE TABLE IF NOT EXISTS.

-- 1. Користувачі.
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,                 -- UNIQUE: пошта не повторюється
  name        TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('admin','author','reader')), -- CHECK: набір значень
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  deleted_at  TEXT                                  -- NULL = не видалено (soft delete)
);

-- 2. Заявки на доступ. 1:N від users (один користувач — багато заявок).
CREATE TABLE IF NOT EXISTS access_requests (
  id            TEXT PRIMARY KEY,
  requester_id  TEXT NOT NULL,
  access_date   TEXT NOT NULL,
  access_type   TEXT NOT NULL CHECK (access_type IN ('Постійний','Тимчасовий','Разовий')),
  comments      TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  deleted_at    TEXT,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Коментарі до заявки. 1:N від access_requests.
CREATE TABLE IF NOT EXISTS request_comments (
  id           TEXT PRIMARY KEY,
  request_id   TEXT NOT NULL,
  author_name  TEXT NOT NULL CHECK (length(author_name) >= 2), -- CHECK: мінімальна довжина
  body         TEXT NOT NULL CHECK (length(body) >= 1),
  created_at   TEXT NOT NULL,
  FOREIGN KEY (request_id) REFERENCES access_requests(id) ON DELETE CASCADE
);

-- Індекси для зовнішніх ключів (швидші вибірки по батьку).
CREATE INDEX IF NOT EXISTS idx_access_requests_requester ON access_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_request_comments_request ON request_comments(request_id);
