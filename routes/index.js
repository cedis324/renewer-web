import { Router } from 'express';
import authRoutes from './authRoutes.js';
import reservationRoutes from './reservationRoutes.js';
import checkinRoutes from './checkinRoutes.js';
import overnightRoutes from './overnightRoutes.js';
import applicationRoutes from './applicationRoutes.js';
import maintenanceRoutes from './maintenanceRoutes.js';
import pointRoutes from './pointRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/reservations', reservationRoutes);
router.use('/checkins', checkinRoutes);
router.use('/overnight', overnightRoutes);
router.use('/application', applicationRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/points', pointRoutes);

export default router;
