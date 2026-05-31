# AGRO MARKET — Frontend Page Plan
## TanStack Query + Untitled UI + SRP Components

---

## Stack
- **Routing**: Next.js App Router
- **Server state**: TanStack Query (`@tanstack/react-query`)
- **API base**: `http://localhost:5000/api`
- **Auth**: JWT (accessToken → localStorage, refreshToken → httpOnly cookie)
- **Components**: Untitled UI base components (HECH QACHON raw HTML input/select/button)
- **Icons**: `@untitledui/icons`
- **Style**: `agro-market.css` tokens (light-mode forced)

---

## Build Order

```
Phase 1 — Foundation
  1. API client + TanStack setup
  2. Auth store (Zustand)

Phase 2 — Auth
  3. /auth — OTP login

Phase 3 — Buyer (public)
  4. /products — ro'yxat
  5. /products/[slug] — detail
  6. /cart — savat
  7. /checkout — buyurtma + to'lov
  8. /orders — ro'yxat
  9. /orders/[id] — detail + tracking
  10. /profile — profil
  11. /notifications — bildirishnomalar

Phase 4 — Seller
  12. /seller/shop — do'kon yaratish/tahrirlash
  13. /seller/dashboard — analytics
  14. /seller/products — boshqaruv
  15. /seller/products/create — qo'shish
  16. /seller/products/[id]/edit — tahrirlash
  17. /seller/orders — boshqaruv
  18. /seller/orders/[id] — status o'zgartirish
  19. /seller/wallet — hamyon
  20. /seller/complaints — shikoyatlar

Phase 5 — Admin
  21. /admin/dashboard — platform overview
  22. /admin/products — moderatsiya queue
  23. /admin/shops — tasdiqlash
  24. /admin/complaints — hal qilish
  25. /admin/users — foydalanuvchilar
  26. /admin/withdrawals — pul chiqarish
  27. /admin/analytics — hisobot
```

---

## Phase 1 — Foundation

### 1. API Client
**File**: `src/lib/api-client.ts`
```
- axios instance (baseURL: process.env.NEXT_PUBLIC_API_URL)
- Request interceptor: Authorization: Bearer {accessToken}
- Response interceptor: 401 → refresh token → retry
- Refresh token logic: POST /auth/refresh
```

### 2. TanStack Query Setup
**File**: `src/providers/query-provider.tsx`
```
- QueryClient (staleTime: 1min, retry: 1)
- ReactQueryDevtools (dev only)
```

**File**: `src/lib/query-keys.ts`
```
- Typed query key factory (products, cart, orders, etc.)
```

### 3. Auth Store
**File**: `src/store/auth.store.ts` (Zustand)
```
- user: { id, phone, role, full_name, avatar_url }
- accessToken: string | null
- setAuth(user, token) / clearAuth()
- isAuthenticated: boolean
- role-based: isAdmin, isSeller, isBuyer
```

---

## Phase 2 — Auth

### /auth
**Backend**: `POST /api/auth/send-otp`, `POST /api/auth/verify-otp`, `POST /api/auth/refresh`

**Files**:
```
src/app/(auth)/auth/page.tsx
src/app/(auth)/layout.tsx
src/components/auth/
  ├── phone-step.tsx        → telefon raqam kiritish
  ├── otp-step.tsx          → 6 raqamli OTP (PinInput)
  ├── auth-card.tsx         → card wrapper
  └── hooks/
      ├── use-send-otp.ts   → useMutation(sendOtp)
      └── use-verify-otp.ts → useMutation(verifyOtp) + setAuth
```

**Components**: `Input`, `Button`, `PinInput` (Untitled UI)

---

## Phase 3 — Buyer Pages

### /products
**Backend**: `GET /api/products?q=&category=&region=&price_min=&price_max=&sort=&page=&limit=`

**Files**:
```
src/app/(main)/products/page.tsx
src/components/products/
  ├── product-list.tsx           → ProductCard grid
  ├── product-filters.tsx        → category, region, price, sort (Select, Slider)
  ├── product-filter-mobile.tsx  → mobile drawer
  ├── product-search.tsx         → search input
  ├── product-pagination.tsx     → Pagination component
  └── hooks/
      └── use-products.ts        → useInfiniteQuery(products)
```

**Components**: `Select`, `Slider`, `Input`, `Badge`, `Pagination`

---

### /products/[slug]
**Backend**: `GET /api/products/:slug`, `GET /api/products/:id/reviews`

