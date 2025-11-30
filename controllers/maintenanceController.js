import {
  createMaintenanceRequest,
  listMaintenanceRequests,
  exportMaintenanceRequests,
  getMaintenanceRequestsByStudent,
  updateMaintenanceStatus,
  removeMaintenanceRequest,
  getAllowedMaintenanceFilters,
} from '../services/maintenanceService.js';

export async function create(req, res, next) {
  try {
    const record = await createMaintenanceRequest(req.body);
    res.status(201).json({ ok: true, data: record });
  } catch (error) {
    next(error);
  }
}

export async function list(req, res, next) {
  try {
    const { category, urgency, status } = req.query;
    const data = await listMaintenanceRequests({ category, urgency, status });
    res.json({ ok: true, data, meta: getAllowedMaintenanceFilters() });
  } catch (error) {
    next(error);
  }
}

export async function exportCsv(req, res, next) {
  try {
    const { category, urgency, status } = req.query;
    const { filename, csv } = await exportMaintenanceRequests({ category, urgency, status });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
}

export async function byStudent(req, res, next) {
  try {
    const records = await getMaintenanceRequestsByStudent(req.params.studentId);
    res.json({ ok: true, data: records });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const updated = await updateMaintenanceStatus(req.params.id, req.body.status);
    res.json({ ok: true, data: updated });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const removed = await removeMaintenanceRequest(req.params.id);
    res.json({ ok: true, data: removed });
  } catch (error) {
    next(error);
  }
}
