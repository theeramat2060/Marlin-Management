import { Request } from 'express';
import { ECService } from '../services/ec.service';
import { createActionController } from '../utils/controllerFactory';
import { AppError } from '../utils/appError';

const ecService = new ECService();

/**
 * Unified Election Commission Endpoint
 * 
 * POST /ec with actions:
 * - {action: "create-party", name, policy, [logoUrl]}
 * - {action: "create-candidate", number, title, firstName, lastName, partyId, constituencyId, [imageUrl]}
 * - {action: "close-constituency", constituencyId}
 * - {action: "open-constituency", constituencyId}
 * 
 * GET /ec with actions:
 * - ?action=parties - List all parties
 * - ?action=candidates&constituencyId=1 - Get candidates for constituency
 * - ?action=results - Get election results
 */
export const handleEC = createActionController({
  'create-party': async (data) => {
    const { name, policy, logoUrl } = data;

    if (!name || !policy) {
      throw new AppError('Party name and policy are required', 400);
    }

    // TODO: Handle logo upload to Supabase
    return { name, policy, logoUrl: logoUrl || 'default-logo.png' };
  },

  'create-candidate': async (data) => {
    const { number, title, firstName, lastName, partyId, constituencyId, imageUrl } = data;

    if (!number || !title || !firstName || !lastName || !partyId || !constituencyId) {
      throw new AppError('All candidate fields are required', 400);
    }

    // TODO: Handle image upload to Supabase
    return { number, title, firstName, lastName, partyId, constituencyId, imageUrl: imageUrl || 'default-image.png' };
  },

  parties: async (data) => {
    return ecService.getParties();
  },

  candidates: async (data) => {
    const { constituencyId } = data;

    if (!constituencyId) {
      throw new AppError('Constituency ID is required', 400);
    }

    return ecService.manageCandidates(Number(constituencyId));
  },

  'close-constituency': async (data) => {
    const { constituencyId } = data;

    if (!constituencyId) {
      throw new AppError('Constituency ID is required', 400);
    }

    return ecService.closeConstituency(Number(constituencyId));
  },

  'open-constituency': async (data) => {
    const { constituencyId } = data;

    if (!constituencyId) {
      throw new AppError('Constituency ID is required', 400);
    }

    return ecService.openConstituency(Number(constituencyId));
  },

  results: async (data) => {
    return ecService.getResults();
  },
});
