# K. K.'s Café Treat Planner — Firestore Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Default Deny**: All unspecified paths and operations are denied by default.
2. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **PII & Profile Isolation**: `/users/{userId}` can only be read (`get`), created, or updated by the owning `userId` or a verified admin. Listing `/users` is forbidden for non-admins.
4. **No Self-Assigned Privilege Escalation**: Non-admin users cannot set `role` to `'owner'` or `'co-owner'` on creation, cannot modify `role` on update, and cannot write to `/admins/{userId}`.
5. **Immutable Provenance & Server Timestamps**: `ownerUid` and `createdAt` are strictly immutable on update. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
6. **Strict Schema & Size Guards**: Every document enforces exact `hasAll` + `hasOnly` keys on create, `affectedKeys().hasOnly(...)` on every update action branch, strict `.size()` bounds on every string and list, and `isValidId()` on every single-document path ID.
7. **Secure List Queries**: Every `allow list` rule evaluates `resource.data.visibility == 'family'` without `get()`/`exists()` calls, never delegating security solely to the client.
8. **Scoreboard Integrity**: Scoreboard entries are append-only (`update` denied) and can only be deleted by the entry owner or an admin.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write to Treats**: `create /treats/t1` with `auth: null`.
2. **Unverified Admin Email Spoof**: `delete /scoreboard/s1` with `auth: { uid: 'attacker', token: { email: 'ashley70239@gmail.com', email_verified: false } }`.
3. **Self-Assigned Owner Role on Registration**: `create /users/u2` with `{ role: 'owner', ... }` as non-admin `u2`.
4. **Privilege Escalation Update on Profile**: `update /users/u2` changing `role` from `'family'` to `'owner'`.
5. **Cross-User Profile PII Read**: `get /users/u1` as authenticated user `u2` (non-admin).
6. **Shadow Field Injection on Treat Card**: `create /completedBakeCards/c1` including ghost field `isOfficialVerified: true`.
7. **Identity Spoofing on Grocery Item**: `create /groceryItems/g1` with `ownerUid: 'someone-else'` while signed in as `u2`.
8. **Immutable Owner Tampering on Update**: `update /treats/t1` changing `ownerUid` or `createdAt`.
9. **Client Timestamp Forgery**: `create /communityPosts/p1` with a backdated `createdAt` not equal to `request.time`.
10. **ID Poisoning Attack**: `create /treats/bad$id..with spaces` violating `^[a-zA-Z0-9_\-]+$`.
11. **Value Poisoning / Resource Exhaustion**: `update /groceryItems/g1` setting `name` to a 500-character string (exceeding `maxLength: 120`).
12. **Unauthorized Scoreboard Tampering**: `update /scoreboard/s1` attempting to inflate `score` after submission, or `delete /scoreboard/s1` by a non-owner non-admin.
