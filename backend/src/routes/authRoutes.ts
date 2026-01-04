import { Router } from 'express';
import {
  register,
  login,
  getCurrentUser,
  logout
} from '../controllers/authController';
import { verifyAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /auth/register
router.post('/register', register);

// POST /auth/login
router.post('/login', login);

// GET /auth/me
router.get('/me', (req, res, next) => {
  const authReq = req as AuthRequest;
  if (!authReq.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  getCurrentUser(authReq, res);
});

// POST /auth/logout
router.post('/logout', (req, res) => {
  const authReq = req as AuthRequest;
  logout(authReq, res);
});

export default router;
