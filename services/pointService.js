import PointRecord from '../models/PointRecord.js';
import { getConnectionStatus } from '../config/database.js';

const ALLOWED_TYPES = ['reward', 'penalty'];
const memoryStore = [];

function normalizeString(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFC').trim();
}

function normalizeType(value) {
  const normalized = normalizeString(value).toLowerCase();
  if (normalized === 'reward' || normalized === '상점') return 'reward';
  if (normalized === 'penalty' || normalized === '벌점') return 'penalty';
  return null;
}

function toPositiveInteger(value) {
  const num = Number(value);
  if (Number.isNaN(num) || num <= 0) return null;
  return Math.round(num);
}

function ensureDateString(value) {
  const str = normalizeString(value);
  if (!str) {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  }
  return str;
}

function toPlainObject(doc) {
  if (!doc) return null;
  if (typeof doc.toObject === 'function') return doc.toObject();
  return { ...doc };
}

function sortByCreatedAtDesc(list) {
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createPointRecord(payload = {}) {
  const studentId = normalizeString(payload.studentId);
  const studentName = normalizeString(payload.studentName || payload.name);
  const type = normalizeType(payload.type);
  const points = toPositiveInteger(payload.points);
  const reason = normalizeString(payload.reason);
  const date = ensureDateString(payload.date);

  const missing = [];
  if (!studentId) missing.push('studentId');
  if (!studentName) missing.push('studentName');
  if (!type) missing.push('type');
  if (!points) missing.push('points');
  if (!reason) missing.push('reason');
  if (!date) missing.push('date');

  if (missing.length) {
    const error = new Error(`필수 항목 누락: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }

  const recordPayload = {
    studentId,
    studentName,
    type,
    points,
    reason,
    date,
  };

  if (getConnectionStatus()) {
    const doc = await PointRecord.create(recordPayload);
    return toPlainObject(doc);
  }

  const record = {
    ...recordPayload,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date(),
  };
  memoryStore.unshift(record);
  return record;
}

export async function listPointRecords() {
  if (getConnectionStatus()) {
    const rows = await PointRecord.find().sort({ createdAt: -1 }).lean();
    return rows.map(toPlainObject);
  }

  return sortByCreatedAtDesc(memoryStore);
}

export async function getStudentPointRecords(studentIdRaw) {
  const studentId = normalizeString(studentIdRaw);
  if (!studentId) {
    const error = new Error('studentId가 필요합니다.');
    error.status = 400;
    throw error;
  }

  let records;
  if (getConnectionStatus()) {
    records = await PointRecord.find({ studentId }).sort({ createdAt: -1 }).lean();
  } else {
    records = memoryStore.filter((item) => item.studentId === studentId);
    records = sortByCreatedAtDesc(records);
  }

  const rewardTotal = records
    .filter((item) => item.type === 'reward')
    .reduce((sum, item) => sum + item.points, 0);
  const penaltyTotal = records
    .filter((item) => item.type === 'penalty')
    .reduce((sum, item) => sum + item.points, 0);

  return {
    records: records.map(toPlainObject),
    summary: {
      rewardTotal,
      penaltyTotal,
      totalScore: rewardTotal - penaltyTotal,
    },
  };
}

export async function removePointRecord(id) {
  const identifier = normalizeString(id);
  if (!identifier) {
    const error = new Error('id가 필요합니다.');
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const deleted = await PointRecord.findByIdAndDelete(identifier);
    if (!deleted) {
      const error = new Error('상벌점 내역을 찾을 수 없습니다.');
      error.status = 404;
      throw error;
    }
    return toPlainObject(deleted);
  }

  const index = memoryStore.findIndex((item) => item.id === identifier);
  if (index === -1) {
    const error = new Error('상벌점 내역을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }

  const [removed] = memoryStore.splice(index, 1);
  return removed;
}

export function getAllowedPointTypes() {
  return [...ALLOWED_TYPES];
}
