import { test } from "node:test";
import assert from "node:assert/strict";
import {
  tierForCount,
  registrationsToNextTier,
  formatUnitCode,
  unitCodePrefix,
  isValidUnitCode,
  registrationUrl,
  validateRegistrationInput,
  evaluateEarlyAccess,
  discountedPrice,
} from "../lib/elare/domain.ts";

test("membership boundaries 4/5/10/11", () => {
  assert.equal(tierForCount(0), "regular");
  assert.equal(tierForCount(4), "regular");
  assert.equal(tierForCount(5), "elite");
  assert.equal(tierForCount(10), "elite");
  assert.equal(tierForCount(11), "premier");
  assert.equal(tierForCount(50), "premier");
  assert.equal(registrationsToNextTier(4), 1);
  assert.equal(registrationsToNextTier(10), 1);
  assert.equal(registrationsToNextTier(11), null);
});

test("unit code generation and format", () => {
  assert.equal(formatUnitCode("LR1", 1), "LR1-001");
  assert.equal(formatUnitCode("LR1", 12), "LR1-012");
  assert.equal(formatUnitCode("elr-blk", 3), "ELRBLK-003");
  assert.equal(unitCodePrefix(""), "ELR");
  assert.equal(isValidUnitCode("LR1-001"), true);
  assert.equal(isValidUnitCode(" lr1-001 "), true);
  assert.equal(isValidUnitCode("not a code"), false);
  assert.equal(isValidUnitCode("LR1-1"), false);
  assert.equal(
    registrationUrl("https://elare.example/", "LR1-001"),
    "https://elare.example/register/LR1-001"
  );
});

test("registration validation", () => {
  assert.deepEqual(
    validateRegistrationInput({
      code: "LR1-001",
      customerId: "ELA-1001",
      fullName: "Asha Rao",
      purchaseDate: "2026-12-01",
    }),
    []
  );
  assert.ok(
    validateRegistrationInput({ code: "x", customerId: "", fullName: "" })
      .length >= 3
  );
  const future = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  assert.ok(
    validateRegistrationInput({
      code: "LR1-001",
      customerId: "ELA-1",
      fullName: "Asha Rao",
      purchaseDate: future,
    }).some((e) => e.includes("future"))
  );
});

const win = {
  isEnabled: true,
  startsAt: "2026-12-26T00:00:00Z",
  endsAt: "2026-12-28T00:00:00Z",
  eligibleTiers: ["elite", "premier"],
  discountPercent: 15,
  premierPriorityHours: 24,
};

test("early access eligibility, dates and discount", () => {
  const during = new Date("2026-12-27T00:00:00Z");
  assert.equal(evaluateEarlyAccess(win, "elite", during).allowed, true);
  assert.equal(evaluateEarlyAccess(win, "elite", during).discountPercent, 15);
  assert.equal(evaluateEarlyAccess(win, "regular", during).allowed, false);
  assert.equal(
    evaluateEarlyAccess(win, "premier", new Date("2026-12-29T00:00:00Z"))
      .allowed,
    false
  );
  // Premier priority window: 12h before start
  assert.equal(
    evaluateEarlyAccess(win, "premier", new Date("2026-12-25T12:00:00Z"))
      .allowed,
    true
  );
  assert.equal(
    evaluateEarlyAccess(win, "elite", new Date("2026-12-25T12:00:00Z"))
      .allowed,
    false
  );
  assert.equal(
    evaluateEarlyAccess({ ...win, isEnabled: false }, "premier", during)
      .allowed,
    false
  );
  assert.equal(discountedPrice(1000, 15), 850);
  assert.equal(discountedPrice(1000, 0), 1000);
});
