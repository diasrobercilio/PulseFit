# PulseFit — Firestore Security Specification (Phase 0)

## 1. Access Model & Data Invariants
- **Strict Single-Tenant User Isolation**: All sensitive athlete data (profile, body measurements, bioimpedance, completed sessions, daily check-ins, custom workouts, and personal records) lives strictly under `/users/{userId}` and its subcollections.
- **Verified Authentication Required**: Every read and write requires `request.auth != null && request.auth.token.email_verified == true`.
- **Owner-Only Authorization**: Only `request.auth.uid == userId` may `get`, `list`, `create`, `update`, or `delete` documents in `/users/{userId}` and its subcollections. No public reads, no cross-user access, and no `allow write` wildcards.
- **Query / List Safety**: Every subcollection `allow list` validates both `isOwner(userId)` and `resource.data.ownerId == request.auth.uid`. Client queries explicitly filter `where('ownerId', '==', uid)`.
- **ID Format Safety**: Every document ID (`userId`, `measurementId`, `sessionId`, `dateId`, `workoutId`, `prId`) is validated via `isValidId(id)` (`^[a-zA-Z0-9_-]{1,128}$`).
- **Immutability & Server Timestamps**:
  - `ownerId` and `createdAt` (and `id` on subcollection docs) are strictly immutable after creation.
  - `createdAt == request.time` on `create`.
  - `updatedAt == request.time` on both `create` and `update`.
- **Schema Strictness & DoS Prevention**:
  - Every `create` and `update` validates `hasAll` and `hasOnly` allowed keys.
  - Every `update` validates `incoming().diff(existing()).affectedKeys().hasOnly([...])`.
  - Every string enforces explicit `.size()` bounds.
  - Every list (`extraMeasures`, `newPrs`, `exercises`) enforces explicit `.size()` bounds.
  - Base64 image blobs (`data:image/...`) are stripped client-side and rejected via string length bounds (`<= 500` chars on URL fields) to protect the 1 MiB document limit.

## 2. The "Dirty Dozen" Attack Matrix
1. **Unauthenticated Read/Write** on `/users/{uid}` or any subcollection → DENIED.
2. **Unverified Email Token** (`email_verified: false`) accessing own path → DENIED.
3. **Cross-User Read/List/Update/Delete** (`uid = alice` accessing `/users/bob/measurements/med-1`) → DENIED.
4. **Owner Hijacking on Create** (`uid = alice` creating `/users/alice/measurements/m1` with `ownerId: "bob"`) → DENIED.
5. **Owner Mutation on Update** (`ownerId` altered via `update`) → DENIED.
6. **Timestamp Forgery** (`createdAt` or `updatedAt` set to a past/future client timestamp instead of `request.time`) → DENIED.
7. **Immutable `createdAt` Tampering on Update** → DENIED.
8. **Extra/Unknown Field Injection** (e.g. injecting `isAdmin: true` or `role: "admin"` on `/users/{uid}`) → DENIED by `hasOnly`.
9. **Oversized String / Base64 Payload Injection** (`notes` > 1000 chars or `avatarUrl` > 500 chars) → DENIED.
10. **Unbounded Array Bomb** (`exercises.size() > 40` or `extraMeasures.size() > 20`) → DENIED.
11. **Out-of-Range Physiological Values** (`age: -5`, `weightKg: 9999`, `bodyFatPct: 120`, `calorieAdjustmentKcal: -5000`) → DENIED.
12. **Invalid Enum Values** (`sex: "invalid"`, `mode: "street"`, `hungerLevel: "extreme"`, `category: "other"`) → DENIED.
