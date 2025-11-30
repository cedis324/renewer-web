import { Router } from 'express';
import { list, create, byStudent, remove } from '../controllers/pointController.js';

const router = Router();

router.route('/').get(list).post(create);

router.get('/:studentId', byStudent);
router.delete('/:id', remove);

export default router;
