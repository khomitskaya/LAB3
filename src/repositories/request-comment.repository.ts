import { db } from '../db/db';
import { lit } from '../db/sql';
import type { RequestComment } from '../types/models';

interface CommentRow {
  id: string;
  request_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

function mapRow(row: CommentRow): RequestComment {
  return {
    id: row.id,
    requestId: row.request_id,
    authorName: row.author_name,
    body: row.body,
    createdAt: row.created_at,
  };
}

export const requestCommentRepository = {
  findByRequest(requestId: string): RequestComment[] {
    const rows = db
      .prepare(
        `SELECT * FROM request_comments WHERE request_id = ${lit(requestId)} ORDER BY created_at ASC`,
      )
      .all() as CommentRow[];
    return rows.map(mapRow);
  },

  findById(id: string): RequestComment | undefined {
    const row = db
      .prepare(`SELECT * FROM request_comments WHERE id = ${lit(id)}`)
      .get() as CommentRow | undefined;
    return row ? mapRow(row) : undefined;
  },

  create(entity: RequestComment): RequestComment {
    db.exec(
      `INSERT INTO request_comments (id, request_id, author_name, body, created_at)
       VALUES (${lit(entity.id)}, ${lit(entity.requestId)}, ${lit(entity.authorName)},
               ${lit(entity.body)}, ${lit(entity.createdAt)})`,
    );
    return entity;
  },
};
