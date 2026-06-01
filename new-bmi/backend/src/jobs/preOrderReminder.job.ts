import { prisma } from '../lib/prisma';
import { notificationService } from '../modules/notifications/notification.service';

export const schedulePreOrderReminder = () => {
  const run = async () => {
    try {
      const tomorrowStart = new Date();
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);
      tomorrowStart.setHours(0, 0, 0, 0);

      const tomorrowEnd = new Date(tomorrowStart);
      tomorrowEnd.setHours(23, 59, 59, 999);

      // harvest_date ertaga bo'lgan pre_order'lar
      const preOrders = await prisma.order.findMany({
        where: {
          type: 'pre_order',
          status: 'pre_order',
          pre_order_harvest_date: { gte: tomorrowStart, lte: tomorrowEnd },
        },
        include: {
          shop: { select: { id: true, name: true, owner_id: true } },
          buyer: { select: { id: true, phone: true, full_name: true } },
        },
      });

      for (const order of preOrders) {
        // Bir marta yuborilganini tekshirish — statusHistory orqali
        const alreadyNotified = await prisma.orderStatusHistory.findFirst({
          where: { order_id: order.id, to_status: 'pre_order', reason: 'harvest_reminder_sent' },
        });
        if (alreadyNotified) continue;

        // Buyer'ga: hosil sanaligi eslatmasi
        await notificationService.send(
          order.buyer_id,
          'pre_order_harvest_reminder',
          'Hosil sanasi yaqinlashdi',
          `#${order.order_number} oldindan buyurtmangiz uchun hosil sanasi ertaga. Sotuvchi tasdiqlashini kuting.`,
          { order_id: order.id },
        );

        // Seller'ga: hosil tayyorlash eslatmasi
        await notificationService.send(
          order.shop.owner_id,
          'pre_order_harvest_reminder',
          'Oldindan buyurtma: hosil sanasi',
          `#${order.order_number} buyurtma uchun hosil sanasi ertaga. Hosil tayyor bo'lgach tasdiqlang.`,
          { order_id: order.id },
        );

        // Dedup flag: orderStatusHistory'ga belgi
        await prisma.orderStatusHistory.create({
          data: {
            order_id: order.id,
            from_status: 'pre_order',
            to_status: 'pre_order',
            changed_by: 'system',
            reason: 'harvest_reminder_sent',
          },
        });
      }

      if (preOrders.length > 0) {
        console.log(`📅 Pre-order harvest reminders sent: ${preOrders.length}`);
      }
    } catch (e) {
      console.error('Pre-order reminder error:', e);
    }
  };

  // Har kuni soat 9:00 da
  const scheduleDaily = () => {
    const now = new Date();
    const next9am = new Date();
    next9am.setHours(9, 0, 0, 0);
    if (next9am <= now) next9am.setDate(next9am.getDate() + 1);
    const delay = next9am.getTime() - now.getTime();
    setTimeout(() => {
      run();
      setInterval(run, 24 * 60 * 60 * 1000);
    }, delay);
  };

  scheduleDaily();
};
