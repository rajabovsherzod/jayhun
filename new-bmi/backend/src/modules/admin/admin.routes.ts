import { Router } from 'express';
import { adminController } from './admin.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, authorize('super_admin', 'moderator'));

// Withdrawal management
router.get('/withdrawals', adminController.listWithdrawals);
router.patch('/withdrawals/:id', adminController.processWithdrawal);

// Product approval
router.get('/products/pending', adminController.listPendingProducts);
router.patch('/products/:id/approve', adminController.approveProduct);
router.patch('/products/:id/reject', adminController.rejectProduct);

export default router;
