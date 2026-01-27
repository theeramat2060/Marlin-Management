import { Request } from 'express';
import { AuthService } from '../services/auth.service';
import { createActionController } from '../utils/controllerFactory';
import { AppError } from '../utils/appError';
import '../types/express';

const authService = new AuthService();

/**
 * Unified Auth Endpoint
 * 
 * POST /auth with actions:
 * - {action: "register", nationalId, password, title, firstName, lastName, address, constituencyId}
 * - {action: "login", nationalId, password}
 * - {action: "admin-login", username, password}
 * 
 * GET /auth with actions:
 * - ?action=get - Get current user info (requires auth)
 */
export const handleAuth = createActionController({
  register: async (data) => {
    const { nationalId, password, title, firstName, lastName, address, constituencyId } = data;

    if (!nationalId || !password || !title || !firstName || !lastName || !address || !constituencyId) {
      throw new AppError('All fields are required (nationalId, password, title, firstName, lastName, address, constituencyId)', 400);
    }

    return authService.registerUser({
      nationalId,
      password,
      title,
      firstName,
      lastName,
      address,
      constituencyId: Number(constituencyId),
    });
  },

  login: async (data) => {
    const { nationalId, password } = data;

    if (!nationalId || !password) {
      throw new AppError('National ID and password are required', 400);
    }

    return authService.loginUser(nationalId, password);
  },

  'admin-login': async (data) => {
    const { username, password } = data;

    if (!username || !password) {
      throw new AppError('Username and password are required', 400);
    }

    return authService.loginAdmin(username, password);
  },

  'admin_login': async (data) => {
    const { username, password } = data;

    if (!username || !password) {
      throw new AppError('Username and password are required', 400);
    }

    return authService.loginAdmin(username, password);
  },

  get: async (data, req) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }
    return req.user;
  },
});
