import { isAxiosError } from "axios";
import type { ServiceRecord } from "@/types/data";

/**
 * The limits the backend holds a service record to, so the form can say so before
 * the request does.
 */
export const SERVICE_RECORD_LIMITS = {
  parts: 30,
  partLength: 80,
  garageLength: 100,
  notesLength: 500,
  odometerKm: 10_000_000,
  earliestYear: 1900,
  // How far after a service the next can be put, which catches a typo.
  nextServiceMonths: 24,
  nextServiceKm: 50_000,
} as const;

/** Parts replaced at most services, offered as one-tap picks. */
export const COMMON_PARTS = [
  "Engine oil",
  "Oil filter",
  "Air filter",
  "Fuel filter",
  "Cabin filter",
  "Spark plugs",
  "Brake pads",
  "Brake fluid",
  "Coolant",
  "Battery",
  "Tyres",
  "Wiper blades",
] as const;

// A service date is a day in Nairobi, so it is read there wherever the browser is.
const NAIROBI = "Africa/Nairobi";

export function formatServiceDate(value: string) {
  const date = new Date(value);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: NAIROBI,
  });
}

export function formatKm(km: number) {
  return `${km.toLocaleString("en-KE")} km`;
}

/** The service day as YYYY-MM-DD, the form the backend takes it in. */
function serviceDay(value: string) {
  return new Date(value).toLocaleDateString("en-CA", { timeZone: NAIROBI });
}

/**
 * Today's date in Nairobi, as a local date the calendar can hold. The backend refuses a
 * service after today in Nairobi, which can be a different day from the browser's.
 */
export function nairobiToday() {
  const [year, month, day] = new Date()
    .toLocaleDateString("en-CA", { timeZone: NAIROBI })
    .split("-")
    .map(Number);
  return new Date(year, month - 1, day);
}

/**
 * The order the backend lists records in: the most recent service first and, between
 * services on the same day, the one recorded last.
 */
export function sortServiceRecords(records: ServiceRecord[]) {
  return [...records].sort(
    (a, b) =>
      Date.parse(b.service_date) - Date.parse(a.service_date) ||
      Date.parse(b.date_created) - Date.parse(a.date_created),
  );
}

/**
 * Things worth a second look before a record is saved for good: another service on
 * the same day, or a reading out of step with the services either side of it. They
 * never block saving, since an odometer can be replaced or roll over.
 */
export function serviceRecordWarnings(
  records: ServiceRecord[],
  serviceDate: string,
  odometerKm: number,
) {
  let sameDay: ServiceRecord | undefined;
  // The new reading should sit between these two.
  let highestBefore: ServiceRecord | undefined;
  let lowestAfter: ServiceRecord | undefined;

  for (const record of records) {
    const day = serviceDay(record.service_date);
    if (day === serviceDate) {
      sameDay ??= record;
    } else if (day < serviceDate) {
      if (!highestBefore || record.odometer_km > highestBefore.odometer_km) {
        highestBefore = record;
      }
    } else if (!lowestAfter || record.odometer_km < lowestAfter.odometer_km) {
      lowestAfter = record;
    }
  }

  const warnings: string[] = [];

  if (sameDay) {
    warnings.push(
      `This vehicle already has a service recorded on ${formatServiceDate(sameDay.service_date)}.`,
    );
  }

  if (highestBefore && odometerKm < highestBefore.odometer_km) {
    warnings.push(
      `${formatKm(odometerKm)} is lower than the ${formatKm(highestBefore.odometer_km)} recorded at the ${formatServiceDate(highestBefore.service_date)} service.`,
    );
  }

  if (lowestAfter && odometerKm > lowestAfter.odometer_km) {
    warnings.push(
      `${formatKm(odometerKm)} is higher than the ${formatKm(lowestAfter.odometer_km)} recorded at the later ${formatServiceDate(lowestAfter.service_date)} service.`,
    );
  }

  return warnings;
}

export function isNotFound(err: unknown) {
  return isAxiosError(err) && err.response?.status === 404;
}

/**
 * Why the backend refused a service record, which it words for the customer on a 400,
 * or the fallback for anything else: other errors carry server details nobody should
 * be shown.
 */
export function serviceRecordError(err: unknown, fallback: string) {
  if (!isAxiosError<{ error?: string }>(err) || err.response?.status !== 400) {
    return fallback;
  }

  const reason = err.response.data?.error?.replace(
    /^invalid service record: /,
    "",
  );
  if (!reason) return fallback;

  return `${reason.charAt(0).toUpperCase()}${reason.slice(1)}.`;
}
