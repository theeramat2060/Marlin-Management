import { Router } from 'express';
import multer from 'multer';
import { handleEC } from '../controllers/ec.controller';
import { authECMiddleware } from '../middlewares/authECMiddleware';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

/**
 * Unified EC endpoint - handles all EC operations via POST/GET
 * 
 * POST /ec
 * - {action: "create-party", name, policy}
 * - {action: "create-candidate", number, title, firstName, lastName, partyId, constituencyId}
 * - {action: "close-constituency", constituencyId}
 * - {action: "open-constituency", constituencyId}
 * 
 * GET /ec
 * - ?action=parties
 * - ?action=candidates&constituencyId=1
 * - ?action=results
 */

router.use(authECMiddleware);
router.post('/', upload.any(), handleEC);
router.get('/', handleEC);

export default router;
