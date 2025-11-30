import { Router } from 'express';
import {
  create,
  list,
  exportCsv,
  byStudent,
  updateStatus,
  remove,
} from '../controllers/maintenanceController.js';

const router = Router();

router.get('/export', exportCsv);
router.route('/').get(list).post(create);

router.get('/:studentId', byStudent);
router.patch('/:id/status', updateStatus);
router.delete('/:id', remove);

export default router;
