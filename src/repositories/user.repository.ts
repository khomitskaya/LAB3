import { db } from '../db/db';
import { lit } from '../db/sql';
import type { User } from '../types/models';

// Рядок таблиці users (snake_case) -> доменна модель (camelCase).
interface UserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

function mapRow(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role as User['role'],
    passwordHash: '', // пароль у ЛР3 у схемі не зберігаємо (спрощення); поле лишаємо для сумісності DTO
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

export const userRepository = {
  findAll(includeDeleted = false): User[] {
    const where = includeDeleted ? '' : 'WHERE deleted_at IS NULL';
    const rows = db.prepare(`SELECT * FROM users ${where} ORDER BY created_at DESC`).all() as UserRow[];
    return rows.map(mapRow);
  },

  findById(id: string, includeDeleted = false): User | undefined {
    const extra = includeDeleted ? '' : 'AND deleted_at IS NULL';
    const row = db
      .prepare(`SELECT * FROM users WHERE id = ${lit(id)} ${extra}`)
      .get() as UserRow | undefined;
    return row ? mapRow(row) : undefined;
  },

  findByEmail(email: string): User | undefined {
    const row = db
      .prepare(`SELECT * FROM users WHERE email = ${lit(email)}`)
      .get() as UserRow | undefined;
    return row ? mapRow(row) : undefined;
  },

  create(user: User): User {
    db.exec(
      `INSERT INTO users (id, email, name, role, created_at, updated_at, deleted_at)
       VALUES (${lit(user.id)}, ${lit(user.email)}, ${lit(user.name)}, ${lit(user.role)},
               ${lit(user.createdAt)}, ${lit(user.updatedAt)}, ${lit(user.deletedAt)})`,
    );
    return user;
  },

  update(user: User): User {
    db.exec(
      `UPDATE users SET
         email = ${lit(user.email)},
         name = ${lit(user.name)},
         role = ${lit(user.role)},
         updated_at = ${lit(user.updatedAt)},
         deleted_at = ${lit(user.deletedAt)}
       WHERE id = ${lit(user.id)}`,
    );
    return user;
  },

  softDelete(user: User): User {
    user.deletedAt = new Date().toISOString();
    return this.update(user);
  },
};
