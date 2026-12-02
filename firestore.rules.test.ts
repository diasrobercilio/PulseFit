/**
 * Security Rules Test Suite Outline for PulseFit (Firestore Emulator)
 * Covers the Dirty Dozen attack payloads and valid owner CRUD flows.
 * Run against Firebase Local Emulator Suite when @firebase/rules-unit-testing is installed.
 */

export const FIRESTORE_RULES_TEST_CASES = [
  {
    name: 'DENY unauthenticated read on /users/{uid}',
    expected: 'DENY',
  },
  {
    name: 'DENY unverified email token accessing own profile',
    expected: 'DENY',
  },
  {
    name: 'DENY cross-user get/list/update/delete on /users/bob/measurements/med-1 by alice',
    expected: 'DENY',
  },
  {
    name: 'DENY creating document with mismatched ownerId',
    expected: 'DENY',
  },
  {
    name: 'DENY mutating immutable ownerId or createdAt on update',
    expected: 'DENY',
  },
  {
    name: 'DENY forged client timestamp instead of request.time',
    expected: 'DENY',
  },
  {
    name: 'DENY injecting unknown field (e.g. role: "admin") on /users/{uid}',
    expected: 'DENY',
  },
  {
    name: 'DENY base64 data:image URI inside avatarUrl or measurement photos',
    expected: 'DENY',
  },
  {
    name: 'DENY unbounded array injection (exercises.size() > 40)',
    expected: 'DENY',
  },
  {
    name: 'DENY out-of-range physiological metrics (weightKg: 999, bodyFatPct: 120)',
    expected: 'DENY',
  },
  {
    name: 'ALLOW verified owner creating and updating own profile, measurements, sessions, dailyLogs, workouts, and prs',
    expected: 'ALLOW',
  },
] as const;
