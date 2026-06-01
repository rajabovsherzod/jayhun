# BACKEND_TASKS.md — AgroMarket Backend (To'liq Implementatsiya Rejasi)

> **Maqsad:** loyihani oxirigacha yopish uchun backend vazifalari, ketma-ketlikda.
> **Stack:** Node + Express + TypeScript, Prisma + PostgreSQL, Redis + BullMQ, Cloudinary, Click/Payme.
> **Modul shabloni:** har modul `*.routes.ts` + `*.controller.ts` + `*.service.ts` + `*.schema.ts` (zod).
> **Konvensiyalar:** `asyncHandler`, `ApiResponse(data, msg, meta)`, `ApiError(status, msg)`, `authenticate`, `authorize(...roles)`, `validate(schema, 'body'|'query')`, `getPagination`/`buildMeta`. `req.user = { id, role, ... }`.
> **Tasdiqlangan qarorlar:** Chat = *pre-purchase* (shop+buyer), transport = *polling*. Pre-order = *30% deposit*.
>
> **Belgilar:** ✅ bajarilgan · �doing · ⬜ qilinmagan · 🔒 P0 · 🔸 P1 · ▫️ P2

---

## 0. ALLAQACHON BAJARILGAN (takrorlama!)

- ✅ **Pre-order checkout** — `order.service.checkout`: `type: 'pre_order'` da stock kamaytirilmaydi, `max_preorder_days` validatsiya, `status: pre_order`, `pre_order_harvest_date` saqlanadi.
- ✅ **Pre-order transition** — `pre_order → confirmed`da stock endi kamayadi (hosil tayyor).
- ✅ **order.schema** — checkout DTO'ga `type`, `pre_order_harvest_date` + refine qo'shildi.
- ✅ **getList** — `type` (standard|pre_order) filtri.
- ✅ **B-FIX-1 xavfsizlik** — `order.service.getOne`: seller faqat o'z do'koni order'ini ko'radi (`shop.owner_id === userId`).
- ✅ **Chat schema** — `Conversation` + `Message` modellari + migration `add_chat` + relations (User/Shop/Product). Prisma client generatsiya qilingan.

> ⚠️ Chat **moduli (kod)** hali yo'q — quyidagi B-CHAT vazifalari qilinishi kerak.

---

## 1. Tahlil — kritik kamchiliklar

| # | Kamchilik | Risk |
|---|-----------|------|
| 1 | Chat moduli kodi yo'q (schema bor) | Buyer↔seller muzokara yo'q |
| 2 | Refund REAL ijro etilmaydi (`complaint.resolve` faqat status yozadi) | Spoilage nizosida pul qaytmaydi |
| 3 | Pre-order deposit (30%) backendda yo'q | Mavsumiy savdo himoyasiz |
| 4 | Delivery fee doimo `0` (hardcoded) | Yetkazish puli yo'qoladi |
| 5 | Perishable enforcement yo'q (cold-chain, expiry checkout'da tekshirilmaydi) | Aynigan/yaroqsiz mahsulot sotiladi |
| 6 | Review verified-purchase emas | Soxta sharhlar |
| 7 | preOrderReminder job bo'sh ishlaydi | Eslatma yo'q |

---

## 2. VAZIFALAR (ketma-ket)

### 🔒 B-CHAT — Chat moduli (pre-purchase, polling)
Yangi modul: `src/modules/chat/` (routes, controller, service, schema).

- ✅ **B-CHAT-1** `chat.schema.ts` (zod):
  - `startConversationSchema`: `{ shop_id: uuid, product_id?: uuid }`
  - `sendMessageSchema`: `{ body: string(min1,max2000), attachments?: string[].url }`
  - `messagesQuerySchema`: `{ after?: string (cursor/message id), limit: coerce.number().default(30) }`
