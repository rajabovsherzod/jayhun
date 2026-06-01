import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { notificationService } from '../notifications/notification.service';

export const adminService = {
  // ─── Withdrawal boshqaruvi ─────────────────────────────────────────────────

  async listWithdrawals(query: { status?: string; page?: number; limit?: number }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where = query.status ? { status: query.status as any } : {};

    const [data, total] = await prisma.$transaction([
      prisma.withdrawalRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          shop: { select: { id: true, name: true, owner_id: true, owner: { select: { phone: true } } } },
          wallet: { select: { balance: true } },
        },
      }),
      prisma.withdrawalRequest.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  },

  async processWithdrawal(
    withdrawalId: string,
    adminId: string,
    dto: { action: 'approve' | 'reject'; note?: string },
  ) {
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
      include: { wallet: true, shop: { select: { owner_id: true, name: true } } },
    });
    if (!withdrawal) throw new ApiError(404, "So'rov topilmadi");
    if (withdrawal.status !== 'pending' && withdrawal.status !== 'processing') {
      throw new ApiError(400, "Bu so'rov allaqachon yakunlangan");
    }

    if (dto.action === 'approve') {
      await prisma.$transaction([
        prisma.withdrawalRequest.update({
          where: { id: withdrawalId },
          data: { status: 'completed', admin_note: dto.note, processed_by_id: adminId, processed_at: new Date() },
        }),
        // pending_balance → total_withdrawn (balance avval withdraw qilinganda kamaygan)
        prisma.sellerWallet.update({
          where: { id: withdrawal.wallet_id },
          data: {
            pending_balance: { decrement: Number(withdrawal.amount) },
            total_withdrawn: { increment: Number(withdrawal.amount) },
          },
        }),
      ]);

      await notificationService.send(
        withdrawal.shop.owner_id,
        'withdrawal_completed',
        "Pul muvaffaqiyatli o'tkazildi",
        `${Number(withdrawal.amount).toLocaleString()} so'm hisobingizga o'tkazildi`,
        { withdrawal_id: withdrawalId },
      );
    } else {
      // Reject — balansni qaytarish
      await prisma.$transaction([
        prisma.withdrawalRequest.update({
          where: { id: withdrawalId },
          data: { status: 'rejected', admin_note: dto.note, processed_by_id: adminId, processed_at: new Date() },
        }),
        prisma.sellerWallet.update({
          where: { id: withdrawal.wallet_id },
          data: {
            balance: { increment: Number(withdrawal.amount) },
            pending_balance: { decrement: Number(withdrawal.amount) },
          },
        }),
        prisma.walletTransaction.create({
          data: {
            wallet_id: withdrawal.wallet_id,
            type: 'credit',
            amount: withdrawal.amount,
            description: `Rad etilgan chiqarish qaytarildi: ${dto.note ?? ''}`,
            created_by: adminId,
          },
        }),
      ]);

      await notificationService.send(
        withdrawal.shop.owner_id,
        'withdrawal_rejected',
        "Chiqarish rad etildi",
        `${Number(withdrawal.amount).toLocaleString()} so'm chiqarish rad etildi. Sabab: ${dto.note ?? 'Ko\'rsatilmagan'}`,
        { withdrawal_id: withdrawalId },
      );
    }

    return { success: true, action: dto.action };
  },

  // ─── Mahsulot tasdiqlash ───────────────────────────────────────────────────

  async listPendingProducts(query: { page?: number; limit?: number }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const [data, total] = await prisma.$transaction([
      prisma.product.findMany({
        where: { status: 'pending', is_deleted: false },
        skip,
        take: limit,
        orderBy: { created_at: 'asc' },
        include: {
          shop: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name_uz: true } },
          images: { where: { is_main: true }, take: 1 },
        },
      }),
      prisma.product.count({ where: { status: 'pending', is_deleted: false } }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  },

  async approveProduct(productId: string, adminId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { shop: { select: { owner_id: true, name: true } } },
    });
    if (!product) throw new ApiError(404, 'Mahsulot topilmadi');
    if (product.status !== 'pending') throw new ApiError(400, 'Mahsulot pending holatida emas');

    await prisma.product.update({
      where: { id: productId },
      data: { status: 'active', rejection_reason: null },
    });

    await notificationService.send(
      product.shop.owner_id,
      'product_approved',
      'Mahsulot tasdiqlandi',
      `"${product.name_uz}" mahsuloti tasdiqlandi va do'konda ko'rsatilmoqda`,
      { product_id: productId },
    );

    return { success: true };
  },

  async rejectProduct(productId: string, adminId: string, dto: { reason: string }) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { shop: { select: { owner_id: true } } },
    });
    if (!product) throw new ApiError(404, 'Mahsulot topilmadi');

    await prisma.product.update({
      where: { id: productId },
      data: { status: 'rejected', rejection_reason: dto.reason },
    });

    await notificationService.send(
      product.shop.owner_id,
      'product_rejected',
      'Mahsulot rad etildi',
      `"${product.name_uz}" mahsuloti rad etildi. Sabab: ${dto.reason}`,
      { product_id: productId },
    );

    return { success: true };
  },
};
