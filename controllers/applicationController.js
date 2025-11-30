import {
  submitApplication,
  listApplications,
  removeApplication,
} from '../services/applicationService.js';

export async function create(req, res, next) {
  try {
    const record = await submitApplication(req.body);
    res.status(201).json({ ok: true, data: record });
  } catch (error) {
    next(error);
  }
}

export async function list(req, res, next) {
  try {
    const { studentId } = req.query;
    const data = await listApplications({ studentId });
    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const removed = await removeApplication(req.params.id);
    res.json({ ok: true, data: removed });
  } catch (error) {
    next(error);
  }
}
