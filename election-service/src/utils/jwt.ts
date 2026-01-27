import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { UserRole } from '../generated/prisma';


export interface UserPayload {
  userId: string;
  role: UserRole;
  constituencyId: number;
}

export interface AdminPayload {
  adminId: number;
  role: 'ADMIN';
}

export function generateToken(
  payload: UserPayload | AdminPayload
): string {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: '24h' });
}

export function verifyToken<T>(token: string): T {
  return jwt.verify(token, config.jwt.secret) as T;
}
