import { Request } from 'express';
import { VoteService } from '../services/vote.service';
import { CandidateRepository } from '../repositories/candidate.repository';
import { createActionController } from '../utils/controllerFactory';
import { AppError } from '../utils/appError';
import '../types/express';

const voteService = new VoteService();
const candidateRepo = new CandidateRepository();

/**
 * Unified Voting Endpoint
 * 
 * POST /election/vote with actions:
 * - {action: "cast", candidateId} - Cast or update vote
 * - {action: "remove"} - Remove vote
 * 
 * GET /election/vote with actions:
 * - ?action=list - Get all candidates
 * - ?action=get - Get user's current vote
 */
export const handleVote = createActionController({
  list: async (data, req) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    return candidateRepo.findByConstituencyId(req.user.constituencyId);
  },

  get: async (data, req) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    return voteService.getUserVote(req.user.userId);
  },

  cast: async (data, req) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { candidateId } = data;

    if (!candidateId) {
      throw new AppError('Candidate ID is required', 400);
    }

    return voteService.castVote(req.user.userId, Number(candidateId), req.user.constituencyId);
  },

  remove: async (data, req) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    return voteService.removeVote(req.user.userId, req.user.constituencyId);
  },
});
