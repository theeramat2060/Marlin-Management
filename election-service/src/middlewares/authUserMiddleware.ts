import { Request, Response, NextFunction } from 'express';
import { verifyToken, UserPayload } from '../utils/jwt';
import { AppError } from '../utils/appError';

export function authUserMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Access denied. No token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken<UserPayload>(token);

    req.user = decoded;
    next();
  } catch (error) {
    next(new AppError('Invalid token.', 401));
  }
}
