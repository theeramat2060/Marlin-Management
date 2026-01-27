import { Request, Response, NextFunction } from 'express';

export function voterOnlyMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  if (req.user.role !== 'VOTER') {
    return res.status(403).json({ error: 'Only voters can perform this action. EC members cannot vote.' });
  }

  next();
}
