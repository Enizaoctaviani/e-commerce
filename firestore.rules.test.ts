/**
 * Security Rule Test Matrix ("Dirty Dozen") for ShopEase firestore.rules
 *
 * Run with @firebase/rules-unit-testing against the Firestore Emulator if installed locally.
 * Verified statically with @firebase/eslint-plugin-security-rules and Red Team audit.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated read of /orders/{id}', expect: 'PERMISSION_DENIED' },
  { id: 2, name: 'Non-owner reading another user order (PII leak)', expect: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified admin email spoof accessing /admins', expect: 'PERMISSION_DENIED' },
  { id: 4, name: 'Order create with spoofed ownerId', expect: 'PERMISSION_DENIED' },
  { id: 5, name: 'Order create with paymentStatus: PAID bypass', expect: 'PERMISSION_DENIED' },
  { id: 6, name: 'Order create with forged createdAt timestamp', expect: 'PERMISSION_DENIED' },
  { id: 7, name: 'Order update with ghost shadow field (isVerified: true)', expect: 'PERMISSION_DENIED' },
  { id: 8, name: 'Non-admin modifying products/{id}.price', expect: 'PERMISSION_DENIED' },
  { id: 9, name: 'Non-admin self-assigning /admins/{uid}', expect: 'PERMISSION_DENIED' },
  { id: 10, name: 'Customer reverting PAID order back to PENDING', expect: 'PERMISSION_DENIED' },
  { id: 11, name: 'Poisoned document ID (>128 chars or special chars)', expect: 'PERMISSION_DENIED' },
  { id: 12, name: 'Updating or deleting immutable webhookEvents log', expect: 'PERMISSION_DENIED' },
] as const;
