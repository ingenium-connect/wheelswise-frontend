import type { InsurancePolicy } from "@/types/data";

export type PolicyState =
  | "active"
  | "expired"
  | "cancelled"
  | "pending-payment"
  | "pending";

export type PolicyStatus = {
  state: PolicyState;
  daysRemaining: number | null;
  isExpired: boolean;
  isExpiringSoon: boolean;
};

type PolicyFields = Pick<
  InsurancePolicy,
  | "is_cancelled"
  | "is_paid"
  | "is_active"
  | "end_date"
  | "remaining_days_to_expiry"
>;

// A policy counts as "expiring soon" from this many days before it ends.
export const EXPIRING_SOON_DAYS = 14;

const DAY_MS = 1000 * 3600 * 24;

// Days of cover left. The backend's own count wins; the end date is only used
// when it is missing. Cover runs through the end date, so 0 means today is the
// last covered day and the policy has expired once this goes negative.
function remainingDays(policy: PolicyFields, now: Date): number | null {
  const fromBackend = policy.remaining_days_to_expiry;
  if (typeof fromBackend === "number" && Number.isFinite(fromBackend)) {
    return fromBackend;
  }
  if (!policy.end_date) return null;
  const end = new Date(policy.end_date);
  if (isNaN(end.getTime())) return null;
  end.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - today.getTime()) / DAY_MS);
}

// Where a policy stands today. Every screen reads policy status from here so
// they agree. Note the API returns a vehicle's latest policy as `active_policy`
// even after it lapses or is cancelled, so a policy being there does not mean
// the vehicle is insured.
export function getPolicyStatus(
  policy: PolicyFields,
  now: Date = new Date(),
): PolicyStatus {
  const daysRemaining = remainingDays(policy, now);
  const isExpired = daysRemaining != null && daysRemaining < 0;
  const isExpiringSoon =
    !isExpired && daysRemaining != null && daysRemaining <= EXPIRING_SOON_DAYS;

  const state: PolicyState = policy.is_cancelled
    ? "cancelled"
    : !policy.is_paid
      ? "pending-payment"
      : isExpired
        ? "expired"
        : policy.is_active
          ? "active"
          : "pending";

  return { state, daysRemaining, isExpired, isExpiringSoon };
}

// New cover can be bought or linked when nothing is in force and nothing is
// waiting on the customer (an unpaid or not-yet-active policy should be
// finished instead).
export function canBuyNewCover(state: PolicyState | null): boolean {
  return state === null || state === "expired" || state === "cancelled";
}