- ✅ **B-CHAT-2** `chat.service.ts`:
  - `startOrGet(buyerId, {shop_id, product_id})` → `conversation.upsert` `@@unique([shop_id, buyer_id])`. Shop `active` ekanini tekshir.
  - `listConversations(userId, role)` → buyer: `buyer_id=userId`; seller: `shop.owner_id=userId`. `orderBy last_message_at desc`. Har birida `unread` (rolga qarab `buyer_unread`/`seller_unread`), oxirgi xabar, shop/buyer nomi, product preview.
  - `getMessages(convId, userId, role, {after, limit})` → a'zolikni tekshir (buyer yoki shop egasi). `after` bo'lsa `created_at > shu xabar` (cursor). `orderBy created_at asc`.
  - `sendMessage(convId, userId, role, dto)` → a'zolik tekshir; `message.create` (`sender_role`); transaction'da `conversation.update`: `last_message`, `last_message_at=now`, qarama-qarshi tomon `*_unread += 1`. Qabul qiluvchiga `notificationService.send(...,'chat', ...)`.
  - `markRead(convId, userId, role)` → o'z `*_unread = 0`, tegishli xabarlarni `is_read=true`.
  - `unreadTotal(userId, role)` → barcha suhbatlardagi unread yig'indisi (nav badge uchun).
- ✅ **B-CHAT-3** `chat.controller.ts` + `chat.routes.ts`:
  - `router.use(authenticate)`
  - `GET /conversations` → listConversations
  - `GET /conversations/unread-count` → unreadTotal
  - `POST /conversations` (validate startConversationSchema) → startOrGet (buyer)
  - `GET /conversations/:id/messages` (validate messagesQuerySchema, 'query') → getMessages
  - `POST /conversations/:id/messages` (validate sendMessageSchema) → sendMessage
  - `PATCH /conversations/:id/read` → markRead
  - `app.ts`: `app.use('/api/chat', chatRoutes)`.
  - *Acceptance:* buyer `POST /conversations` → `POST messages` → seller `GET /conversations`da unread=1 ko'radi, `GET messages` o'qiydi, `PATCH read` unread=0 qiladi.

### 🔒 B-PRE-DEP — Pre-order 30% deposit
- ✅ **B-PRE-DEP-1** `schema.prisma` `Order`ga: `deposit_amount`, `deposit_paid`, `remaining_amount`. Migration `add_preorder_deposit`.
- ✅ **B-PRE-DEP-2** `order.service.checkout`: deposit 30% hisoblash va saqlash.
- ✅ **B-PRE-DEP-3** `payment.service.initiate`: pre_order uchun deposit summasi to'lanadi; `_completePayment` `deposit_paid=true` qo'yadi + buyer notification.
- ✅ **B-PRE-DEP-4** `changeStatus`: `deposit_paid=false` bo'lsa confirmed ga o'tib bo'lmaydi.
  - *Acceptance:* pre_order checkout 30% deposit hisoblaydi; deposit to'lanmasa confirmed bo'lmaydi.

### 🔒 B-REF — Real Refund ijrosi
- ✅ **B-REF-1** `complaint.service.resolve`: `refund_type !== 'none'` bo'lsa **transaction**:
  - Seller walletdan `refund_debit`: `balance` (yoki yetmasa `pending_balance`) `refund_amount`ga kamayadi; `walletTransaction.create({type:'refund_debit', amount, order_id, description})`.
  - `order.update`: `payment_status = full ? 'refunded' : 'partial_refunded'`.
  - Buyer + seller'ga notification.
  - `cash` to'lov bo'lsa: pul provider orqali qaytmaydi → faqat seller debit + `admin_note`da "naqd qaytarilsin" flag.
  - *Acceptance:* refund_approved → seller wallet balansi kamayadi, `refund_debit` tranzaksiya yoziladi, order `payment_status` yangilanadi, buyer notification oladi.
- ▫️ **B-REF-2** Online (click/payme) provider refund chaqiruvi — stub + `// TODO`.

