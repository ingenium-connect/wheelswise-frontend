import { isAxiosError } from "axios";

/**
 * The code a customer typed to reset their password, kept for the page where
 * they choose the new one. The backend checks the code with the reset itself,
 * and uses it up there, so the code page mustn't send it on its own first. It
 * is kept in this tab's session storage, never in the address.
 */
const KEY = "__password_reset_code__";

type Kept = { nationalId: string; code: string };

export function keepResetCode(nationalId: string, code: string) {
  sessionStorage.setItem(
    KEY,
    JSON.stringify({ nationalId, code } satisfies Kept),
  );
}

/** The code kept for this ID number, or null. */
export function resetCodeFor(nationalId: string): string | null {
  try {
    const kept = JSON.parse(
      sessionStorage.getItem(KEY) ?? "null",
    ) as Kept | null;
    return kept && kept.nationalId === nationalId && kept.code
      ? kept.code
      : null;
  } catch {
    return null;
  }
}

export function forgetResetCode() {
  sessionStorage.removeItem(KEY);
}

/** Whether the backend refused a reset for its code: wrong, used or expired. */
export function isResetCodeError(err: unknown): boolean {
  if (!isAxiosError(err) || err.response?.status !== 400) return false;
  const message = String(
    err.response.data?.error ?? err.response.data?.message ?? "",
  );
  return /code/i.test(message);
}
