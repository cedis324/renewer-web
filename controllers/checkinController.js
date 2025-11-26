import { createCheckin } from '../services/checkinService.js';

export async function submit(req, res, next) {
  try {
    const data = await createCheckin(req.body);
    res.status(201).json({ ok: true, data });
  } catch (error) {
    next(error);
  }
}
