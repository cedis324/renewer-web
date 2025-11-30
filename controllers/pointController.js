import {
  createPointRecord,
  listPointRecords,
  getStudentPointRecords,
  removePointRecord,
  getAllowedPointTypes,
} from '../services/pointService.js';

export async function list(req, res, next) {
  try {
    const records = await listPointRecords();
    res.json({ ok: true, data: records, meta: { types: getAllowedPointTypes() } });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const record = await createPointRecord(req.body);
    res.status(201).json({ ok: true, data: record });
  } catch (error) {
    next(error);
  }
}

export async function byStudent(req, res, next) {
  try {
    const result = await getStudentPointRecords(req.params.studentId);
    res.json({ ok: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const removed = await removePointRecord(req.params.id);
    res.json({ ok: true, data: removed });
  } catch (error) {
    next(error);
  }
}
