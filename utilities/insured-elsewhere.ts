import { isAxiosError } from "axios";
import { axiosAuthClient } from "@/utilities/axios-client";
import { COVER_END_REMINDER_ENDPOINT } from "@/utilities/endpoints";

/**
 * A car carries one cover at a time. When the start date picked overlaps a cover
 * the car already has, the customer is told who covers it until when, and is
 * offered the first day their cover can start, or a reminder before the other
 * cover ends.
 */

/** A cover DMVIC holds for the car, as the double-insurance check lists it. */
export type ExistingCover = {
  cover_end_date: string;
  /** The day it ends, YYYY-MM-DD. Left out by backends older than the field. */
  cover_ends_on?: string;
  insurance_certificate_no: string;
  member_company_name: string;
  registration_number: string;
  chassis_number: string;
};

/** The double-insurance check's answer, as far as the app reads it. */
export type DoubleInsuranceResult = {
  success?: boolean;
  callback_obj?: { double_insurance?: ExistingCover[] };
  /** The first day a new cover can start, YYYY-MM-DD. */
  available_from?: string;
};

/** The cover in the way, and the first day a new cover can start. */
export type CoverInTheWay = {
  insurer: string;
  coverEndsOn: string;
  availableFrom: string;
};

/** A reminder the customer asked for, as the backend answers it. */
export type CoverEndReminder = {
  vehicle_registration_number: string;
  insurer: string;
  cover_ends_on: string;
  available_from: string;
  remind_on: string;
  sent: boolean;
};

/**
 * How far ahead of its start a cover is offered for booking. A cover is paid for
 * when it is bought, so a customer whose current cover runs longer than this is
 * offered a reminder instead, which the backend sends on the first day this allows.
 */
export const BOOK_AHEAD_DAYS = 14;

// The days here are Nairobi's, whichever time zone the browser is in.
const NAIROBI = "Africa/Nairobi";

/** Today in Nairobi, as YYYY-MM-DD. */
export function nairobiTodayIso() {
  return new Date().toLocaleDateString("en-CA", { timeZone: NAIROBI });
}

/** A YYYY-MM-DD day moved by a number of days. */
export function shiftDay(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** How many days from one YYYY-MM-DD day to another. */
export function daysBetween(from: string, to: string) {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000,
  );
}

/** A YYYY-MM-DD day as a customer reads it: "Sat, 13 Mar 2027". */
export function formatDay(day: string, withWeekday = true) {
  const date = new Date(`${day}T00:00:00Z`);
  if (isNaN(date.getTime())) return day;
  return date.toLocaleDateString("en-KE", {
    weekday: withWeekday ? "short" : undefined,
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The cover that stands in the way of a cover starting on `start`, or null when
 * none does. The backend gives the first day a new cover can start; a cover found
 * that ends before `start` is no obstacle. Without that day, from a backend older
 * than it, every cover found is in the way, as the app always treated it.
 */
export function coverInTheWay(
  result: DoubleInsuranceResult,
  start: string,
): CoverInTheWay | null | "unknown" {
  const covers = result.callback_obj?.double_insurance ?? [];
  if (!result.success || covers.length === 0) return null;

  const availableFrom = result.available_from;
  if (!availableFrom) return "unknown";
  if (availableFrom <= start) return null;

  // The cover named is the one that ends last, the day before availableFrom.
  const coverEndsOn = shiftDay(availableFrom, -1);
  const last =
    covers.find((cover) => cover.cover_ends_on === coverEndsOn) ??
    covers[covers.length - 1];

  return {
    insurer: last.member_company_name?.trim() || "another insurer",
    coverEndsOn,
    availableFrom,
  };
}

/** Whether a cover starting on `day` can be booked today. */
export function canBookNow(day: string, today = nairobiTodayIso()) {
  return daysBetween(today, day) <= BOOK_AHEAD_DAYS;
}

export type ReminderOutcome =
  | { kind: "saved"; reminder: CoverEndReminder }
  | { kind: "not-insured"; message: string };

/**
 * Asks for an SMS before the car's cover ends. The backend reads the end date from
 * DMVIC itself. A car it finds no cover for is no error: it can be insured now.
 */
export async function remindBeforeCoverEnds(
  registration: string,
): Promise<ReminderOutcome> {
  try {
    const res = await axiosAuthClient.post<CoverEndReminder>(
      COVER_END_REMINDER_ENDPOINT,
      { vehicle_registration_number: registration },
    );
    return { kind: "saved", reminder: res.data };
  } catch (err) {
    if (
      isAxiosError(err) &&
      err.response?.status === 422 &&
      err.response.data?.code === "NOT_INSURED_ELSEWHERE"
    ) {
      return {
        kind: "not-insured",
        message:
          err.response.data?.error ??
          "This car has no other cover now, so it can be insured today.",
      };
    }
    throw err;
  }
}
