import ApplicationRequest from '../models/ApplicationRequest.js';
import { getConnectionStatus } from '../config/database.js';

const memoryStore = [];

function normalizeString(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFC').trim();
}

function toPlainObject(doc) {
  if (!doc) return null;
  if (typeof doc.toObject === 'function') return doc.toObject();
  return { ...doc };
}

function buildMemoryRecord(payload) {
  return {
    ...payload,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date(),
  };
}

export async function submitApplication(payload = {}) {
  const required = ['studentId', 'name', 'department', 'grade', 'phone', 'email', 'roomType'];
  const missing = required.filter((field) => !normalizeString(payload[field]));
  if (missing.length) {
    const error = new Error(`필수 항목 누락: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }

  const sanitized = {
    studentId: normalizeString(payload.studentId),
    name: normalizeString(payload.name),
    department: normalizeString(payload.department),
    grade: normalizeString(payload.grade),
    phone: normalizeString(payload.phone),
    email: normalizeString(payload.email),
    roomType: normalizeString(payload.roomType),
    guardianPhone: normalizeString(payload.guardianPhone),
    specialNeeds: normalizeString(payload.specialNeeds),
    preference: normalizeString(payload.preference),
  };

  if (getConnectionStatus()) {
    const doc = await ApplicationRequest.create(sanitized);
    return toPlainObject(doc);
  }

  const record = buildMemoryRecord(sanitized);
  memoryStore.push(record);
  return record;
}

export async function listApplications({ studentId } = {}) {
  const filterId = normalizeString(studentId);

  if (getConnectionStatus()) {
    const filter = {};
    if (filterId) filter.studentId = filterId;
    const rows = await ApplicationRequest.find(filter).sort({ createdAt: -1 }).lean();
    return rows.map(toPlainObject);
  }

  let rows = [...memoryStore];
  if (filterId) rows = rows.filter((item) => item.studentId === filterId);
  return rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function removeApplication(idRaw) {
  const id = normalizeString(idRaw);
  if (!id) {
    const error = new Error('id가 필요합니다.');
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const deleted = await ApplicationRequest.findByIdAndDelete(id).lean();
    if (!deleted) {
      const error = new Error('신청 내역을 찾을 수 없습니다.');
      error.status = 404;
      throw error;
    }
    return toPlainObject(deleted);
  }

  const index = memoryStore.findIndex((item) => item.id === id);
  if (index === -1) {
    const error = new Error('신청 내역을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  const [removed] = memoryStore.splice(index, 1);
  return removed;
}
