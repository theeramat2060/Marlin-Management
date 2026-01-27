import { Router } from 'express';
import { handleAdmin } from '../controllers/admin.controller';
import { authAdminMiddleware } from '../middlewares/authAdminMiddleware';

const router = Router();

/**
 * Unified admin endpoint - handles all admin operations via POST/GET
 * 
 * POST /admin
 * - {action: "close-constituency", constituencyId}
 * - {action: "open-constituency", constituencyId}
 * 
 * GET /admin
 * - ?action=list-users&page=1&limit=10
 * - ?action=constituencies
 * - ?action=results&constituencyId=1
 */

router.use(authAdminMiddleware);
router.post('/', handleAdmin);
router.get('/', handleAdmin);

export default router;
