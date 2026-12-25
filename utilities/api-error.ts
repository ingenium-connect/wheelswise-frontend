import { isAxiosError } from "axios";

/**
 * The reason the backend gave for refusing a request, or the fallback when it
 * gave none. The API answers errors as {"error": "..."}; "message" is read too,
 * for the few replies shaped that way.
 *
 * Underwriters that price their own products explain a refusal, such as a car
 * too old for the cover or a combination they do not insure, so it is worth
 * showing their words rather than a generic failure.
 */
export const apiErrorMessage = (err: unknown, fallback: string): string => {
  if (isAxiosError(err)) {
    const data = err.response?.data;
    const reason = data?.error ?? data?.message;
    if (typeof reason === "string" && reason.trim() !== "") return reason;
  }
  return fallback;
};
