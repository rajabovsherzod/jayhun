import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiResponse } from '../../utils/ApiResponse';
import { adminService } from './admin.service';

export const adminController = {
  // Withdrawals
  listWithdrawals: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listWithdrawals(req.query as any);
    res.json(new ApiResponse(result.data, 'OK', result.meta as any));
  }),

  processWithdrawal: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.processWithdrawal(req.params.id, req.user.id, req.body);
    res.json(new ApiResponse(result, "So'rov bajarildi"));
  }),

  // Products
  listPendingProducts: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listPendingProducts(req.query as any);
    res.json(new ApiResponse(result.data, 'OK', result.meta as any));
  }),

  approveProduct: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.approveProduct(req.params.id, req.user.id);
    res.json(new ApiResponse(result, 'Tasdiqlandi'));
  }),

  rejectProduct: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.rejectProduct(req.params.id, req.user.id, req.body);
    res.json(new ApiResponse(result, 'Rad etildi'));
  }),
};
