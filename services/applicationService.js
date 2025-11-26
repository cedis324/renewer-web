import ApplicationRequest from '../models/ApplicationRequest.js';
import { getConnectionStatus } from '../config/database.js';

const memoryStore = [];

export async function submitApplication(payload) {
  const required = ['studentId', 'name', 'department', 'grade', 'phone', 'email', 'roomType'];
  const missing = required.filter((field) => !payload[field]);
  if (missing.length) {
    const error = new Error(`필수 항목 누락: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const doc = await ApplicationRequest.create(payload);
    return doc.toObject();
  }

  const record = {
    ...payload,
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date(),
  };
  memoryStore.push(record);
  return record;
}
