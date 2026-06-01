import { Prisma, OrderStatus, OrderType } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/ApiError';
import { getPagination, buildMeta } from '../../utils/paginate';
import { CheckoutDto } from './order.schema';

const generateOrderNumber = () =>
  `ORD-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

const ORDER_SELECT = {
  id: true, order_number: true, status: true, type: true,
  subtotal: true, delivery_fee: true, total_amount: true,
  payment_method: true, payment_status: true, delivery_type: true,
  delivery_address: true, expected_delivery_date: true, notes: true,
  pre_order_harvest_date: true, deposit_amount: true, deposit_paid: true,
  remaining_amount: true, created_at: true, delivered_at: true,
  buyer: { select: { id: true, phone: true, full_name: true } },
  shop: { select: { id: true, name: true, slug: true } },
  items: {
    select: {
      id: true, product_name_snapshot: true, quantity: true, unit_price: true, total_price: true,
      product: { select: { id: true, slug: true, images: { where: { is_main: true }, take: 1 } } },
    },
  },
} satisfies Prisma.OrderSelect;

export const orderService = {
  async checkout(buyerId: string, dto: CheckoutDto) {
    // Har bir mahsulot uchun stock va narx tekshirish
    const productIds = dto.items.map((i) => i.product_id);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, shop_id: dto.shop_id, status: 'active', is_deleted: false },
    });

    if (products.length !== dto.items.length) throw new ApiError(400, "Ba'zi mahsulotlar topilmadi yoki faol emas");

    // B-FIX-3: muddati o'tgan mahsulotlarni bloklash
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (const product of products) {
      if (product.expiry_date && product.expiry_date < today) {
        throw new ApiError(400, `"${product.name_uz}" mahsulotining muddati o'tgan`);
      }
    }

    const itemsData: Prisma.OrderItemCreateManyOrderInput[] = [];
    let subtotal = 0;

    for (const item of dto.items) {
      const product = products.find((p) => p.id === item.product_id)!;
      if (Number(product.stock_qty) < item.quantity && dto.type !== 'pre_order') {
        throw new ApiError(400, `"${product.name_uz}" mahsulotida yetarli stock yo'q`);
      }
      if (item.quantity < Number(product.min_order_qty)) {
        throw new ApiError(400, `"${product.name_uz}" uchun minimal buyurtma: ${product.min_order_qty}`);
      }

      const unitPrice = Number(product.discount_price || product.price);
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      itemsData.push({
        product_id: product.id,
        product_name_snapshot: product.name_uz,
        quantity: item.quantity,
        unit_price: unitPrice,
        total_price: totalPrice,
      });
    }

    const shop = await prisma.shop.findUnique({ where: { id: dto.shop_id } });
    if (!shop || shop.status !== 'active') throw new ApiError(400, "Do'kon faol emas");

    const isPreOrder = dto.type === 'pre_order';

    // Pre-order uchun max_preorder_days validatsiya
    if (isPreOrder) {
      const harvest = new Date(dto.pre_order_harvest_date!);
      const maxDays = Math.max(...dto.items.map((i) => products.find((p) => p.id === i.product_id)!.max_preorder_days));
      const daysAhead = Math.ceil((harvest.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
      if (daysAhead < 1) throw new ApiError(400, "Hosil sanasi kelajakda bo'lishi kerak");
      if (maxDays > 0 && daysAhead > maxDays) {
        throw new ApiError(400, `Oldindan buyurtma eng ko'pi ${maxDays} kun oldin qilinadi`);
      }
    }

    // B-FIX-3: cold-chain guard — delivery zona tekshirish
    const hasColdChain = products.some((p) => p.requires_cold_chain);
    if (hasColdChain && dto.delivery_zone_id) {
      const zone = await prisma.deliveryZone.findUnique({ where: { id: dto.delivery_zone_id } });
      if (zone && !zone.is_cold_chain_available) {
        throw new ApiError(400, "Tanlangan yetkazish zonasi sovuq-zanjir mahsulotlarini qo'llab-quvvatlamaydi");
      }
    }

    const commissionRate = Number(shop.commission_rate) / 100;
    const platformCommission = subtotal * commissionRate;
    const sellerAmount = subtotal - platformCommission;

    // B-FIX-2: delivery fee zonadan hisoblash
    let deliveryFee = 0;
    if (dto.delivery_zone_id && dto.delivery_type !== 'pickup') {
      const zone = await prisma.deliveryZone.findUnique({ where: { id: dto.delivery_zone_id } });
      if (zone?.is_active) {
        const freeThreshold = zone.min_order_free_delivery ? Number(zone.min_order_free_delivery) : null;
        deliveryFee = freeThreshold && subtotal >= freeThreshold ? 0 : Number(zone.base_fee);
      }
    }

    const totalAmount = subtotal + deliveryFee;

    // Pre-order: 30% hozir, 70% hosil tasdiqlanganda
    const depositAmount = isPreOrder ? Math.round(totalAmount * 0.3) : undefined;
    const remainingAmount = isPreOrder ? totalAmount - depositAmount! : undefined;

    // Tranzaksiyada order yaratish + (standart uchun) stock kamaytirish
    const order = await prisma.$transaction(async (tx) => {
      // Atomic stock decrement — faqat standart buyurtmada (pre-order hosil hali yo'q)
      if (!isPreOrder) {
        for (const item of dto.items) {
          const updated = await tx.product.updateMany({
            where: { id: item.product_id, stock_qty: { gte: item.quantity } },
            data: { stock_qty: { decrement: item.quantity } },
          });
          if (updated.count === 0) throw new ApiError(409, 'Mahsulot stock tugadi');
        }
      }

      const initialStatus: OrderStatus = isPreOrder ? 'pre_order' : 'new';

      const newOrder = await tx.order.create({
        data: {
          order_number: generateOrderNumber(),
          buyer_id: buyerId,
          shop_id: dto.shop_id,
          status: initialStatus,
          type: isPreOrder ? 'pre_order' : 'standard',
          payment_method: dto.payment_method,
          delivery_type: dto.delivery_type,
          delivery_address: dto.delivery_address as Prisma.InputJsonValue,
          delivery_zone_id: dto.delivery_zone_id,
          notes: dto.notes,
          subtotal,
          delivery_fee: deliveryFee,
          total_amount: totalAmount,
          platform_commission: platformCommission,
          seller_amount: sellerAmount,
          expected_delivery_date: dto.expected_delivery_date ? new Date(dto.expected_delivery_date) : undefined,
          pre_order_harvest_date: isPreOrder ? new Date(dto.pre_order_harvest_date!) : undefined,
          deposit_amount: depositAmount,
          remaining_amount: remainingAmount,
          // Standart buyurtma 48h escrow; pre-order hosildan keyin boshlanadi
          auto_complete_at: isPreOrder ? undefined : new Date(Date.now() + 48 * 60 * 60 * 1000),
          items: { createMany: { data: itemsData } },
        },
        select: ORDER_SELECT,
      });

      await tx.orderStatusHistory.create({
        data: { order_id: newOrder.id, to_status: initialStatus, changed_by: buyerId },
      });

      return newOrder;
    });

    return order;
  },

  async getList(userId: string, role: string, query: { status?: string; type?: string; page: number; limit: number }) {
    const { page, limit, skip } = getPagination(query);

    const where: Prisma.OrderWhereInput = {
      ...(role === 'buyer' ? { buyer_id: userId } : {}),
      ...(role === 'seller' ? { shop: { owner_id: userId } } : {}),
      ...(query.status ? { status: query.status as OrderStatus } : {}),
      ...(query.type ? { type: query.type as OrderType } : {}),
    };

    const [data, total] = await prisma.$transaction([
      prisma.order.findMany({ where, skip, take: limit, orderBy: { created_at: 'desc' }, select: ORDER_SELECT }),
      prisma.order.count({ where }),
    ]);

    return { data, meta: buildMeta(total, page, limit) };
  },

  async getOne(id: string, userId: string, role: string) {
    const order = await prisma.order.findUnique({
      where: { id },
      select: { ...ORDER_SELECT, shop: { select: { id: true, name: true, slug: true, owner_id: true } } },
    });
    if (!order) throw new ApiError(404, 'Buyurtma topilmadi');

    const isBuyer = role === 'buyer' && order.buyer.id === userId;
    const isAdmin = ['super_admin', 'moderator'].includes(role);
    const isSeller = role === 'seller' && order.shop.owner_id === userId;

    if (!isBuyer && !isAdmin && !isSeller) throw new ApiError(403, "Ruxsat yo'q");

    return order;
  },

  async changeStatus(orderId: string, userId: string, role: string, toStatus: OrderStatus, reason?: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new ApiError(404, 'Buyurtma topilmadi');

    const ALLOWED_TRANSITIONS: Record<string, OrderStatus[]> = {
      new: ['confirmed', 'cancelled'],
      pre_order: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['shipped'],
      shipped: ['delivered'],
      delivered: ['completed'],
    };

    const allowed = ALLOWED_TRANSITIONS[order.status] || [];
    if (!allowed.includes(toStatus)) {
      throw new ApiError(400, `"${order.status}" holatidan "${toStatus}"ga o'tib bo'lmaydi`);
    }

    // Pre-order deposit to'lanmasa tasdiqlab bo'lmaydi
    if (order.status === 'pre_order' && toStatus === 'confirmed' && !order.deposit_paid) {
      throw new ApiError(400, "Oldindan buyurtma uchun avval deposit to'lanishi kerak");
    }

    // Pre-order tasdiqlanganda hosil tayyor — endi stock kamaytiriladi
    if (order.status === 'pre_order' && toStatus === 'confirmed') {
      const items = await prisma.orderItem.findMany({ where: { order_id: orderId } });
      await prisma.$transaction(async (tx) => {
        for (const item of items) {
          const updated = await tx.product.updateMany({
            where: { id: item.product_id, stock_qty: { gte: Number(item.quantity) } },
            data: { stock_qty: { decrement: Number(item.quantity) } },
          });
          if (updated.count === 0) {
            throw new ApiError(409, `"${item.product_name_snapshot}" uchun yetarli hosil yo'q`);
          }
        }
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: toStatus,
          ...(toStatus === 'delivered' && { delivered_at: new Date(), auto_complete_at: new Date(Date.now() + 48 * 60 * 60 * 1000) }),
          ...(toStatus === 'cancelled' && { cancel_reason: reason, cancelled_by_id: userId }),
        },
        select: ORDER_SELECT,
      });

      await tx.orderStatusHistory.create({
        data: { order_id: orderId, from_status: order.status, to_status: toStatus, changed_by: userId, reason },
      });

      // Bekor qilinganda stock qaytarish
      if (toStatus === 'cancelled') {
        const items = await tx.orderItem.findMany({ where: { order_id: orderId } });
        for (const item of items) {
          await tx.product.update({
            where: { id: item.product_id },
            data: { stock_qty: { increment: Number(item.quantity) } },
          });
        }
      }

      return updatedOrder;
    });

    return updated;
  },

  async getHistory(orderId: string) {
    return prisma.orderStatusHistory.findMany({
      where: { order_id: orderId },
      orderBy: { created_at: 'asc' },
    });
  },
};
