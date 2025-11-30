import { Router } from 'express';
import { create, list, remove } from '../controllers/applicationController.js';

const router = Router();

router.route('/').get(list).post(create);

router.delete('/:id', remove);

export default router;
