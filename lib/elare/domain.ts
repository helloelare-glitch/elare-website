// Pure ElAre domain logic. No Supabase / browser imports, so it can be
// unit-tested with plain `node --test` (see tests/domain.test.mjs).
// The same rules are enforced in the database (supabase/migrations).

export type MembershipTier = "regular" | "elite" | "premier";

export const TIER_LABELS: Record<MembershipTier, string> = {
  regular: "Regular Member",
  elite: "Elite Member",
  premier: "Premier Member",
};

/** 0–4 Regular, 5–10 Elite, 11+ Premier. Count = eligible registrations. */
export function tierForCount(count: number): MembershipTier {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  if (n >= 11) return "premier";
  if (n >= 5) return "elite";
  return "regular";
}

export function isVipTier(tier: string | null | undefined): boolean {
  return tier === "elite" || tier === "premier";
}

/** How many more eligible registrations until the next tier (null at top). */
export function registrationsToNextTier(count: number): number | null {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  if (n < 5) return 5 - n;
  if (n < 11) return 11 - n;
  return null;
}

/**
 * Physical unit code, e.g. formatUnitCode("LR1", 1) === "LR1-001".
 * Prefix is derived from the product code: upper-case alphanumerics only.
 */
export function unitCodePrefix(productCode: string): string {
  const cleaned = String(productCode || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return cleaned || "ELR";
}

export function formatUnitCode(productCode: string, serial: number): string {
  const s = Math.max(1, Math.floor(Number(serial) || 1));
  return `${unitCodePrefix(productCode)}-${String(s).padStart(3, "0")}`;
}

const UNIT_CODE_RE = /^[A-Z0-9]{2,20}-\d{3,}$/;

export function normalizeUnitCode(raw: string): string {
  return String(raw || "").trim().toUpperCase();
}

export function isValidUnitCode(raw: string): boolean {
  return UNIT_CODE_RE.test(normalizeUnitCode(raw));
}

export function registrationUrl(origin: string, code: string): string {
  const base = String(origin || "").replace(/\/+$/, "");
  return `${base}/register/${encodeURIComponent(normalizeUnitCode(code))}`;
}

export type RegistrationInput = {
  code: string;
  customerId: string;
  fullName: string;
  purchaseDate?: string | null;
};

/** Returns a list of human-readable validation errors (empty = valid). */
export function validateRegistrationInput(
  input: RegistrationInput,
  today: Date = new Date()
): string[] {
  const errors: string[] = [];
  if (!isValidUnitCode(input.code)) {
    errors.push("This QR code does not look like a valid ElAre product code.");
  }
  const customerId = String(input.customerId || "").trim();
  if (customerId.length < 3 || customerId.length > 40) {
    errors.push("Please enter your Customer ID.");
  }
  const name = String(input.fullName || "").trim();
  if (name.length < 2 || name.split(/\s+/).length < 1) {
    errors.push("Please enter your full name.");
  }
  if (input.purchaseDate) {
    const d = new Date(input.purchaseDate);
    if (Number.isNaN(d.getTime())) {
      errors.push("Purchase date is not a valid date.");
    } else if (d.getTime() > today.getTime() + 24 * 60 * 60 * 1000) {
      errors.push("Purchase date cannot be in the future.");
    }
  }
  return errors;
}

export function normalizeName(name: string): string {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export type EarlyAccessWindow = {
  isEnabled: boolean;
  startsAt: string; // ISO
  endsAt: string; // ISO
  eligibleTiers: string[];
  discountPercent: number;
  /** Hours before startsAt that Premier members get in (priority window). */
  premierPriorityHours?: number | null;
};

export type EarlyAccessDecision = {
  allowed: boolean;
  reason: string;
  discountPercent: number;
};

/**
 * Backend early-access rule, shared by the API route and tests.
 * Premier priority: if premierPriorityHours > 0, Premier members may buy
 * that many hours before startsAt even if the window has not opened.
 */
export function evaluateEarlyAccess(
  window_: EarlyAccessWindow,
  tier: MembershipTier,
  now: Date = new Date()
): EarlyAccessDecision {
  const discount = Math.min(
    90,
    Math.max(0, Number(window_.discountPercent) || 0)
  );
  const deny = (reason: string): EarlyAccessDecision => ({
    allowed: false,
    reason,
    discountPercent: 0,
  });
  if (!window_.isEnabled) return deny("Early access is not enabled.");
  const tiers = (window_.eligibleTiers || []).map((t) =>
    String(t).toLowerCase()
  );
  if (!tiers.includes(tier)) {
    return deny(`Early access is not available for ${TIER_LABELS[tier]}s.`);
  }
  const start = new Date(window_.startsAt).getTime();
  const end = new Date(window_.endsAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return deny("Early access dates are not configured correctly.");
  }
  const t = now.getTime();
  if (t > end) return deny("This early access window has ended.");
  if (t < start) {
    const priorityHours = Number(window_.premierPriorityHours) || 0;
    if (
      tier === "premier" &&
      priorityHours > 0 &&
      t >= start - priorityHours * 60 * 60 * 1000
    ) {
      return {
        allowed: true,
        reason: "Premier priority access.",
        discountPercent: discount,
      };
    }
    return deny("This early access window has not started yet.");
  }
  return { allowed: true, reason: "Early access is open.", discountPercent: discount };
}

export function discountedPrice(price: number, discountPercent: number): number {
  const p = Math.max(0, Number(price) || 0);
  const d = Math.min(90, Math.max(0, Number(discountPercent) || 0));
  return Math.round(p * (1 - d / 100));
}

export function slugify(value: string): string {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
