import { db } from '../db/db';
import { lit } from '../db/sql';
import type { AccessRequest, ListQuery } from '../types/models';

interface AccessRequestRow {
  id: string;
  requester_id: string;
  access_date: string;
  access_type: string;
  comments: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

function mapRow(row: AccessRequestRow): AccessRequest {
  return {
    id: row.id,
    requesterId: row.requester_id,
    accessDate: row.access_date,
    accessType: row.access_type as AccessRequest['accessType'],
    comments: row.comments,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

export interface AccessRequestFilters {
  requesterId?: string;
  accessType?: string;
}

// Дозволені поля для сортування (захист від ін'єкції в ORDER BY).
const SORTABLE = new Set(['accessDate', 'accessType', 'createdAt', 'updatedAt']);
const COLUMN: Record<string, string> = {
  accessDate: 'access_date',
  accessType: 'access_type',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

export const accessRequestRepository = {
  // Список з фільтрами + сортуванням + пагінацією (WHERE + ORDER BY + LIMIT/OFFSET).
  findMany(query: ListQuery, filters: AccessRequestFilters): { items: AccessRequest[]; total: number } {
    const conds: string[] = ['deleted_at IS NULL'];
    if (filters.requesterId) conds.push(`requester_id = ${lit(filters.requesterId)}`);
    if (filters.accessType) conds.push(`access_type = ${lit(filters.accessType)}`);
    const where = `WHERE ${conds.join(' AND ')}`;

    const totalRow = db
      .prepare(`SELECT COUNT(*) AS c FROM access_requests ${where}`)
      .get() as { c: number };

    const sortKey = query.sortBy && SORTABLE.has(query.sortBy) ? COLUMN[query.sortBy] : 'created_at';
    const dir = query.sortDir === 'asc' ? 'ASC' : 'DESC';
    const offset = (query.page - 1) * query.pageSize;

    const rows = db
      .prepare(
        `SELECT * FROM access_requests ${where}
         ORDER BY ${sortKey} ${dir}
         LIMIT ${lit(query.pageSize)} OFFSET ${lit(offset)}`,
      )
      .all() as AccessRequestRow[];

    return { items: rows.map(mapRow), total: totalRow.c };
  },

  findById(id: string): AccessRequest | undefined {
    const row = db
      .prepare(`SELECT * FROM access_requests WHERE id = ${lit(id)} AND deleted_at IS NULL`)
      .get() as AccessRequestRow | undefined;
    return row ? mapRow(row) : undefined;
  },

  create(entity: AccessRequest): AccessRequest {
    db.exec(
      `INSERT INTO access_requests
         (id, requester_id, access_date, access_type, comments, created_at, updated_at, deleted_at)
       VALUES (${lit(entity.id)}, ${lit(entity.requesterId)}, ${lit(entity.accessDate)},
               ${lit(entity.accessType)}, ${lit(entity.comments)}, ${lit(entity.createdAt)},
               ${lit(entity.updatedAt)}, ${lit(entity.deletedAt)})`,
    );
    return entity;
  },

  update(entity: AccessRequest): AccessRequest {
    db.exec(
      `UPDATE access_requests SET
         requester_id = ${lit(entity.requesterId)},
         access_date = ${lit(entity.accessDate)},
         access_type = ${lit(entity.accessType)},
         comments = ${lit(entity.comments)},
         updated_at = ${lit(entity.updatedAt)},
         deleted_at = ${lit(entity.deletedAt)}
       WHERE id = ${lit(entity.id)}`,
    );
    return entity;
  },

  softDelete(entity: AccessRequest): AccessRequest {
    entity.deletedAt = new Date().toISOString();
    return this.update(entity);
  },
};