### 🔸 B-FIX — Tuzatishlar
- ✅ **B-FIX-2** Delivery fee: zona `base_fee` hisoblash + `min_order_free_delivery` chegarasi.
- ✅ **B-FIX-3** Perishable guard: (a) cold-chain zona tekshiruvi; (b) `expiry_date < today` bloklash.
- ✅ **B-FIX-4** `preOrderReminder.job`: harvest_date-1 kun buyer+seller notification; statusHistory dedup.
- ✅ **B-FIX-5** Review verified-purchase: `orderItem` orqali tekshiriladi.

### 🔸 B-ADMIN — Admin/Moderator endpoint to'ldirish (frontend S-ADMIN uchun)
- ✅ **B-FIX-6** `GET /api/admin/withdrawals`, `PATCH /api/admin/withdrawals/:id` — approve/reject (balans qaytarish + notification).
- ✅ **B-FIX-7** `GET /api/admin/products/pending`, approve + reject — seller'ga notification (rejection_reason bilan).
- ✅ **B-FIX-8** `complaint.service.getList`: admin/moderator barcha nizolarni `status` filtri bilan ko'radi.

### ▫️ B-P2 — Keyin
- ▫️ **B-P2-1** Wishlist modeli (`Favorite`: user_id+product_id @@unique) + `/api/favorites` CRUD.
- ▫️ **B-P2-2** Product search: `/products?q=` (name_uz ilike).
- ▫️ **B-P2-3** Chat real-time (Socket.io) — polling o'rniga.
- ▫️ **B-P2-4** Stock reservation (`reserved_qty`) pre-order uchun.

---

## 3. Ketma-ketlik (execution order)
1. **B-CHAT-1..3** (chat to'liq) →
2. **B-PRE-DEP-1..4** (deposit) →
3. **B-REF-1** (refund) →
4. **B-ADMIN: B-FIX-6,7,8** →
5. **B-FIX-2..5** →
6. **B-P2**.

## 4. Endpoint inventarizatsiyasi (frontend bog'lanishi)
| Frontend vazifa | Backend endpoint(lar) | Holat |
|---|---|---|
| F-CHAT / S-CHAT | `/api/chat/*` (6 endpoint) | ✅ |
| F-PRE / S-PRE | `/orders/checkout` (type+deposit), `/orders/:id/confirm` | ✅ |
| S-ADMIN complaints (refund) | `/complaints`, `/complaints/:id/resolve` | ✅ real refund |
| S-ADMIN products | `/api/admin/products/pending`, `approve`, `reject` | ✅ + notification |
| S-ADMIN withdrawals | `/api/admin/withdrawals` (list+process) | ✅ |
| F-BUY tracking | `/delivery/:orderId/tracking` | ✅ |
| F-BUY/S notifications | `/notifications` | ✅ |

## 5. Qamrovdan tashqari (ataylab — alohida ish)
- **delivery_man (haydovchi) UI** — backend `/delivery/*` to'liq bor, lekin haydovchi mobil interfeysi ushbu 3 MD doirasida emas (alohida ilova). Buyer faqat tracking ko'radi.
- AdminJS (`/admin`) — User/Shop/Order/Product/Complaint/Withdrawal raw CRUD beradi; biznes-logika (refund, approve+notif) custom API/sahifa orqali.

## 6. Test/Verify (har vazifadan keyin)
- `npx tsc --noEmit` toza · `npx prisma migrate dev` muvaffaqiyatli · endpoint acceptance `curl`/Postman.

## 7. ✅ Definition of Done (backend) — BAJARILDI (100%)
- TypeScript: 0 xato (`npx tsc --noEmit`)
- Migrations: `add_chat`, `add_preorder_deposit` — ikkala migratsiya muvaffaqiyatli
- Barcha 🔒 P0 va 🔸 P1 tasklar bajarilgan
- 3 ta bug to'g'irlandi: complaint notification (wrong user_id), analytics low_stock (prisma.fields), sellerPayments job (NOT filter)
- 16 modul, 85 endpoint — ishlab chiqarishga tayyor
