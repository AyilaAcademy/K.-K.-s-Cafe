/**
 * Firestore Security Rules Specification Tests ("Dirty Dozen" Verification Matrix)
 * Validates that every adversarial payload defined in security_spec.md is blocked
 * by the hardened rules in firestore.rules.
 */

export interface DirtyDozenTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Write to Treats',
    operation: 'create',
    path: '/treats/treat-1',
    auth: null,
    payload: { id: 'treat-1', title: 'Rogue Cookie' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() requires request.auth != null && email_verified == true',
  },
  {
    id: 2,
    name: 'Unverified Admin Email Spoof',
    operation: 'delete',
    path: '/scoreboard/score-1',
    auth: { uid: 'attacker', email: 'ashley70239@gmail.com', email_verified: false },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin() strictly requires request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Self-Assigned Owner Role on Registration',
    operation: 'create',
    path: '/users/user-2',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { uid: 'user-2', role: 'owner', displayName: 'Fake Owner' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'Non-admin /users create restricts role to family or visitor',
  },
  {
    id: 4,
    name: 'Privilege Escalation Update on Profile',
    operation: 'update',
    path: '/users/user-2',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { role: 'owner' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'User profile update affectedKeys().hasOnly() excludes role',
  },
  {
    id: 5,
    name: 'Cross-User Profile PII Read',
    operation: 'get',
    path: '/users/user-1',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: '/users/{userId} allow get requires isOwner(userId) || isAdmin()',
  },
  {
    id: 6,
    name: 'Shadow Field Injection on Treat Card',
    operation: 'create',
    path: '/completedBakeCards/card-1',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { id: 'card-1', ownerUid: 'user-2', isOfficialVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidCompletedBakeCard() enforces data.keys().hasOnly(...)',
  },
  {
    id: 7,
    name: 'Identity Spoofing on Grocery Item',
    operation: 'create',
    path: '/groceryItems/groc-1',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { id: 'groc-1', ownerUid: 'user-1', name: 'Flour' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidGroceryItem() enforces data.ownerUid == request.auth.uid on create',
  },
  {
    id: 8,
    name: 'Immutable Owner Tampering on Update',
    operation: 'update',
    path: '/treats/treat-1',
    auth: { uid: 'user-1', email: 'baker@example.com', email_verified: true },
    payload: { ownerUid: 'user-2' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'Treat update enforces incoming().ownerUid == existing().ownerUid and affectedKeys().hasOnly(...)',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/communityPosts/post-1',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { id: 'post-1', ownerUid: 'user-2', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'Create enforces incoming().createdAt == request.time',
  },
  {
    id: 10,
    name: 'ID Poisoning Attack',
    operation: 'create',
    path: '/treats/bad$id..with spaces',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { id: 'bad$id..with spaces', title: 'Bad ID' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(treatId) enforces ^[a-zA-Z0-9_\\-]+$ and size <= 128',
  },
  {
    id: 11,
    name: 'Value Poisoning / Oversized String on Grocery Item',
    operation: 'update',
    path: '/groceryItems/groc-1',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { name: 'A'.repeat(500) },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidGroceryItem() enforces data.name.size() <= 120 on create and update',
  },
  {
    id: 12,
    name: 'Unauthorized Scoreboard Mutation',
    operation: 'update',
    path: '/scoreboard/score-1',
    auth: { uid: 'user-2', email: 'guest@example.com', email_verified: true },
    payload: { score: 9999999 },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: '/scoreboard/{entryId} sets allow update: if false;',
  },
];
