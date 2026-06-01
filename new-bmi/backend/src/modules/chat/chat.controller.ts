import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import { chatService } from './chat.service';

export const chatController = {
  startOrGet: asyncHandler(async (req: Request, res: Response) => {
    const conv = await chatService.startOrGet(req.user.id, req.body);
    res.status(201).json(new ApiResponse(conv, 'Suhbat tayyor'));
  }),

  listConversations: asyncHandler(async (req: Request, res: Response) => {
    const data = await chatService.listConversations(req.user.id, req.user.role);
    res.json(new ApiResponse(data));
  }),

  getMessages: asyncHandler(async (req: Request, res: Response) => {
    const { after, limit } = req.query as { after?: string; limit?: string };
    const data = await chatService.getMessages(req.params.id, req.user.id, req.user.role, {
      after,
      limit: limit ? parseInt(limit, 10) : 30,
    });
    res.json(new ApiResponse(data));
  }),

  sendMessage: asyncHandler(async (req: Request, res: Response) => {
    const msg = await chatService.sendMessage(req.params.id, req.user.id, req.user.role, req.body);
    res.status(201).json(new ApiResponse(msg, 'Xabar yuborildi'));
  }),

  markRead: asyncHandler(async (req: Request, res: Response) => {
    await chatService.markRead(req.params.id, req.user.id, req.user.role);
    res.json(new ApiResponse(null, "O'qildi"));
  }),

  unreadTotal: asyncHandler(async (req: Request, res: Response) => {
    const data = await chatService.unreadTotal(req.user.id, req.user.role);
    res.json(new ApiResponse(data));
  }),
};
