import OvernightRequest from '../models/OvernightRequest.js';
import { getConnectionStatus } from '../config/database.js';

const memoryStore = [];

export async function createOvernight(payload) {
  const required = ['studentId', 'name', 'room', 'startDate', 'endDate', 'destination'];
  const missing = required.filter((field) => !payload[field]);
  if (missing.length) {
    const error = new Error(`필수 입력 항목 누락: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const doc = await OvernightRequest.create(payload);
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
