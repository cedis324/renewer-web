import { Router } from 'express';
import authRoutes from './authRoutes.js';
import reservationRoutes from './reservationRoutes.js';
import checkinRoutes from './checkinRoutes.js';
import overnightRoutes from './overnightRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/reservations', reservationRoutes);
router.use('/checkins', checkinRoutes);
router.use('/overnight', overnightRoutes);

export default router;
