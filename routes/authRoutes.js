import { Router } from 'express';
import { register, signIn, signOut, status } from '../controllers/authController.js';

const router = Router();

router.post('/register', register);
router.post('/login', signIn);
router.post('/logout', signOut);
router.get('/status', status);

export default router;
