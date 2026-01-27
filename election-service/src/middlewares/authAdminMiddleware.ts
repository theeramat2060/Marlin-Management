import { Request, Response, NextFunction } from 'express';
import { verifyToken, AdminPayload } from '../utils/jwt';
import { AppError } from '../utils/appError';

export function authAdminMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken<AdminPayload>(token);

    if (decoded.role !== 'ADMIN') {
      throw new AppError('Access denied. Admin privileges required.', 403);
    }

    req.admin = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError('Invalid token.', 401));
    }
  }
}
