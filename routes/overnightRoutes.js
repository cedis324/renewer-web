import { Router } from 'express';
import { submit } from '../controllers/overnightController.js';

const router = Router();

router.post('/', submit);

export default router;
