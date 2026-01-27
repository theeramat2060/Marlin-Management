import { Router } from 'express';
import { handlePublic } from '../controllers/public.controller';

const router = Router();

/**
 * Unified public endpoint - handles all public operations via GET
 * 
 * GET /public
 * - ?action=constituencies
 * - ?action=candidates&constituencyId=1
 * - ?action=results
 */

router.get('/', handlePublic);

export default router;
