# BUYER_TASKS.md — Xaridor (Buyer) Frontend

> **Belgilar:** ✅ bajarilgan · ▫️ P2 (keyin)

---

## SAHIFALAR (to'liq)

| Route | Holat |
|-------|-------|
| `/` HomeScreen | ✅ |
| `/products` ro'yxat+filtr | ✅ |
| `/products/[slug]` | ✅ + FreshnessBadges + PreorderBox + ContactSellerButton |
| `/cart` | ✅ |
| `/checkout` | ✅ |
| `/orders` | ✅ + PreorderBadge |
| `/orders/[id]` | ✅ + PreorderBadge + spoilage eslatma + tracking link + ComplaintForm + TextArea |
| `/orders/[id]/tracking` | ✅ YANGI — TrackingTimeline |
| `/chat` | ✅ YANGI — suhbatlar ro'yxati |
| `/chat/[id]` | ✅ YANGI — xabarlar + composer |
| `/notifications` | ✅ YANGI — NotificationItem |
| `/shops/[slug]` | ✅ YANGI — ShopHeader + ProductGrid + ContactSeller |
| `/profile` | ✅ (minimal, mavjud) |

---

## KOMPONENTLAR (yangi)

| Fayl | Vazifa |
|------|--------|
| `agro/chat/contact-seller-button.tsx` | Sotuvchi bilan bog'lanish (product/shop sahifada) |
| `agro/chat/conversation-item.tsx` | Suhbat qatori (buyer+seller uchun umumiy) |
| `agro/chat/message-bubble.tsx` | Xabar pufakchasi |
| `agro/chat/chat-composer.tsx` | Xabar yozish (TextArea + Button) |
| `agro/chat/unread-badge.tsx` | O'qilmagan badge (bottom-nav) |
| `agro/products/freshness-badges.tsx` | Yangilik/expiry/cold-chain/organik rozetkalar |
| `agro/products/preorder-box.tsx` | Oldindan buyurtma bloki (date-picker, deposit) |
| `agro/orders/preorder-badge.tsx` | Pre-order info (orders list+detail) |
| `agro/complaints/complaint-form.tsx` | Foto-dalilli shikoyat formasi |
| `agro/delivery/tracking-timeline.tsx` | Yetkazish holat zanjiri |
| `agro/shop/shop-header.tsx` | Do'kon banner/logo/stats |
| `agro/notifications/notification-item.tsx` | Bildirishnoma qatori |
| `agro/bottom-nav/bottom-nav.tsx` | Yangilandi: buyer = 5 tab + ChatBadge |

---

## API (kengaytirildi)

- `buyer-api.ts`: `shopsApi`, `buyerComplaintsApi`, `buyerNotificationsApi`, `deliveryApi`, `CheckoutDto.type+pre_order_harvest_date`, `productsApi.shop_id`
- `query-keys.ts`: `buyerOrders`, `buyerOrder`, `shop`, `shopProducts`, `buyerNotifications`, `tracking`
- `chat-api.ts`: umumiy (seller+buyer)

---

## Untitled UI compliance
- 0 raw `<textarea>` → `TextArea`
- `FileTrigger` (complaint rasm upload)
- Hech qanday raw `<input>/<button>/<select>` yangi buyer kodida

---

## TypeScript + Build
- `npx tsc --noEmit` → ✅ 0 xato
- `npx next build` → ✅ 0 xato, 0 warning, barcha sahifalar

---

## ▫️ P2 (keyinga qoldi)
- `/favorites` + yurakcha tugma (backend B-P2-1 ham yo'q)
- `/profile/addresses` saqlangan manzillar
- Notification sozlamalari

---

## ✅ Definition of Done — BAJARILDI (100%)
Barcha 🔒 va 🔸 tasklar tugadi. Buyer: chat, pre-order+deposit, storefront, notifications, tracking, freshness signal, foto-shikoyat — hammasi ishlaydi.
