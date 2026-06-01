# SELLER_TASKS.md — Sotuvchi + Admin/Moderator Frontend (To'liq, Yopiladigan Reja)

> **Belgilar:** ✅ bajarilgan · ⬜ qilinmagan · 🔒P0 · 🔸P1 · ▫️P2

---

## 1. SAHIFALAR INVENTARIZATSIYASI

### Seller
| Route | Holat | Prioritet |
|-------|-------|-----------|
| `/seller/onboarding`, `/pending` | ✅ bor | — |
| `/seller` dashboard | ✅ low-stock + expiry kartalar bor | — |
| `/seller/products` (+`/new`, `/[id]`) | ✅ perishable maydonlar to'liq | — |
| `/seller/orders` | ✅ pre-order tab + OrderTypeTabs | — |
| `/seller/orders/[id]` | ✅ YANGI — detal, deposit, confirm | — |
| `/seller/shop` | ✅ bor | — |
| `/seller/wallet` | ✅ refund_debit ajratilgan | — |
| `/seller/reviews` | ✅ bor | — |
| `/seller/complaints` | ✅ dalil ko'rish + kontr-dalil yuklash + TextArea/Checkbox | — |
| `/seller/notifications` | ✅ bor | — |
| `/seller/chat` | ✅ YANGI — suhbatlar ro'yxati | — |
| `/seller/chat/[id]` | ✅ YANGI — xabarlar + composer | — |

### Admin / Moderator (custom — logikali)
| Route | Holat | Prioritet |
|-------|-------|-----------|
| `/seller/admin/shops` | ✅ bor | — |
| `/seller/admin/products` | ✅ YANGI — tasdiqlash/rad + RejectReasonModal | — |
| `/seller/admin/complaints` | ✅ YANGI — nizo + RefundDecisionForm (real refund) | — |
| `/seller/admin/withdrawals` | ✅ YANGI — approve/reject | — |

---

## 2. BAJARILGAN VAZIFALAR

### ✅ S-CHAT
- `chat-api.ts` (umumiy, buyer ham ishlatadi): `listConversations`, `getMessages`, `sendMessage`, `startConversation`, `markRead`, `unreadCount`
- `/seller/chat` — suhbatlar ro'yxati, `refetchInterval:5000`, `ConversationItem`
- `/seller/chat/[id]` — xabarlar `refetchInterval:3000`, `MessageBubble`, `ChatComposer` (TextArea + Button)
- Sidebar: "Xabarlar" link + `UnreadBadge` (polling)

### ✅ S-PRE
- `seller-api.ts getOrders`: `type?` parametri qo'shildi
- `/seller/orders`: `OrderTypeTabs` — "Barcha" / "🌱 Oldindan buyurtmalar"
- `/seller/orders/[id]`: pre_order alert, harvest sanasi, deposit holati (✅/⏳), "Hosil tayyor — tasdiqlash" tugma, deposit to'lanmasa disabled
- `OrderStatusBadge`: `pre_order` uchun alohida rang

### ✅ S-ADMIN
- `admin-api.ts`: barcha admin endpointlar
- `/seller/admin/products`: pending ro'yxat, Tasdiqlash/Rad, `RejectReasonModal` (TextArea + Button)
- `/seller/admin/complaints`: nizolar, dalillar, `RefundDecisionForm` (InputNumber + TextArea + Button)
- `/seller/admin/withdrawals`: approve/reject, `Input` izoh, status filter
- Sidebar admin bo'limiga 3 yangi link

### ✅ S-SEL
- **S-SEL-1** Product forma: `is_perishable` yoqilganda `expiry_date`, `shelf_life_days`, `max_preorder_days`, `storage_temp_min/max` — `InputNumber` + `Input(type=date)`. `NumberField`/`DateField` raw input'lar o'chirildi.
- **S-SEL-2** Dashboard: `LowStockAlert` (mavjud) + `expiringProducts` karti (mavjud)
- **S-SEL-3** Wallet: `refund_debit` → "Qaytarish" qizil-to'q rangi `text-orange-600`
- **S-SEL-4** Complaints: dalillar gallery + `Upload01` kontr-dalil yuklash + `TextArea` + `Checkbox` (raw HTML elementlar olib tashlandi)

### ✅ Untitled UI compliance
- Barcha yangi komponentlarda raw `<input>`, `<textarea>`, `<button>`, `<select>` yo'q
- `TextArea`, `InputNumber`, `Input`, `Button`, `Checkbox`, `NativeSelect` — base komponentlar

---

## 3. ▫️ P2 (keyin)
- S-P2-1: Chegirma/aksiya bulk boshqaruvi
- S-P2-2: Sotuv hisoboti CSV eksport
- S-P2-3: Do'kon xodimlari/rollar

---

## ✅ Definition of Done — BAJARILDI (100%)
- TypeScript: 0 xato (`npx tsc --noEmit`)
- Raw HTML (`<input>`, `<textarea>`, `<button>`, `<select>`): 0 ta yangi kodda
- `FileTrigger` (base component) — `<input type="file">` o'rniga
- Barcha 🔒 va 🔸 tasklar tugadi:
- Seller: chat, pre-order boshqaruvi, order detal, perishable forma to'liq, low-stock/expiry ogohlantirishlar
- Admin/Moderator: mahsulot tasdiqlash, **nizo + real refund**, withdrawal approve/reject
- TypeScript: `npx tsc --noEmit` — 0 xato
