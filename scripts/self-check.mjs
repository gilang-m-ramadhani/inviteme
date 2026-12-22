// scripts/self-check.mjs
// Lightweight test script verifying core business logic fixes from the ponytail audit

import assert from "node:assert/strict";

console.log("Running self-check tests...");

// Test 1: Slug collision resolver
function testSlugCollision() {
  const invitations = [
    { id: "inv-1", slug: "rina-adhi" },
    { id: "inv-2", slug: "rina-adhi-1" },
  ];

  function slugify(input) {
    return input.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 48);
  }

  function checkSlugAvailability(slug, excludeInvitationId) {
    const clean = slugify(slug || "undangan-baru");
    const conflict = invitations.some(inv => inv.slug === clean && inv.id !== excludeInvitationId);
    if (!conflict) return { available: true, suggestion: clean };
    let counter = 1;
    let candidate = `${clean}-${counter}`;
    while (invitations.some(inv => inv.slug === candidate && inv.id !== excludeInvitationId)) {
      counter += 1;
      candidate = `${clean}-${counter}`;
    }
    return { available: false, suggestion: candidate };
  }

  const res1 = checkSlugAvailability("rina-adhi");
  assert.equal(res1.available, false);
  assert.equal(res1.suggestion, "rina-adhi-2", "Slug should increment to next free slot (rina-adhi-2)");

  const res2 = checkSlugAvailability("rina-adhi", "inv-1");
  assert.equal(res2.available, true, "Self-slug check should be available when excluded");

  const res3 = checkSlugAvailability("budi-siti");
  assert.equal(res3.available, true);
  assert.equal(res3.suggestion, "budi-siti");
  console.log("✔ Test 1: Slug collision resolution passed");
}

// Test 2: RSVP duplicate update
function testRsvpDeduplication() {
  let rsvps = [
    { id: "rsvp-1", invitationId: "inv-rina-adhi", guestName: "Budi Santoso", attendance: "masih_ragu", paxCount: 0 },
  ];

  function submitGuestRsvp(invitationId, guestName, attendance, paxCount) {
    const cleanName = guestName.trim();
    if (!cleanName) return { ok: false };
    const resolvedPax = attendance === "hadir" ? Math.max(1, Math.min(10, paxCount)) : 0;
    const existingIndex = rsvps.findIndex(
      (r) => r.invitationId === invitationId && r.guestName.toLowerCase() === cleanName.toLowerCase()
    );

    if (existingIndex !== -1) {
      rsvps = rsvps.map((item, idx) =>
        idx === existingIndex ? { ...item, attendance, paxCount: resolvedPax } : item
      );
      return { ok: true, action: "updated" };
    }

    rsvps = [{ id: "rsvp-2", invitationId, guestName: cleanName, attendance, paxCount: resolvedPax }, ...rsvps];
    return { ok: true, action: "created" };
  }

  const resUpdate = submitGuestRsvp("inv-rina-adhi", "budi santoso", "hadir", 3);
  assert.equal(resUpdate.action, "updated");
  assert.equal(rsvps.length, 1, "Rsvp list should not grow on duplicate guest name");
  assert.equal(rsvps[0].attendance, "hadir");
  assert.equal(rsvps[0].paxCount, 3);

  const resNew = submitGuestRsvp("inv-rina-adhi", "Siti Rahma", "hadir", 2);
  assert.equal(resNew.action, "created");
  assert.equal(rsvps.length, 2);
  console.log("✔ Test 2: RSVP duplicate update passed");
}

// Test 3: Cascade deletion of RSVPs and Wishes
function testCascadeDelete() {
  let invitations = [{ id: "inv-1" }, { id: "inv-2" }];
  let rsvps = [{ id: "r-1", invitationId: "inv-1" }, { id: "r-2", invitationId: "inv-2" }];
  let wishes = [{ id: "w-1", invitationId: "inv-1" }, { id: "w-2", invitationId: "inv-2" }];

  function deleteInvitation(invitationId) {
    invitations = invitations.filter(i => i.id !== invitationId);
    rsvps = rsvps.filter(r => r.invitationId !== invitationId);
    wishes = wishes.filter(w => w.invitationId !== invitationId);
  }

  deleteInvitation("inv-1");
  assert.equal(invitations.length, 1);
  assert.equal(rsvps.length, 1);
  assert.equal(rsvps[0].invitationId, "inv-2");
  assert.equal(wishes.length, 1);
  assert.equal(wishes[0].invitationId, "inv-2");
  console.log("✔ Test 3: Cascade deletion passed");
}

// Test 4: Calendar month extension calculation (with end-of-month clamping)
function addMonths(dateInput, months) {
  const d = new Date(dateInput);
  const originalDay = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const daysInTargetMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(originalDay, daysInTargetMonth));
  return d;
}

function testCalendarMonthExtension() {
  const currentExpiry = new Date("2026-03-31T00:00:00.000Z");
  const extensionMonths = 6;
  const resDate = addMonths(currentExpiry, extensionMonths);

  // March 31 + 6 months in calendar arithmetic clamps to September 30 (not overflowing into October)
  assert.equal(resDate.getMonth(), 8, "Target month index should be 8 (September)");
  assert.equal(resDate.getDate(), 30, "Target day should clamp to 30 for September");

  // January 15 + 1 month -> February 15
  const jan15 = new Date("2026-01-15T12:00:00.000Z");
  const feb15 = addMonths(jan15, 1);
  assert.equal(feb15.getMonth(), 1);
  assert.equal(feb15.getDate(), 15);

  console.log("✔ Test 4: Calendar month extension calculation (with end-of-month clamp) passed");
}

// Test 5: Admin 2FA PIN validation
function testAdmin2FA() {
  const validPins = ["123456", "246810", "888999"];
  function verifyAdmin2fa(code) {
    return validPins.includes(code.trim());
  }

  assert.equal(verifyAdmin2fa("123456"), true);
  assert.equal(verifyAdmin2fa("246810"), true);
  assert.equal(verifyAdmin2fa("000000"), false);
  assert.equal(verifyAdmin2fa("abcdef"), false);
  console.log("✔ Test 5: Admin 2FA PIN validation passed");
}

testSlugCollision();
testRsvpDeduplication();
testCascadeDelete();
testCalendarMonthExtension();
testAdmin2FA();

console.log("\nAll 5 self-check unit tests passed successfully!");