**Files**:
```
src/app/(main)/products/[slug]/page.tsx
src/components/product-detail/
  ├── product-gallery.tsx        → rasm va thumbnail
  ├── product-info.tsx           → narx, badge, freshness
  ├── product-seller-card.tsx    → seller info
  ├── product-quantity.tsx       → miqdor +/- (InputNumber)
  ├── product-actions.tsx        → "Savatga" + "Hoziroq xarid" (Button)
  ├── product-tabs.tsx           → Tavsif / Sertifikat / Yetkazish / Sharhlar
  ├── product-description.tsx    → tab content
  ├── product-reviews.tsx        → sharhlar ro'yxati
  ├── product-related.tsx        → o'xshash mahsulotlar (ProductCard)
  └── hooks/
      ├── use-product.ts         → useQuery(product)
      ├── use-add-to-cart.ts     → useMutation(addToCart)
      └── use-product-reviews.ts → useQuery(reviews)
```

**Components**: `Badge`, `Button`, `Tabs`, `Avatar`, `FeaturedIcon`

---

### /cart
**Backend**: `GET /api/cart`, `PATCH /api/cart/items/:id`, `DELETE /api/cart/items/:id`, `POST /api/cart/validate`

**Files**:
```
src/app/(main)/cart/page.tsx
src/components/cart/
  ├── cart-item.tsx              → mahsulot qatori (miqdor, narx, o'chirish)
  ├── cart-summary.tsx           → jami narx, yetkazish, checkout button
  ├── cart-price-alert.tsx       → narx o'zgarganda alert
  ├── cart-empty.tsx             → savat bo'sh holati
  └── hooks/
      ├── use-cart.ts            → useQuery(cart)
      ├── use-update-cart.ts     → useMutation(updateItem)
      └── use-remove-cart.ts     → useMutation(removeItem)
```

**Components**: `Button`, `Input` (quantity), `Badge`, `FeaturedIcon` (empty state)

---

### /checkout
**Backend**: `POST /api/orders/checkout`, `POST /api/payments/:id/initiate`

**Files**:
```
src/app/(main)/checkout/page.tsx
src/components/checkout/
  ├── checkout-address.tsx       → yetkazish manzili
  ├── checkout-delivery.tsx      → yetkazish turi tanlash (RadioButton)
  ├── checkout-payment.tsx       → to'lov usuli (RadioButton)
  ├── checkout-summary.tsx       → buyurtma xulosasi
  ├── checkout-items.tsx         → mahsulotlar ro'yxati (readonly)
  └── hooks/
      ├── use-checkout.ts        → useMutation(checkout)
      └── use-initiate-payment.ts→ useMutation(initiatePayment)
```

**Components**: `Input`, `RadioButton`, `Button`, `Checkbox`

---

### /orders
**Backend**: `GET /api/orders`

**Files**:
```
src/app/(main)/orders/page.tsx
src/components/orders/
  ├── order-list.tsx             → buyurtmalar
  ├── order-card.tsx             → bitta buyurtma card
  ├── order-status-badge.tsx     → status Badge (reusable)
  ├── order-filter-tabs.tsx      → Tabs (all/active/completed)
  └── hooks/
      └── use-orders.ts          → useQuery(orders)
```

**Components**: `Badge`, `Avatar`, `Tabs`, `Button`

---

### /orders/[id]
**Backend**: `GET /api/orders/:id`, `GET /api/orders/:id/history`, `PATCH /api/orders/:id/complete`, `PATCH /api/orders/:id/cancel`, `POST /api/complaints`

**Files**:
```
src/app/(main)/orders/[id]/page.tsx
src/components/order-detail/
  ├── order-header.tsx           → order number, status, date
  ├── order-items.tsx            → mahsulotlar
  ├── order-delivery-info.tsx    → yetkazish manzili va driver
  ├── order-tracking-map.tsx     → driver GPS (Socket.IO)
  ├── order-payment-info.tsx     → to'lov holati
  ├── order-timeline.tsx         → status history
  ├── order-actions.tsx          → cancel/complete/complaint buttons
  ├── complaint-modal.tsx        → shikoyat modal (Modal)
  └── hooks/
      ├── use-order.ts           → useQuery(order)
      ├── use-order-history.ts   → useQuery(history)
      ├── use-cancel-order.ts    → useMutation(cancel)
      └── use-create-complaint.ts→ useMutation(createComplaint)
```

**Components**: `Modal`, `Button`, `Badge`, `Textarea`, `Select`

---

### /profile
**Backend**: `GET /api/auth/me`, `PUT /api/auth/profile`

**Files**:
```
src/app/(main)/profile/page.tsx
src/components/profile/
  ├── profile-avatar.tsx         → avatar upload (FileUpload)
  ├── profile-form.tsx           → full_name, email (Input)
  ├── profile-phone.tsx          → telefon (readonly)
  └── hooks/
      └── use-update-profile.ts  → useMutation(updateProfile)
```

