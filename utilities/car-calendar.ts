/**
 * The car calendar: everything the customer's cars need next, on one list. The
 * backend works out what is due and when, in Nairobi days; the app words it.
 */

export type CalendarItemKind =
  | "POLICY_ENDS"
  | "COVER_ELSEWHERE_ENDS"
  | "SERVICE_DUE"
  | "DOCUMENT_EXPIRES";

export type CalendarItemStatus = "OVERDUE" | "DUE_SOON" | "UPCOMING";

export type CalendarItem = {
  kind: CalendarItemKind;
  status: CalendarItemStatus;
  /** YYYY-MM-DD */
  due_on: string;
  /** Days from the calendar's today, negative once the day has passed. */
  days_left: number;
  vehicle_id?: string;
  registration_number?: string;
  policy_id?: string;
  product_name?: string;
  insurer?: string;
  document_type?: "DRIVING_LICENSE" | "PSV_BADGE" | "VEHICLE_INSPECTION";
  due_at_km?: number;
  date_estimated?: boolean;
  km_estimated?: boolean;
};

export type CalendarGapKind =
  | "NO_SERVICE_RECORD"
  | "NO_COVER_ON_RECORD"
  | "NO_DRIVING_LICENCE";

export type CalendarGap = {
  kind: CalendarGapKind;
  vehicle_id?: string;
  registration_number?: string;
};

export type CarCalendar = {
  /** YYYY-MM-DD, the Nairobi day the calendar was worked out on. */
  today: string;
  items: CalendarItem[];
  gaps: CalendarGap[];
  /** Some records could not be read, so items may be missing. */
  incomplete?: boolean;
};

/** A YYYY-MM-DD day as a customer reads it: "Sat, 9 Jan 2027". */
export function formatDay(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  if (isNaN(date.getTime())) return day;
  return date.toLocaleDateString("en-KE", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** How far off a day is, as a customer says it: "in 12 days", "3 days ago". */
export function relativeDue(daysLeft: number) {
  const days = Math.abs(daysLeft);
  if (daysLeft === 0) return "today";
  if (daysLeft === 1) return "tomorrow";
  if (daysLeft === -1) return "yesterday";

  let span = `${days} days`;
  if (days >= 365) span = "over a year";
  else if (days > 45) span = `about ${Math.round(days / 30.4)} months`;

  return daysLeft > 0 ? `in ${span}` : `${span} ago`;
}

/** A reading in kilometres: "89,500 km". */
export function formatKm(km: number) {
  return `${km.toLocaleString("en-KE")} km`;
}

export type CalendarGroup = {
  status: CalendarItemStatus;
  title: string;
  items: CalendarItem[];
};

const GROUP_TITLES: Record<CalendarItemStatus, string> = {
  OVERDUE: "Overdue",
  DUE_SOON: "Next 30 days",
  UPCOMING: "Later",
};

/** The items by how near they are, the most pressing group first. */
export function groupByStatus(items: CalendarItem[]): CalendarGroup[] {
  return (["OVERDUE", "DUE_SOON", "UPCOMING"] as const)
    .map((status) => ({
      status,
      title: GROUP_TITLES[status],
      items: items.filter((item) => item.status === status),
    }))
    .filter((group) => group.items.length > 0);
}

/** The vehicle page, where a car's cover and service history are. */
export function vehiclePage(registration: string, logService = false) {
  const path = `/dashboard/vehicle/${encodeURIComponent(registration)}`;
  return logService ? `${path}?log_service=1` : path;
}
