import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { notificationService } from '../notifications/notification.service';

export const complaintService = {
  async create(buyerId: string, dto: { order_id: string; type: any; description: string }) {
    const order = await prisma.order.findFirst({
      where: { id: dto.order_id, buyer_id: buyerId },
      include: {
        items: { include: { product: { select: { is_perishable: true } } } },
        shop: { select: { owner_id: true } },
      },
    });
    if (!order) throw new ApiError(404, 'Buyurtma topilmadi');
    if (!['delivered', 'completed'].includes(order.status)) {
      throw new ApiError(400, 'Faqat yetkazilgan buyurtmaga shikoyat beriladi');
    }

    // Perishable mahsulot bo'lsa 24 soat, aks holda 48 soat
    const hasPerishable = order.items.some((i) => i.product.is_perishable);
    const hoursLimit = hasPerishable ? 24 : 48;
    const deliveredAt = order.delivered_at;
    if (deliveredAt && Date.now() - deliveredAt.getTime() > hoursLimit * 60 * 60 * 1000) {
      throw new ApiError(400, `Shikoyat muddati ${hoursLimit} soat o'tgan`);
    }

    const existing = await prisma.complaint.findFirst({ where: { order_id: dto.order_id, buyer_id: buyerId } });
    if (existing) throw new ApiError(409, 'Bu buyurtmaga allaqachon shikoyat berilgan');

    const complaint = await prisma.complaint.create({ data: { ...dto, buyer_id: buyerId } });

    // Seller'ga yangi shikoyat notification (shop owner user_id kerak)
    await notificationService.send(
      order.shop.owner_id,
      'new_complaint',
      'Yangi shikoyat',
      'Buyurtmangizga yangi shikoyat berildi',
      { complaint_id: complaint.id, order_id: order.id },
    );

    return complaint;
  },

  async respond(complaintId: string, shopOwnerId: string, dto: { response: string; agree_refund: boolean }) {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: { order: { include: { shop: true } } },
    });
    if (!complaint) throw new ApiError(404, 'Shikoyat topilmadi');
    if (complaint.order.shop.owner_id !== shopOwnerId) throw new ApiError(403, "Ruxsat yo'q");
    if (complaint.status !== 'open') throw new ApiError(400, 'Shikoyat allaqachon javob berilgan');

    const updated = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        seller_response: dto.response,
        status: dto.agree_refund ? 'refund_agreed' : 'disputed',
      },
    });

    await notificationService.send(
      complaint.buyer_id,
      'complaint_response',
      'Shikoyatingizga javob',
      dto.agree_refund ? 'Sotuvchi qaytarishga rozi' : 'Sotuvchi shikoyatga javob berdi',
      { complaint_id: complaintId },
    );

    return updated;
  },

  async resolve(complaintId: string, moderatorId: string, dto: { decision: string; refund_type: any; refund_amount?: number }) {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        order: { include: { shop: { include: { wallet: true } } } },
      },
    });
    if (!complaint) throw new ApiError(404, 'Shikoyat topilmadi');
    if (['closed', 'closed_no_refund', 'refund_approved'].includes(complaint.status)) {
      throw new ApiError(400, 'Shikoyat allaqachon yopilgan');
    }

    const hasRefund = dto.refund_type !== 'none';
    const refundAmount = dto.refund_amount ?? 0;

    const resolved = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id: complaintId },
        data: {
          moderator_id: moderatorId,
          moderator_decision: dto.decision,
          refund_type: dto.refund_type,
          refund_amount: hasRefund ? refundAmount : undefined,
          status: hasRefund ? 'refund_approved' : 'closed_no_refund',
          resolved_at: new Date(),
        },
      });

      if (hasRefund && refundAmount > 0) {
        const wallet = complaint.order.shop.wallet;
        if (!wallet) throw new ApiError(500, "Seller hamyoni topilmadi");

        // Seller walletdan refund_debit yechib olish
        const debitFrom = Number(wallet.balance) >= refundAmount ? 'balance' : 'pending_balance';
        await tx.sellerWallet.update({
          where: { id: wallet.id },
          data: debitFrom === 'balance'
            ? { balance: { decrement: refundAmount } }
            : { pending_balance: { decrement: refundAmount } },
        });

        await tx.walletTransaction.create({
          data: {
            wallet_id: wallet.id,
            type: 'refund_debit',
            amount: refundAmount,
            order_id: complaint.order_id,
            description: `Shikoyat #${complaintId.slice(0, 8)} bo'yicha qaytarilgan summa`,
            created_by: moderatorId,
          },
        });

        // Order payment status yangilash
        const isFullRefund = dto.refund_type === 'full';
        await tx.order.update({
          where: { id: complaint.order_id },
          data: { payment_status: isFullRefund ? 'refunded' : 'partial_refunded' },
        });

        // Buyer'ga qaytim notification
        await notificationService.send(
          complaint.buyer_id,
          'refund_approved',
          'Qaytim tasdiqlandi',
          `${refundAmount.toLocaleString()} so'm qaytarildi. ${complaint.order.payment_method === 'cash' ? 'Naqd pul sotuvchi orqali qaytariladi.' : 'Hisobingizga o\'tkaziladi.'}`,
          { complaint_id: complaintId, order_id: complaint.order_id },
        );

        // Seller'ga ham xabar
        await notificationService.send(
          complaint.order.shop.owner_id,
          'refund_deducted',
          'Hamyondan yechildi',
          `Shikoyat bo'yicha ${refundAmount.toLocaleString()} so'm hamyoningizdan yechildi`,
          { complaint_id: complaintId },
        );
      } else {
        await notificationService.send(
          complaint.buyer_id,
          'complaint_closed',
          'Shikoyat yopildi',
          'Shikoyatingiz ko\'rib chiqildi. Qaytim berilmadi.',
          { complaint_id: complaintId },
        );
      }

      return updated;
    });

    return resolved;
  },

  async getList(userId: string, role: string, query?: { status?: string }) {
    const where: any =
      role === 'buyer' ? { buyer_id: userId }
      : role === 'seller' ? { order: { shop: { owner_id: userId } } }
      : {}; // admin/moderator — hammasini ko'radi

    if (query?.status) where.status = query.status;

    return prisma.complaint.findMany({
      where,
      orderBy: { created_at: 'desc' },
      include: {
        evidences: true,
        order: { select: { id: true, order_number: true, shop: { select: { name: true } } } },
        buyer: { select: { id: true, full_name: true, phone: true } },
      },
    });
  },

  async getOne(complaintId: string, userId: string, role: string) {
    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        evidences: true,
        order: { include: { shop: { select: { owner_id: true, name: true } }, items: true } },
        buyer: { select: { id: true, full_name: true, phone: true } },
      },
    });
    if (!complaint) throw new ApiError(404, 'Shikoyat topilmadi');
    if (role === 'buyer' && complaint.buyer_id !== userId) throw new ApiError(403, "Ruxsat yo'q");
    if (role === 'seller' && complaint.order.shop.owner_id !== userId) throw new ApiError(403, "Ruxsat yo'q");
    return complaint;
  },

  async addEvidence(complaintId: string, uploadedBy: string, files: Array<{ file_url: string; file_type: string }>) {
    const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });
    if (!complaint) throw new ApiError(404, 'Shikoyat topilmadi');
    if (!['open', 'seller_responded', 'disputed'].includes(complaint.status)) {
      throw new ApiError(400, "Bu holat uchun dalil qo'shib bo'lmaydi");
    }

    return prisma.$transaction(
      files.map((f) =>
        prisma.complaintEvidence.create({
          data: { complaint_id: complaintId, uploaded_by: uploadedBy, file_url: f.file_url, file_type: f.file_type },
        }),
      ),
    );
  },
};
