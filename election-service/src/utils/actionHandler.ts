import { Request, Response, NextFunction } from 'express';
import { AppError } from './appError';

export interface ActionRequest extends Request {
  action?: string;
  actionData?: any;
}

/**
 * Parse action from request
 * For POST: reads action from body
 * For GET: reads action from query params
 */
export const parseAction = (req: ActionRequest, res: Response, next: NextFunction) => {
  if (req.method === 'POST') {
    const { action, ...data } = req.body;
    if (!action) {
      throw new AppError('Action is required in POST body', 400);
    }
    req.action = action;
    req.actionData = data;
  } else if (req.method === 'GET') {
    const { action, ...params } = req.query;
    if (!action) {
      // Default GET action is 'list'
      req.action = 'list';
      req.actionData = params;
    } else {
      req.action = action as string;
      req.actionData = params;
    }
  }
  next();
};
