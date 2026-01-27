import { Router } from 'express';
import { handleAuth } from '../controllers/auth.controller';
import { authUserMiddleware } from '../middlewares/authUserMiddleware';

const router = Router();

/**
 * Unified auth endpoint - handles all auth operations via POST/GET
 * 
 * POST /auth
 * - {action: "register", ...}
 * - {action: "login", ...}
 * - {action: "admin-login", ...}
 * 
 * GET /auth
 * - ?action=get (requires auth token)
 */

// POST and GET both handled by same controller
router.post('/', handleAuth);
router.get('/', authUserMiddleware, handleAuth);

export default router;

