import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';

export const reviewService = {
  async create(userId: string, dto: { order_id: string; product_id: string; rating: number; comment?: string }) {
    // Verified purchase: buyurtma completed VA shu mahsulot order'da bo'lishi kerak
    const orderItem = await prisma.orderItem.findFirst({
      where: {
        product_id: dto.product_id,
        order: { id: dto.order_id, buyer_id: userId, status: { in: ['completed', 'delivered'] } },
      },
      include: { order: { select: { delivered_at: true } } },
    });
    if (!orderItem) throw new ApiError(400, "Faqat sotib olingan mahsulotga sharh yoziladi");

    const deadlineDays = 30;
    const daysAgo = orderItem.order.delivered_at
      ? (Date.now() - orderItem.order.delivered_at.getTime()) / (1000 * 60 * 60 * 24)
      : Infinity;
    if (daysAgo > deadlineDays) throw new ApiError(400, `Sharh yozish muddati ${deadlineDays} kun o'tgan`);

    if (dto.rating < 1 || dto.rating > 5) throw new ApiError(400, 'Reyting 1-5 orasida bo\'lishi kerak');

    return prisma.review.create({ data: { ...dto, user_id: userId } });
  },

  async getProductReviews(productId: string) {
    return prisma.review.findMany({
      where: { product_id: productId, is_hidden: false },
      orderBy: { created_at: 'desc' },
      select: {
        id: true, rating: true, comment: true, seller_reply: true, images: true, created_at: true,
        user: { select: { id: true, full_name: true, avatar_url: true } },
      },
    });
  },

  async reply(reviewId: string, shopOwnerId: string, reply: string) {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: { product: { include: { shop: true } } },
    });
    if (!review) throw new ApiError(404, 'Sharh topilmadi');
    if (review.product.shop.owner_id !== shopOwnerId) throw new ApiError(403, "Ruxsat yo'q");
    if (review.seller_reply) throw new ApiError(400, 'Allaqachon javob berilgan');

    return prisma.review.update({ where: { id: reviewId }, data: { seller_reply: reply } });
  },

  async hide(reviewId: string) {
    return prisma.review.update({ where: { id: reviewId }, data: { is_hidden: true } });
  },
};
