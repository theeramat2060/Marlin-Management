import { Request, Response } from 'express';
import { asyncHandler } from './asyncHandler';
import { sendSuccess } from './responseHandler';
import { AppError } from './appError';

/**
 * Create a unified action-based controller handler
 * Supports GET and POST with action parameter
 */
export const createActionController = (actionHandlers: Record<string, (data: any, req: Request) => Promise<any>>) => {
  return asyncHandler(async (req: Request, res: Response) => {
    // Determine action and data
    let action: string;
    let data: any;

    if (req.method === 'POST') {
      const { action: postAction, ...postData } = req.body;
      if (!postAction) {
        throw new AppError('Action is required in POST body', 400);
      }
      action = postAction;
      data = postData;
    } else if (req.method === 'GET') {
      const { action: queryAction, ...queryParams } = req.query;
      action = (queryAction as string) || 'list';
      data = queryParams;
    } else {
      throw new AppError('Only GET and POST methods are allowed', 405);
    }

    // Find handler for action
    const handler = actionHandlers[action.toLowerCase()];
    if (!handler) {
      throw new AppError(`Unknown action: ${action}. Available actions: ${Object.keys(actionHandlers).join(', ')}`, 400);
    }

    // Execute handler
    const result = await handler(data, req);

    // Send response
    const message = `${action} completed successfully`;
    const statusCode = action.toLowerCase() === 'create' ? 201 : 200;
    sendSuccess(res, result, message, statusCode);
  });
};
