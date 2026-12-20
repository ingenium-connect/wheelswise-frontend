/**
 * When each part of the terms page was last updated, as YYYY-MM-DD. The page shows
 * these, so change a date here when its part of the page changes.
 */
export const LEGAL_UPDATED = {
  privacyPolicy: "2026-04-21",
  generalDisclaimer: "2026-04-21",
  cookiesPolicy: "2026-04-18",
} as const;

/**
 * The version of the terms a customer accepts when they create an account: the
 * date the terms page last changed. Sign-up sends it, and the backend keeps it on
 * the account, so it always names the terms the customer was shown.
 */
export const TERMS_VERSION = Object.values(LEGAL_UPDATED).sort().at(-1)!;
