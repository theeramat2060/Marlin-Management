import { UserRole } from '../generated/prisma';

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: UserRole;
        constituencyId: number;
      };
      admin?: {
        adminId: number;
        role: 'ADMIN';
      };
    }
  }
}

// Export types for use in controllers
export interface AuthUser {
  userId: string;
  role: UserRole;
  constituencyId: number;
}

export interface AuthAdmin {
  adminId: number;
  role: 'ADMIN';
}
