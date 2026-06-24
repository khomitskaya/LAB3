# ЛР3 — SQLite: реляційна модель, CRUD, підключення SQLite у бекенді

## Технологічний стек

- **Runtime**: Node.js 20+
- **Мова**: TypeScript
- **Фреймворк**: Express 4
- **База даних**: SQLite (через `better-sqlite3`)
- **Валідація**: Zod

---

## Запуск проєкту

### 1. Встановлення залежностей

```bash
npm install
```

### 2. Запуск у dev-режимі

```bash
npm run dev
```

Сервер запуститься на http://localhost:3000

При першому запуску автоматично:
- створюється директорія `data/`
- створюється файл бази даних `data/app.db`
- ініціалізується схема (CREATE TABLE IF NOT EXISTS ...)
- заповнюється seed-даними (один адмін + одна тестова заявка)

### 3. Збірка та запуск з dist

```bash
npm run build
npm start
```

### 4. Де знаходиться база даних

Файл БД: `./data/app.db` — **не комітиться** в репозиторій (є в `.gitignore`).

---

## Схема бази даних

### Таблиці та зв'язки

```
users (1) ──────────< access_requests (1) ──────────< request_comments
```

### users

| Поле         | Тип   | Обмеження                              | Опис                         |
|-------------|-------|----------------------------------------|------------------------------|
| id          | TEXT  | PRIMARY KEY                            | UUID                         |
| email       | TEXT  | NOT NULL, UNIQUE                       | Електронна пошта             |
| name        | TEXT  | NOT NULL                               | Ім'я користувача             |
| role        | TEXT  | NOT NULL, CHECK (admin/author/reader)  | Роль                         |
| created_at  | TEXT  | NOT NULL                               | ISO datetime                 |
| updated_at  | TEXT  | NOT NULL                               | ISO datetime                 |
| deleted_at  | TEXT  |                                        | NULL = не видалено (soft delete) |

### access_requests

| Поле          | Тип   | Обмеження                                    | Опис              |
|--------------|-------|----------------------------------------------|-------------------|
| id           | TEXT  | PRIMARY KEY                                  | UUID              |
| requester_id | TEXT  | NOT NULL, FK → users(id) ON DELETE CASCADE   | Хто подав заявку  |
| access_date  | TEXT  | NOT NULL                                     | Дата доступу      |
| access_type  | TEXT  | NOT NULL, CHECK (Постійний/Тимчасовий/Разовий) | Тип доступу     |
| comments     | TEXT  | NOT NULL DEFAULT ''                          | Коментар          |
| created_at   | TEXT  | NOT NULL                                     | ISO datetime      |
| updated_at   | TEXT  | NOT NULL                                     | ISO datetime      |
| deleted_at   | TEXT  |                                              | Soft delete       |

### request_comments

| Поле         | Тип   | Обмеження                                          | Опис             |
|-------------|-------|-----------------------------------------------------|------------------|
| id          | TEXT  | PRIMARY KEY                                         | UUID             |
| request_id  | TEXT  | NOT NULL, FK → access_requests(id) ON DELETE CASCADE | До якої заявки  |
| author_name | TEXT  | NOT NULL, CHECK (length >= 2)                       | Ім'я автора      |
| body        | TEXT  | NOT NULL, CHECK (length >= 1)                       | Текст коментаря  |
| created_at  | TEXT  | NOT NULL                                            | ISO datetime     |

### Обмеження цілісності

- `NOT NULL` — всі обов'язкові поля
- `UNIQUE` — `users.email`
- `CHECK` — `users.role`, `access_requests.access_type`, довжина `author_name` та `body`
- `FOREIGN KEY` з `ON DELETE CASCADE` — при видаленні користувача видаляються його заявки; при видаленні заявки — її коментарі
- `PRAGMA foreign_keys = ON` — вмикається при кожному відкритті з'єднання

---

## API Endpoints

### Users — `/api/users`

| Метод  | URL              | Опис                        | HTTP-код |
|--------|------------------|-----------------------------|----------|
| GET    | `/api/users`     | Список користувачів         | 200      |
| GET    | `/api/users/:id` | Отримати користувача за id  | 200/404  |
| POST   | `/api/users`     | Створити користувача        | 201/400/409 |
| PUT    | `/api/users/:id` | Повна заміна користувача    | 200/400/404/409 |
| PATCH  | `/api/users/:id` | Часткове оновлення          | 200/400/404/409 |
| DELETE | `/api/users/:id` | Soft delete користувача     | 204/404  |

Query-параметри для GET `/api/users`: `page`, `pageSize`, `sortBy`, `sortDir`, `role`

### Access Requests — `/api/access-requests`

| Метод  | URL                        | Опис                          | HTTP-код |
|--------|----------------------------|-------------------------------|----------|
| GET    | `/api/access-requests`     | Список заявок                 | 200      |
| GET    | `/api/access-requests/:id` | Отримати заявку за id         | 200/404  |
| POST   | `/api/access-requests`     | Створити заявку               | 201/400  |
| PUT    | `/api/access-requests/:id` | Повна заміна заявки           | 200/400/404 |
| PATCH  | `/api/access-requests/:id` | Часткове оновлення            | 200/400/404 |
| DELETE | `/api/access-requests/:id` | Soft delete заявки            | 204/404  |

Query-параметри: `page`, `pageSize`, `sortBy` (accessDate/accessType/createdAt/updatedAt), `sortDir`, `requesterId`, `accessType`

### Request Comments — `/api/access-requests/:requestId/comments`

| Метод | URL                                              | Опис                         | HTTP-код |
|-------|--------------------------------------------------|------------------------------|----------|
| GET   | `/api/access-requests/:requestId/comments`       | Коментарі до заявки          | 200/404  |
| POST  | `/api/access-requests/:requestId/comments`       | Додати коментар              | 201/400/404 |

---

## Приклади запитів (curl)

### 1. Створити користувача (успішно → 201)

```bash
curl -s -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"bob@example.com","name":"Bob","role":"author","password":"secret123"}' | jq
```

### 2. Отримати список користувачів з сортуванням (WHERE + ORDER BY + LIMIT)

```bash
curl -s "http://localhost:3000/api/users?page=1&pageSize=5&sortBy=createdAt&sortDir=desc" | jq
```

### 3. Отримати список заявок з фільтром + пагінацією (WHERE + ORDER BY + LIMIT)

```bash
curl -s "http://localhost:3000/api/access-requests?accessType=Постійний&sortBy=accessDate&sortDir=asc&page=1&pageSize=10" | jq
```

### 4. Помилка 409 — дублікат email

```bash
curl -s -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","name":"Dup","role":"reader","password":"pass123"}' | jq
# → 409 Conflict: User with email "admin@example.com" already exists
```

### 5. Помилка 400 — некоректне тіло (відсутні обов'язкові поля)

```bash
curl -s -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"x@x.com"}' | jq
# → 400 VALIDATION_ERROR
```

### 6. Помилка 404 — ресурс не знайдений

```bash
curl -s http://localhost:3000/api/users/nonexistent-id | jq
# → 404 NOT_FOUND
```
