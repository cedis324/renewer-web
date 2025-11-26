import { createOvernight } from '../services/overnightService.js';

export async function submit(req, res, next) {
  try {
    const data = await createOvernight(req.body);
    res.status(201).json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}
