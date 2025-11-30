import MaintenanceRequest from '../models/MaintenanceRequest.js';
import { getConnectionStatus } from '../config/database.js';

const ALLOWED_CATEGORIES = ['시설', '전기', '수도', '냉난방', '기타'];
const ALLOWED_URGENCY = ['긴급', '보통', '낮음'];
const ALLOWED_STATUS = ['접수', '처리중', '처리완료', '반려'];

const memoryStore = [];

function normalizeString(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFC').trim();
}

function ensureCategory(value) {
  const category = normalizeString(value);
  if (!category) return null;
  if (!ALLOWED_CATEGORIES.includes(category)) {
    const error = new Error(`잘못된 카테고리: ${category}`);
    error.status = 400;
    throw error;
  }
  return category;
}

function ensureUrgency(value) {
  const urgency = normalizeString(value);
  if (!urgency) return null;
  if (!ALLOWED_URGENCY.includes(urgency)) {
    const error = new Error(`잘못된 긴급도: ${urgency}`);
    error.status = 400;
    throw error;
  }
  return urgency;
}

function ensureStatus(value) {
  const status = normalizeString(value);
  if (!status) return null;
  if (!ALLOWED_STATUS.includes(status)) {
    const error = new Error(`잘못된 처리 상태: ${status}`);
    error.status = 400;
    throw error;
  }
  return status;
}

function toPlainObject(doc) {
  if (!doc) return null;
  if (typeof doc.toObject === 'function') return doc.toObject();
  return { ...doc };
}

function sortByCreatedAtDesc(list) {
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createMaintenanceRequest(payload = {}) {
  const studentId = normalizeString(payload.studentId);
  const studentName = normalizeString(payload.studentName || payload.name);
  const room = normalizeString(payload.room);
  const category = ensureCategory(payload.category);
  const urgency = ensureUrgency(payload.urgency);
  const title = normalizeString(payload.title);
  const description = normalizeString(payload.description);

  const missing = [];
  if (!studentId) missing.push('studentId');
  if (!studentName) missing.push('studentName');
  if (!room) missing.push('room');
  if (!category) missing.push('category');
  if (!urgency) missing.push('urgency');
  if (!title) missing.push('title');
  if (!description) missing.push('description');

  if (missing.length) {
    const error = new Error(`필수 항목 누락: ${missing.join(', ')}`);
    error.status = 400;
    throw error;
  }

  const recordPayload = {
    studentId,
    studentName,
    room,
    category,
    urgency,
    title,
    description,
    status: '접수',
  };

  if (getConnectionStatus()) {
    const doc = await MaintenanceRequest.create(recordPayload);
    return toPlainObject(doc);
  }

  const record = {
    ...recordPayload,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  memoryStore.unshift(record);
  return record;
}

export async function listMaintenanceRequests({ category, urgency, status } = {}) {
  const filter = {};
  if (category) filter.category = ensureCategory(category);
  if (urgency) filter.urgency = ensureUrgency(urgency);
  if (status) filter.status = ensureStatus(status);

  if (getConnectionStatus()) {
    const rows = await MaintenanceRequest.find(filter).sort({ createdAt: -1 }).lean();
    return rows.map(toPlainObject);
  }

  let rows = [...memoryStore];
  if (filter.category) rows = rows.filter((item) => item.category === filter.category);
  if (filter.urgency) rows = rows.filter((item) => item.urgency === filter.urgency);
  if (filter.status) rows = rows.filter((item) => item.status === filter.status);
  return sortByCreatedAtDesc(rows);
}

export async function getMaintenanceRequestsByStudent(studentIdRaw) {
  const studentId = normalizeString(studentIdRaw);
  if (!studentId) {
    const error = new Error('studentId가 필요합니다.');
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const rows = await MaintenanceRequest.find({ studentId }).sort({ createdAt: -1 }).lean();
    return rows.map(toPlainObject);
  }

  const rows = memoryStore.filter((item) => item.studentId === studentId);
  return sortByCreatedAtDesc(rows);
}

export async function updateMaintenanceStatus(idRaw, statusRaw) {
  const id = normalizeString(idRaw);
  const status = ensureStatus(statusRaw);
  if (!id) {
    const error = new Error('id가 필요합니다.');
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const updated = await MaintenanceRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      const error = new Error('민원 내역을 찾을 수 없습니다.');
      error.status = 404;
      throw error;
    }
    return toPlainObject(updated);
  }

  const target = memoryStore.find((item) => item.id === id);
  if (!target) {
    const error = new Error('민원 내역을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }
  target.status = status;
  target.updatedAt = new Date();
  return target;
}

export async function removeMaintenanceRequest(idRaw) {
  const id = normalizeString(idRaw);
  if (!id) {
    const error = new Error('id가 필요합니다.');
    error.status = 400;
    throw error;
  }

  if (getConnectionStatus()) {
    const deleted = await MaintenanceRequest.findByIdAndDelete(id).lean();
    if (!deleted) {
      const error = new Error('민원 내역을 찾을 수 없습니다.');
      error.status = 404;
      throw error;
    }
    return toPlainObject(deleted);
  }

  const index = memoryStore.findIndex((item) => item.id === id);
  if (index === -1) {
    const error = new Error('민원 내역을 찾을 수 없습니다.');
    error.status = 404;
    throw error;
  }
  const [removed] = memoryStore.splice(index, 1);
  return removed;
}

function escapeCsvCell(value) {
  if (value == null) return '';
  const stringValue = String(value).replace(/"/g, '""');
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue}"`;
  }
  return stringValue;
}

export async function exportMaintenanceRequests(filters = {}) {
  const rows = await listMaintenanceRequests(filters);
  const header = ['학번', '이름', '호실', '카테고리', '긴급도', '제목', '내용', '상태', '작성일'];
  const body = rows.map((row) => [
    row.studentId,
    row.studentName,
    row.room,
    row.category,
    row.urgency,
    row.title,
    row.description,
    row.status,
    row.createdAt ? new Date(row.createdAt).toLocaleString('ko-KR') : '',
  ]);

  const csv = [header, ...body].map((line) => line.map(escapeCsvCell).join(',')).join('\n');

  const withBom = `\uFEFF${csv}`;
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const filename = `maintenance_export_${dateStamp}_utf8.csv`;

  return { filename, csv: withBom };
}

export function getAllowedMaintenanceFilters() {
  return {
    categories: [...ALLOWED_CATEGORIES],
    urgencyLevels: [...ALLOWED_URGENCY],
    statuses: [...ALLOWED_STATUS],
  };
}
