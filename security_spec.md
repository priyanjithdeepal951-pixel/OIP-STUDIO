# OIP STUDIO Firestore Security Specification

## 1. Data Invariants

1. **Verified Admin Control**: Only verified Google-authenticated administrators (`email_verified == true` and either a bootstrapped studio admin email or an existing `/admins/{uid}` record) may create, update, or delete `/categories`, `/apps`, or `/admins` documents.
2. **Referential Integrity**: Every `/apps/{appId}` document MUST reference an existing `/categories/{categoryId}` document via `categoryId` (`existsAfter(...)` on create and update).
3. **Immutable Audit Fields & Server Timestamps**: `createdAt` and `createdBy` are strictly enforced (`createdBy == request.auth.uid`, `createdAt == request.time`) on creation and immutable on updates. `updatedAt` must always equal `request.time`.
4. **Safe URL & Payload Boundaries**: Every `appUrl` must start with `https://` (`max 300`), every `previewImageUrl` must start with `https://` or `/` (`max 500`, blocking `javascript:` and `data:` URIs), and every string/integer field has explicit type and size limits.
5. **Public Catalog Scoping without PII**: Public reads on `/categories` and `/apps` require `resource.data.visibility == 'public'`, enforced at the rule level on both `get` and `list`. Draft records and `/admins/{uid}` records remain restricted to verified admins.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)

1. Unauthenticated create on `/apps/test-app` -> Denied (`request.auth == null`).
2. Signed-in non-admin user create on `/categories/hacked` -> Denied (`!isAdmin()`).
3. Signed-in user with `email_verified: false` matching admin email -> Denied (Email Spoofing Test).
4. Admin create on `/apps/shadow-app` with extra ghost field `isVerified: true` -> Denied (`hasOnly(...)` Shadow Update Test).
5. Admin create on `/apps/xss-app` with `appUrl: "javascript:alert(1)"` -> Denied (`matches('^https://.+')`).
6. Admin create on `/apps/blob-img` with `previewImageUrl: "data:image/png;base64,AAA..."` -> Denied (`matches('^(https://|/).+')`).
7. Admin create on `/apps/orphan` pointing to non-existent `categoryId: "missing-cat"` -> Denied (`existsAfter(...)`).
8. Admin create with falsified `createdAt` (client timestamp != `request.time`) -> Denied (Temporal Integrity).
9. Admin create with spoofed `createdBy` != `request.auth.uid` -> Denied (Identity Integrity).
10. Admin update attempting to mutate `createdAt` or `createdBy` -> Denied (Immortal Field Rule).
11. Public unauthenticated `list` on `/apps` without `where('visibility', '==', 'public')` -> Denied (Secure List Query Test).
12. Signed-in non-admin `get` on `/admins/other-uid` or `create` on `/admins/{ownUid}` -> Denied (Privilege Escalation & PII Isolation).
