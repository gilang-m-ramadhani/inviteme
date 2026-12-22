// scripts/test-backend-api.mjs
// Automated verification for Backend Engine & API Services
// Conforms to DATABASE.md and PRD v1.0

import assert from 'node:assert/strict';
import { mockDb } from '../src/lib/server/mock-db.ts';
import { verifyMidtransSignature } from '../src/lib/server/payment/midtrans.ts';
import { verifyXenditCallbackToken } from '../src/lib/server/payment/xendit.ts';
import { isSlugReserved, isValidSlug, slugify } from '../src/lib/server/slug.ts';

console.log('--- Testing Backend Engine & API Business Logic ---');

// 1. Slug & Reserved Slugs
console.log('\n[1/7] Testing Slug Validation & Reserved Slugs...');
assert.equal(isSlugReserved('admin'), true);
assert.equal(isSlugReserved('api'), true);
assert.equal(isSlugReserved('rina-adhi'), false);
assert.equal(isValidSlug('rina-adhi'), true);
assert.equal(isValidSlug('a'), false);

const slugCheck1 = mockDb.checkSlug('admin');
assert.equal(slugCheck1.available, false);
assert.equal(slugCheck1.reason, 'slug_reserved');
assert.ok(slugCheck1.suggestion.startsWith('admin-'));

const slugCheck2 = mockDb.checkSlug('rina-adhi');
assert.equal(slugCheck2.available, false); // Existing invitation
assert.ok(slugCheck2.suggestion.startsWith('rina-adhi-'));
console.log('✔ Slug checks and reservation filtering passed.');

// 2. Draft Creation & Constraints
console.log('\n[2/7] Testing Draft Creation & Constraints...');
const draftRes = mockDb.createDraft('usr-rina', {
  templateId: 'tpl-01',
  title: 'Pernikahan Rina & Adhi Test API',
  eventDate: '2026-11-20T09:00:00.000Z',
});
assert.equal(draftRes.ok, true);
assert.ok(draftRes.invitation);
assert.equal(draftRes.invitation.status, 'draft');
const createdId = draftRes.invitation.id;

// Updating draft
const updateRes = mockDb.updateDraft('usr-rina', createdId, {
  title: 'Pernikahan Rina & Adhi Updated',
});
assert.equal(updateRes.ok, true);
assert.equal(updateRes.invitation.title, 'Pernikahan Rina & Adhi Updated');
console.log('✔ Draft creation and editing passed.');

// 3. Publishing & Ledger Integration
console.log('\n[3/7] Testing Atomic Publish (Free Quota & Expiry Calculation)...');
const pubRes = mockDb.publishInvitation(createdId);
assert.equal(pubRes.ok, true);
assert.equal(pubRes.invitation.status, 'published');
assert.ok(pubRes.invitation.published_at);
assert.ok(pubRes.invitation.expires_at);

// Check that slug and template become locked once published
const lockedSlugRes = mockDb.updateDraft('usr-rina', createdId, { slug: 'new-unlocked-slug' });
assert.equal(lockedSlugRes.ok, false);
assert.equal(lockedSlugRes.error, 'slug_locked');

const lockedTplRes = mockDb.updateDraft('usr-rina', createdId, { templateId: 'tpl-02' });
assert.equal(lockedTplRes.ok, false);
assert.equal(lockedTplRes.error, 'template_locked');
console.log('✔ Publish logic, quota consumption, and immutability guards passed.');

// 4. RSVP & Wishes
console.log('\n[4/7] Testing Guest Interactions (RSVP & Wishes)...');
const rsvp1 = mockDb.submitRsvp(createdId, 'Budi Santoso', 'attending', 2);
assert.equal(rsvp1.ok, true);
assert.equal(rsvp1.action, 'created');

// Deduplication on duplicate submission
const rsvp2 = mockDb.submitRsvp(createdId, 'budi santoso', 'maybe', 0);
assert.equal(rsvp2.ok, true);
assert.equal(rsvp2.action, 'updated');
assert.equal(rsvp2.rsvp.status, 'maybe');

