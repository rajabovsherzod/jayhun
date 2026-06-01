import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { notificationService } from '../notifications/notification.service';
import type { StartConversationDto, SendMessageDto } from './chat.schema';

const CONV_SELECT = {
  id: true,
  shop_id: true,
  buyer_id: true,
  product_id: true,
  last_message: true,
  last_message_at: true,
  buyer_unread: true,
  seller_unread: true,
  shop: { select: { id: true, name: true, slug: true, logo_url: true } },
  buyer: { select: { id: true, full_name: true, phone: true, avatar_url: true } },
  product: { select: { id: true, name_uz: true, slug: true, images: { where: { is_main: true }, take: 1 } } },
} as const;

export const chatService = {
  async startOrGet(buyerId: string, dto: StartConversationDto) {
    const shop = await prisma.shop.findUnique({ where: { id: dto.shop_id } });
    if (!shop || shop.status !== 'active') throw new ApiError(400, "Do'kon faol emas");
    if (shop.owner_id === buyerId) throw new ApiError(400, "O'z do'koningiz bilan suhbat ochib bo'lmaydi");

    if (dto.product_id) {
      const product = await prisma.product.findFirst({
        where: { id: dto.product_id, shop_id: dto.shop_id, is_deleted: false },
      });
      if (!product) throw new ApiError(404, 'Mahsulot topilmadi');
    }

    const conversation = await prisma.conversation.upsert({
      where: { shop_id_buyer_id: { shop_id: dto.shop_id, buyer_id: buyerId } },
      create: {
        shop_id: dto.shop_id,
        buyer_id: buyerId,
        product_id: dto.product_id,
      },
      update: {
        // Yangi mahsulot konteksti bo'lsa yangilash
        ...(dto.product_id ? { product_id: dto.product_id } : {}),
      },
      select: CONV_SELECT,
    });

    return conversation;
  },

  async listConversations(userId: string, role: string) {
    const where =
      role === 'buyer'
        ? { buyer_id: userId }
        : { shop: { owner_id: userId } };

    const conversations = await prisma.conversation.findMany({
      where,
      orderBy: { last_message_at: 'desc' },
      select: {
        ...CONV_SELECT,
        _count: { select: { messages: { where: { is_read: false, sender_id: { not: userId } } } } },
      },
    });

    return conversations.map((c) => ({
      ...c,
      unread_count: role === 'buyer' ? c.buyer_unread : c.seller_unread,
    }));
  },

  async getMessages(convId: string, userId: string, role: string, opts: { after?: string; limit: number }) {
    await chatService._assertMember(convId, userId, role);

    const afterMsg = opts.after
      ? await prisma.message.findUnique({ where: { id: opts.after }, select: { created_at: true } })
      : null;

    const messages = await prisma.message.findMany({
      where: {
        conversation_id: convId,
        ...(afterMsg ? { created_at: { gt: afterMsg.created_at } } : {}),
      },
      orderBy: { created_at: 'asc' },
      take: opts.limit,
      select: {
        id: true,
        conversation_id: true,
        sender_id: true,
        sender_role: true,
        body: true,
        attachments: true,
        is_read: true,
        created_at: true,
        sender: { select: { id: true, full_name: true, avatar_url: true } },
      },
    });

    return messages;
  },

  async sendMessage(convId: string, userId: string, role: string, dto: SendMessageDto) {
    const conv = await chatService._assertMember(convId, userId, role);

    const message = await prisma.$transaction(async (tx) => {
      const msg = await tx.message.create({
        data: {
          conversation_id: convId,
          sender_id: userId,
          sender_role: role as any,
          body: dto.body,
          attachments: dto.attachments,
        },
        select: {
          id: true, conversation_id: true, sender_id: true, sender_role: true,
          body: true, attachments: true, is_read: true, created_at: true,
          sender: { select: { id: true, full_name: true, avatar_url: true } },
        },
      });

      const isBuyer = role === 'buyer';
      await tx.conversation.update({
        where: { id: convId },
        data: {
          last_message: dto.body.slice(0, 120),
          last_message_at: new Date(),
          buyer_unread: isBuyer ? 0 : { increment: 1 },
          seller_unread: isBuyer ? { increment: 1 } : 0,
        },
      });

      return msg;
    });

    // Qabul qiluvchiga notification
    const recipientId = role === 'buyer' ? conv.shop.owner_id : conv.buyer_id;
    const senderName = role === 'buyer' ? (conv.buyer.full_name ?? conv.buyer.phone) : conv.shop.name;

    await notificationService.send(
      recipientId,
      'new_message',
      'Yangi xabar',
      `${senderName}: ${dto.body.slice(0, 80)}`,
      { conversation_id: convId },
    );

    return message;
  },

  async markRead(convId: string, userId: string, role: string) {
    await chatService._assertMember(convId, userId, role);

    await prisma.$transaction([
      prisma.message.updateMany({
        where: { conversation_id: convId, sender_id: { not: userId }, is_read: false },
        data: { is_read: true },
      }),
      prisma.conversation.update({
        where: { id: convId },
        data: role === 'buyer' ? { buyer_unread: 0 } : { seller_unread: 0 },
      }),
    ]);
  },

  async unreadTotal(userId: string, role: string) {
    const where = role === 'buyer' ? { buyer_id: userId } : { shop: { owner_id: userId } };
    const field = role === 'buyer' ? 'buyer_unread' : 'seller_unread';

    const result = await prisma.conversation.aggregate({
      where,
      _sum: { [field]: true } as any,
    });

    return { unread_count: (result._sum as any)[field] ?? 0 };
  },

  // Suhbat a'zoligini tekshiruvchi ichki helper
  async _assertMember(convId: string, userId: string, role: string) {
    const conv = await prisma.conversation.findUnique({
      where: { id: convId },
      select: {
        id: true,
        buyer_id: true,
        shop: { select: { owner_id: true, name: true, logo_url: true } },
        buyer: { select: { id: true, full_name: true, phone: true, avatar_url: true } },
      },
    });
    if (!conv) throw new ApiError(404, 'Suhbat topilmadi');

    const isMember =
      (role === 'buyer' && conv.buyer_id === userId) ||
      (role === 'seller' && conv.shop.owner_id === userId) ||
      ['super_admin', 'moderator'].includes(role);

    if (!isMember) throw new ApiError(403, "Ruxsat yo'q");
    return conv;
  },
};
