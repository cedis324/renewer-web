import { Router } from 'express';
import { submit } from '../controllers/checkinController.js';

const router = Router();

router.post('/', submit);

export default router;
