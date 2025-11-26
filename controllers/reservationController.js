import {
  listSpaces,
  getAvailability,
  createReservation,
  findMyReservations,
  cancelReservation,
  listAllReservations,
} from '../services/reservationService.js';

export async function spaces(req, res, next) {
  try {
    res.json({ ok: true, data: listSpaces() });
  } catch (error) {
    next(error);
  }
}

export async function availability(req, res, next) {
  try {
    const { spaceId, date } = req.query;
    const result = await getAvailability(spaceId, date);
    res.json({ ok: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const reservation = await createReservation(req.body);
    res.status(201).json({ ok: true, data: reservation });
  } catch (error) {
    next(error);
  }
}

export async function mine(req, res, next) {
  try {
    const { studentId } = req.query;
    const reservations = await findMyReservations(studentId);
    res.json({ ok: true, data: reservations });
  } catch (error) {
    next(error);
  }
}

export async function cancel(req, res, next) {
  try {
    const result = await cancelReservation(req.params.id);
    res.json({ ok: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function list(req, res, next) {
  try {
    const data = await listAllReservations(req.query);
    res.json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}