**Components**: `Input`, `Button`, `Avatar`, `FileUploadTrigger`

---

### /notifications
**Backend**: `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`

**Files**:
```
src/app/(main)/notifications/page.tsx
src/components/notifications/
  ├── notification-list.tsx      → ro'yxat
  ├── notification-item.tsx      → bitta bildirishnoma
  ├── notification-empty.tsx     → bo'sh holat
  └── hooks/
      ├── use-notifications.ts   → useQuery(notifications)
      └── use-mark-read.ts       → useMutation(markRead)
```

**Components**: `Badge`, `Button`, `FeaturedIcon`

---

## Phase 4 — Seller Pages

### /seller/shop
**Backend**: `POST /api/shops`, `PUT /api/shops/:id`

**Files**:
```
src/app/(seller)/seller/shop/page.tsx
src/components/seller/shop/
  ├── shop-form.tsx              → name, description, address, coordinates
  ├── shop-logo-upload.tsx       → logo rasm yuklash
  ├── shop-region-select.tsx     → viloyat/tuman Select
  └── hooks/
      ├── use-shop.ts            → useQuery(myShop)
      └── use-save-shop.ts       → useMutation(create/update)
```

---

### /seller/dashboard
**Backend**: `GET /api/analytics/seller/dashboard`

**Files**:
```
src/app/(seller)/seller/dashboard/page.tsx
src/components/seller/dashboard/
  ├── stats-cards.tsx            → bugun/hafta/oy sotuvlar
  ├── top-products-table.tsx     → top 5 mahsulot (Table)
  ├── expiring-products.tsx      → ayniyotgan mahsulotlar alert
  ├── low-stock-products.tsx     → kam qolgan mahsulotlar
  ├── wallet-widget.tsx          → balans, withdraw button
  ├── pending-orders-count.tsx   → kutayotgan buyurtmalar
  └── hooks/
      └── use-seller-dashboard.ts→ useQuery(sellerDashboard)
```

**Components**: `Table`, `Badge`, `Button`, `FeaturedIcon`, `Charts`

---

### /seller/products
**Backend**: `GET /api/products?shop_id=`, `DELETE /api/products/:id`, `PATCH /api/products/:id/stock`

**Files**:
```
src/app/(seller)/seller/products/page.tsx
src/components/seller/products/
  ├── seller-product-table.tsx   → mahsulotlar Table
  ├── seller-product-row.tsx     → status badge, stock edit, actions
  ├── product-status-filter.tsx  → status bo'yicha filter Tabs
  └── hooks/
      ├── use-seller-products.ts → useQuery
      ├── use-delete-product.ts  → useMutation
      └── use-update-stock.ts    → useMutation
```

---

### /seller/products/create & /edit
**Backend**: `POST /api/products`, `PUT /api/products/:id`, `POST /api/products/:id/images`

**Files**:
```
src/app/(seller)/seller/products/create/page.tsx
src/app/(seller)/seller/products/[id]/edit/page.tsx
src/components/seller/product-form/
  ├── product-form.tsx           → asosiy form wrapper
  ├── product-basic-info.tsx     → nom, tavsif, kategoriya (Input, Select, Textarea)
  ├── product-pricing.tsx        → narx, chegirma, birlik (Input, Select)
  ├── product-stock.tsx          → miqdor, min order, low stock alert
  ├── product-perishable.tsx     → shelf_life, temp, cold_chain (Toggle, Input)
  ├── product-images.tsx         → rasm yuklash (FileUpload, DnD)
  └── hooks/
      ├── use-create-product.ts  → useMutation(create)
      ├── use-update-product.ts  → useMutation(update)
      └── use-upload-images.ts   → useMutation(uploadImages)
```

---

### /seller/orders
**Backend**: `GET /api/orders`, `PATCH /api/orders/:id/confirm|prepare|ship`

**Files**:
```
src/app/(seller)/seller/orders/page.tsx
src/components/seller/orders/
  ├── seller-order-table.tsx     → buyurtmalar Table
  ├── seller-order-actions.tsx   → confirm/prepare/ship buttons
  ├── order-status-tabs.tsx      → status filter Tabs
  └── hooks/
      ├── use-seller-orders.ts   → useQuery
      └── use-update-order.ts    → useMutation(confirm|prepare|ship)
```

---

### /seller/wallet
**Backend**: `GET /api/wallet`, `POST /api/wallet/withdraw`, `GET /api/wallet/transactions`

