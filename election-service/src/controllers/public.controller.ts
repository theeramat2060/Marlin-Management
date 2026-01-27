import { Request } from 'express';
import { PublicService } from '../services/public.service';
import { createActionController } from '../utils/controllerFactory';
import { AppError } from '../utils/appError';

const publicService = new PublicService();

/**
 * Unified Public Endpoint
 * 
 * GET /public with actions:
 * - ?action=constituencies - List all constituencies
 * - ?action=candidates&constituencyId=1 - Get candidates for constituency
 * - ?action=results - Get election results
 */
export const handlePublic = createActionController({
  constituencies: async (data) => {
    return publicService.getConstituencies();
  },

  candidates: async (data) => {
    const { constituencyId } = data;

    if (!constituencyId) {
      throw new AppError('Constituency ID is required', 400);
    }

    return publicService.getCandidates(Number(constituencyId));
  },

  results: async (data) => {
    return publicService.getResults();
  },
});
