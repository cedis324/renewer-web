import { Router } from 'express';
import {
  availability,
  create,
  mine,
  cancel,
  spaces,
  list,
} from '../controllers/reservationController.js';

const router = Router();

router.get('/spaces', spaces);
router.get('/availability', availability);
router.get('/my', mine);
router.get('/all', list);
router.post('/', create);
router.delete('/:id', cancel);

export default router;
