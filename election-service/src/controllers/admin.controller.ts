import { Request } from 'express';
import { AdminService } from '../services/admin.service';
import { createActionController } from '../utils/controllerFactory';
import { AppError } from '../utils/appError';
import '../types/express';

const adminService = new AdminService();

/**
 * Unified Admin Endpoint
 * 
 * POST /admin with actions:
 * - {action: "close-constituency", constituencyId}
 * - {action: "open-constituency", constituencyId}
 * 
 * GET /admin with actions:
 * - ?action=list-users&page=1&limit=10 - List users
 * - ?action=constituencies - List constituencies
 * - ?action=results&constituencyId=1 - Get results for constituency
 */
export const handleAdmin = createActionController({
  'list-users': async (data) => {
    const page = Number(data.page) || 1;
    const limit = Number(data.limit) || 10;
    const skip = (page - 1) * limit;

    return adminService.listUsers(skip, limit);
  },

  constituencies: async (data) => {
    return adminService.getConstituencies();
  },

  'close-constituency': async (data) => {
    const { constituencyId } = data;

    if (!constituencyId) {
      throw new AppError('Constituency ID is required', 400);
    }

    return adminService.closeConstituency(Number(constituencyId));
  },

  'open-constituency': async (data) => {
    const { constituencyId } = data;

    if (!constituencyId) {
      throw new AppError('Constituency ID is required', 400);
    }

    return adminService.openConstituency(Number(constituencyId));
  },

  results: async (data) => {
    const { constituencyId } = data;

    if (!constituencyId) {
      throw new AppError('Constituency ID is required', 400);
    }

    return adminService.getConstituencyResults(Number(constituencyId));
  },
});
