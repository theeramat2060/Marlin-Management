import { Router } from 'express';
import { handleVote } from '../controllers/vote.controller';
import { authUserMiddleware } from '../middlewares/authUserMiddleware';

const router = Router();

/**
 * Unified voting endpoint - handles all voting operations via POST/GET
 * 
 * POST /election/vote
 * - {action: "cast", candidateId}
 * - {action: "remove"}
 * 
 * GET /election/vote
 * - ?action=list - Get candidates in user's constituency
 * - ?action=get - Get user's current vote
 */

router.use(authUserMiddleware);
router.post('/', handleVote);
router.get('/', handleVote);

export default router;