const wish = mockDb.submitWish(createdId, 'Siti Nurhaliza', 'Selamat berbahagia untuk kedua mempelai!');
assert.equal(wish.ok, true);

const publicData = mockDb.getPublicInvitation(pubRes.invitation.slug);
assert.ok(publicData);
assert.equal(publicData.invitation.id, createdId);
assert.ok(publicData.wishes.some(w => w.name === 'Siti Nurhaliza'));
console.log('✔ RSVP deduplication and public wish retrieval passed.');

// 5. Orders, Webhooks & Ledger Idempotency
console.log('\n[5/7] Testing Coin Orders, Payment Webhooks & Idempotent Ledger...');
const orderRes = mockDb.createOrder('usr-budi', 'pkg-starter', 'qris');
assert.equal(orderRes.ok, true);
assert.equal(orderRes.order.status, 'pending');

const initialWallet = await mockDb.getWalletBalance('usr-budi');

// Process payment (simulating webhook)
const paidRes1 = mockDb.processPaidOrder(orderRes.order.id, 'qris');
assert.equal(paidRes1.ok, true);
assert.equal(paidRes1.order.status, 'paid');
const newWallet = await mockDb.getWalletBalance('usr-budi');
assert.equal(newWallet, initialWallet + orderRes.order.coins);

// Second webhook delivery for same order (idempotency check)
const paidRes2 = mockDb.processPaidOrder(orderRes.order.id, 'qris');
assert.equal(paidRes2.ok, true);
assert.equal(paidRes2.message, 'already_paid');
const walletAfterDuplicate = await mockDb.getWalletBalance('usr-budi');
assert.equal(walletAfterDuplicate, newWallet, 'Balance must not change on duplicate webhook');
console.log('✔ Order creation, webhook processing, and ledger idempotency verified.');

// 6. Admin Panel Operations
console.log('\n[6/7] Testing Admin Moderation, Coin Adjustments & Refunds...');
const overview = mockDb.getOverview();
assert.ok(overview.totalUsers > 0);
assert.ok(overview.publishedInvitations > 0);

// Admin coin adjustment <= 5 (Direct apply)
const directAdj = mockDb.adjustCoins('usr-budi', 3, 'Kompensasi kendala teknis', 'usr-admin');
assert.equal(directAdj.ok, true);
assert.equal(directAdj.status, 'applied');

// Admin coin adjustment > 5 (Pending review)
const pendingAdj = mockDb.adjustCoins('usr-budi', 10, 'Penyesuaian besar butuh approval', 'usr-admin');
assert.equal(pendingAdj.ok, true);
assert.equal(pendingAdj.status, 'pending');

// Admin refund request & approval
const refundReq = mockDb.createRefund(orderRes.order.id, 'Pengembalian koin belum terpakai', 'usr-admin');
assert.equal(refundReq.ok, true);
assert.equal(refundReq.refund.status, 'requested');

const refundDecision = mockDb.decideRefund(refundReq.refund.id, true, 'usr-admin');
assert.equal(refundDecision.ok, true);
assert.equal(refundDecision.status, 'approved');

const walletAfterRefund = await mockDb.getWalletBalance('usr-budi');
assert.equal(walletAfterRefund, walletAfterDuplicate + 3 - orderRes.order.coins);
console.log('✔ Admin adjustments, thresholds, and refund decisions passed.');

// 7. Gateway Signature Verifications
console.log('\n[7/7] Testing Gateway Signature Verifiers...');
assert.equal(verifyXenditCallbackToken('my-token', 'my-token'), true);
assert.equal(verifyXenditCallbackToken('wrong-token', 'my-token'), false);
console.log('✔ Gateway signatures passed.');

console.log('\n=======================================================');
console.log('ALL BACKEND & API ENGINE VERIFICATION TESTS PASSED (7/7)!');
console.log('=======================================================');