**Files**:
```
src/app/(seller)/seller/wallet/page.tsx
src/components/seller/wallet/
  ├── wallet-balance-card.tsx    → balans, pending, jami
  ├── wallet-transactions.tsx    → tranzaksiyalar Table
  ├── withdraw-modal.tsx         → pul chiqarish modal (Input, Button)
  └── hooks/
      ├── use-wallet.ts          → useQuery(wallet)
      └── use-withdraw.ts        → useMutation(withdraw)
```

---

### /seller/complaints
**Backend**: `GET /api/complaints`, `POST /api/complaints/:id/respond`

**Files**:
```
src/app/(seller)/seller/complaints/page.tsx
src/components/seller/complaints/
  ├── complaint-list.tsx         → shikoyatlar Table
  ├── complaint-respond-modal.tsx→ javob berish modal (Textarea, Toggle)
  └── hooks/
      ├── use-complaints.ts      → useQuery
      └── use-respond-complaint.ts→ useMutation
```

---

## Phase 5 — Admin Pages

### /admin/dashboard
**Backend**: `GET /api/analytics/admin/dashboard`

### /admin/products
**Backend**: `PATCH /api/products/:id/status` (approve/reject)

### /admin/shops
**Backend**: `PATCH /api/shops/:id/status`

### /admin/complaints
**Backend**: `PATCH /api/complaints/:id/resolve`

### /admin/users
**Backend**: user list + status change (via custom endpoint)

### /admin/withdrawals
**Backend**: `GET /api/wallet/...` + admin actions

### /admin/analytics
**Backend**: `GET /api/analytics/admin/platform`

---

## Shared/Reusable Components

```
src/components/shared/
  ├── order-status-badge.tsx     → barcha rollarda ishlatiladigan status badge
  ├── product-card.tsx           → ✅ qilingan
  ├── seller-avatar.tsx          → sotuvchi info mini card
  ├── empty-state.tsx            → bo'sh holat (FeaturedIcon + text + CTA)
  ├── error-state.tsx            → xato holati
  ├── loading-skeleton.tsx       → skeleton loader
  ├── confirm-modal.tsx          → tasdiqlash modal (reusable)
  └── page-header.tsx            → sahifa sarlavhasi + breadcrumb
```

---

## App Router Layout Structure

```
src/app/
  (auth)/
    layout.tsx        → auth layout (centered, no navbar)
    auth/page.tsx

  (main)/
    layout.tsx        → main layout (Navbar + BottomNav + QueryProvider)
    page.tsx          → / (Home ✅)
    products/
      page.tsx
      [slug]/page.tsx
    cart/page.tsx
    checkout/page.tsx
    orders/
      page.tsx
      [id]/page.tsx
    profile/page.tsx
    notifications/page.tsx

  (seller)/
    layout.tsx        → seller layout (sidebar nav)
    seller/
      shop/page.tsx
      dashboard/page.tsx
      products/
        page.tsx
        create/page.tsx
        [id]/edit/page.tsx
      orders/
        page.tsx
        [id]/page.tsx
      wallet/page.tsx
      complaints/page.tsx

  (admin)/
    layout.tsx        → admin layout (sidebar nav)
    admin/
      dashboard/page.tsx
      products/page.tsx
      shops/page.tsx
      complaints/page.tsx
      users/page.tsx
      withdrawals/page.tsx
      analytics/page.tsx
```

---

## TanStack Query Conventions

```typescript
// Query key factory (src/lib/query-keys.ts)
export const qk = {
  products:     (filters?) => ["products", filters],
  product:      (slug)     => ["products", slug],
  cart:                    () => ["cart"],
  orders:       (filters?) => ["orders", filters],
  order:        (id)       => ["orders", id],
  notifications:           () => ["notifications"],
  sellerDashboard:         () => ["analytics", "seller"],
  adminDashboard:          () => ["analytics", "admin"],
  wallet:                  () => ["wallet"],
  complaints:   (filters?) => ["complaints", filters],
};

// Hook pattern
export const useProducts = (filters: ProductFilters) =>
  useQuery({ queryKey: qk.products(filters), queryFn: () => api.get("/products", { params: filters }) });

// Mutation pattern
export const useAddToCart = () =>
  useMutation({
    mutationFn: (data) => api.post("/cart/items", data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.cart() }),
  });
```

---

## Env vars kerak

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

---

## Status

| Phase | Status |
|-------|--------|
| Foundation (API client, QueryProvider, Auth store) | ⬜ Keyingi |
| /auth | ⬜ |
| /products | ⬜ |
| /products/[slug] | ⬜ |
| /cart | ⬜ |
| /checkout | ⬜ |
| /orders | ⬜ |
| /orders/[id] | ⬜ |
| /profile | ⬜ |
| /notifications | ⬜ |
| Seller pages | ⬜ |
| Admin pages | ⬜ |
| Home (/) | ✅ |
