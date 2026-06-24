import { createApp } from './app';
import { config } from './config/env';
import { initSchema } from './db/db';
import { userRepository, accessRequestRepository } from './repositories';
import { generateId, nowIso } from './utils/id';
import type { User, AccessRequest } from './types/models';

// 1. Ініціалізація схеми БД (CREATE TABLE IF NOT EXISTS ...).
initSchema();

// 2. Seed лише якщо БД порожня (дані тепер персистентні між запусками).
function seedIfEmpty(): void {
  if (userRepository.findAll(true).length > 0) {
    console.log('[seed] database not empty, skipping seed');
    return;
  }
  const ts = nowIso();
  const admin: User = {
    id: generateId(),
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    passwordHash: '',
    createdAt: ts,
    updatedAt: ts,
    deletedAt: null,
  };
  userRepository.create(admin);

  const request: AccessRequest = {
    id: generateId(),
    requesterId: admin.id,
    accessDate: ts,
    accessType: 'Постійний',
    comments: 'Seeded access request',
    createdAt: ts,
    updatedAt: ts,
    deletedAt: null,
  };
  accessRequestRepository.create(request);

  console.log(`[seed] admin id:          ${admin.id}`);
  console.log(`[seed] access request id: ${request.id}`);
}

seedIfEmpty();

const app = createApp();
app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
