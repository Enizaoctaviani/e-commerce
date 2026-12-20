# Security Spec — ShopEase Firebase Firestore Rules

## 1. Data Invariants
1. **Catalog Integrity**: `categories` and `products` can only be created or deleted by verified store admins (`enizaoktaviani@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`).
2. **Order Ownership & PII Isolation**: Every order document (`orders/{orderId}`) stores PII (`recipientName`, `phone`, `email`, `address`). `get` and `list` are strictly limited to `isAdmin()` or `resource.data.ownerId == request.auth.uid`.
3. **Immutable Fields**: `ownerId`, `orderNumber`, and `createdAt` can never change after creation.
4. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation, and `updatedAt == request.time` on update.
5. **Terminal Payment Locking**: Once an order or payment reaches a terminal status (`PAID`, `EXPIRED`, `CANCELLED`, `DENIED`, `REFUNDED`), non-admin owners can no longer modify payment fields.
6. **Append-Only Webhook Logs**: `webhookEvents` documents cannot be updated or deleted by any client.
7. **Referential Integrity**: Creating a `payment` or `webhookEvent` requires `exists(/databases/$(database)/documents/orders/$(incoming().orderId))`. Creating a `product` requires an existing category.
8. **Payload Bounds**: Every string and array enforces explicit `.size()` boundaries and strict `hasAll` / `hasOnly` key checks.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read of `/orders/SE-20261220-015` -> `PERMISSION_DENIED`.
2. Non-owner authenticated user reading another user's order -> `PERMISSION_DENIED`.
3. Unverified email spoof (`email: "enizaoktaviani@gmail.com", email_verified: false`) accessing `/admins` -> `PERMISSION_DENIED`.
4. Order creation with `ownerId` spoofed to another UID -> `PERMISSION_DENIED`.
5. Order creation with `paymentStatus: "PAID"` (bypassing pending state) -> `PERMISSION_DENIED`.
6. Order creation with forged timestamp (`createdAt: "2020-01-01T00:00:00Z"`) -> `PERMISSION_DENIED`.
7. Order update with a shadow ghost field (`isVerified: true`) -> `PERMISSION_DENIED`.
8. Non-admin updating `products/{id}.price` -> `PERMISSION_DENIED`.
9. Non-admin creating a document in `/admins/{uid}` (self-assigned admin privilege) -> `PERMISSION_DENIED`.
10. Updating a `PAID` order back to `PENDING` by the customer -> `PERMISSION_DENIED`.
11. Poisoning document ID with >128 chars or illegal characters (`$$$evil`) -> `PERMISSION_DENIED`.
12. Deleting or modifying an immutable `webhookEvents/{eventId}` audit log -> `PERMISSION_DENIED`.
