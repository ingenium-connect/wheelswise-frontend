"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  Car,
  ClipboardCheck,
  IdCard,
  Info,
  Plus,
  ShieldCheck,
  ShieldPlus,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import LinkExternalPolicyDialog from "@/components/dashboard/LinkExternalPolicyDialog";
import { cn } from "@/lib/utils";
import { axiosAuthClient } from "@/utilities/axios-client";
import { CAR_CALENDAR_ENDPOINT } from "@/utilities/endpoints";
import {
  CalendarGap,
  CalendarItem,
  CalendarItemStatus,
  CarCalendar as CarCalendarData,
  formatDay,
  formatKm,
  groupByStatus,
  relativeDue,
  vehiclePage,
} from "@/utilities/car-calendar";

const PROFILE_TAB = "/dashboard?tab=profile";

/** The colours of each status: its marker, icon tile and the words of when. */
const STATUS_STYLES: Record<
  CalendarItemStatus,
  { dot: string; tile: string; when: string }
> = {
  OVERDUE: {
    dot: "bg-red-500",
    tile: "bg-red-50 text-red-600",
    when: "text-red-700",
  },
  DUE_SOON: {
    dot: "bg-amber-500",
    tile: "bg-amber-50 text-amber-600",
    when: "text-amber-700",
  },
  UPCOMING: {
    dot: "bg-slate-400",
    tile: "bg-[#f0f6f9] text-primary",
    when: "text-muted-foreground",
  },
};

type Described = {
  icon: LucideIcon;
  title: string;
  detail?: string;
  action?: { label: string; href: string };
};

/** What an item says, and what the customer can do about it. */
function describe(item: CalendarItem): Described {
  const overdue = item.status === "OVERDUE";
  const plate = item.registration_number ?? "";

  switch (item.kind) {
    case "POLICY_ENDS":
      return {
        icon: ShieldCheck,
        title: overdue ? "Cover ended" : "Cover ends",
        detail: item.product_name,
        action: item.policy_id
          ? {
              label: "View policy",
              href: `/dashboard/policy/${encodeURIComponent(item.policy_id)}`,
            }
          : undefined,
      };
    case "COVER_ELSEWHERE_ENDS":
      return {
        icon: ShieldPlus,
        title: `Cover with ${item.insurer || "your insurer"} ${overdue ? "ended" : "ends"}`,
        detail: overdue
          ? "Get it covered again with us, from today."
          : "Get your next cover with us, ready to start the day after.",
        action: plate
          ? { label: "Get covered", href: vehiclePage(plate) }
          : undefined,
      };
    case "SERVICE_DUE": {
      const estimated = item.date_estimated || item.km_estimated;
      return {
        icon: Wrench,
        title: overdue ? "Service overdue" : "Service due",
        detail: [
          item.due_at_km
            ? `Or at ${formatKm(item.due_at_km)}, whichever comes first.`
            : "",
          estimated ? "Estimated from the last service." : "",
        ]
          .filter(Boolean)
          .join(" "),
        action: plate
          ? { label: "Log service", href: vehiclePage(plate, true) }
          : undefined,
      };
    }
    case "DOCUMENT_EXPIRES":
      switch (item.document_type) {
        case "DRIVING_LICENSE":
          return {
            icon: IdCard,
            title: overdue
              ? "Driving licence expired"
              : "Driving licence expires",
            detail: "Upload the renewed licence to keep this reminder right.",
            action: { label: "Update", href: PROFILE_TAB },
          };
        case "PSV_BADGE":
          return {
            icon: BadgeCheck,
            title: overdue ? "PSV badge expired" : "PSV badge expires",
            detail: "Upload the renewed badge to keep this reminder right.",
            action: { label: "Update", href: PROFILE_TAB },
          };
        default:
          return {
            icon: ClipboardCheck,
            title: overdue ? "Inspection overdue" : "Inspection due",
            detail: "Book the vehicle in at an inspection centre.",
          };
      }
  }
}

function ItemRow({ item }: { item: CalendarItem }) {
  const { icon: Icon, title, detail, action } = describe(item);
  const style = STATUS_STYLES[item.status];
  const plate = item.registration_number;

  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-xl border border-[#d7e8ee] bg-white p-4">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            style.tile,
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-semibold text-[#1e3a5f]">{title}</p>
            {plate && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#d7e8ee] bg-[#f0f6f9] px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#1e3a5f]">
                <Car className="size-3" aria-hidden />
                {plate}
              </span>
            )}
          </div>
          <p className="text-sm text-[#1e3a5f]">
            {formatDay(item.due_on)}{" "}
            <span className={cn("font-medium", style.when)}>
              · {relativeDue(item.days_left)}
            </span>
          </p>
          {detail && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {detail}
            </p>
          )}
        </div>
      </div>
      {action && (
        <Button
          asChild
          size="sm"
          variant={item.status === "UPCOMING" ? "outline" : "default"}
          className={cn(
            "w-full sm:w-auto shrink-0",
            item.status !== "UPCOMING" && "text-white",
          )}
        >
          <Link
            href={action.href}
            aria-label={plate ? `${action.label} for ${plate}` : action.label}
          >
            {action.label}
          </Link>
        </Button>
      )}
    </li>
  );
}

/** A thing the calendar cannot know yet, and the way to add it. */
function GapRow({ gap }: { gap: CalendarGap }) {
  const plate = gap.registration_number ?? "";
  const button = (label: string) => (
    <Button
      size="sm"
      variant="outline"
      className="w-full sm:w-auto shrink-0 gap-1.5"
    >
      <Plus className="size-3.5" aria-hidden />
      {label}
    </Button>
  );

  let title: string;
  let detail: string;
  let action: React.ReactNode;

  switch (gap.kind) {
    case "NO_COVER_ON_RECORD":
      title = `Add the cover ${plate} has now`;
      detail = "We'll remind you before it ends.";
      action = (
        <LinkExternalPolicyDialog
          defaultRegistrationNumber={plate}
          trigger={button("Add cover")}
        />
      );
      break;
    case "NO_SERVICE_RECORD":
      title = `Log the last service for ${plate}`;
      detail = "We'll work out when the next one is due.";
      action = (
        <Button
          asChild
          size="sm"
          variant="outline"
          className="w-full sm:w-auto shrink-0 gap-1.5"
        >
          <Link
            href={vehiclePage(plate, true)}
            aria-label={`Log a service for ${plate}`}
          >
            <Plus className="size-3.5" aria-hidden />
            Log service
          </Link>
        </Button>
      );
      break;
    case "NO_DRIVING_LICENCE":
      title = "Add your driving licence";
      detail = "We'll remind you before it expires.";
      action = (
        <Button
          asChild
          size="sm"
          variant="outline"
          className="w-full sm:w-auto shrink-0 gap-1.5"
        >
          <Link href={PROFILE_TAB}>
            <Plus className="size-3.5" aria-hidden />
            Add licence
          </Link>
        </Button>
      );
      break;
    default:
      return null;
  }

  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-dashed border-[#c7dce4] bg-[#f8fbfc] p-4">
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-medium text-[#1e3a5f]">{title}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      {action}
    </li>
  );
}

function CalendarSkeleton() {
  return (
    <ul className="space-y-3" aria-hidden>
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="flex items-center gap-3 rounded-xl border border-[#d7e8ee] p-4"
        >
          <Skeleton className="size-10 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="hidden sm:block h-8 w-24 rounded-md" />
        </li>
      ))}
    </ul>
  );
}

type Props = {
  /** How many cars the customer has, or null when that couldn't be loaded. */
  vehicleCount: number | null;
};

/**
 * Coming up: what the customer's cars need next, by how soon. Each item says when,
 * and leads to where it can be done. Below it, what the calendar can't know yet,
 * and how to add it.
 */
export function CarCalendar({ vehicleCount }: Props) {
  const [calendar, setCalendar] = useState<CarCalendarData | null>(null);
  const [status, setStatus] = useState<"loading" | "failed" | "ready">(
    "loading",
  );

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await axiosAuthClient.get<CarCalendarData>(
        CAR_CALENDAR_ENDPOINT,
      );
      setCalendar(res.data);
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const items = calendar?.items ?? [];
  const gaps = calendar?.gaps ?? [];
  const groups = groupByStatus(items);
  const needsAttention = items.filter(
    (item) => item.status !== "UPCOMING",
  ).length;
  const noCars = vehicleCount === 0;

  return (
    <section aria-labelledby="coming-up-title">
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <h3
          id="coming-up-title"
          className="text-sm font-semibold text-[#1e3a5f]"
        >
          Coming Up
        </h3>
        {status === "ready" && needsAttention > 0 && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
            {needsAttention} need{needsAttention === 1 ? "s" : ""} attention
          </span>
        )}
      </div>

      <div className="rounded-xl border border-[#d7e8ee] bg-white p-4 sm:p-6 space-y-6">
        {status === "loading" && <CalendarSkeleton />}

        {status === "failed" && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#1e3a5f]/80">
            <Info className="size-4 shrink-0 text-primary" aria-hidden />
            We couldn&apos;t load what&apos;s coming up just now.
            <button
              type="button"
              onClick={() => void load()}
              className="font-semibold text-primary underline underline-offset-2 rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ready" && (
          <>
            {groups.length === 0 && (
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CalendarCheck className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1e3a5f]">
                    {noCars ? "Nothing to track yet" : "All clear"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {noCars
                      ? "Add a car and we'll keep track of its cover, services and documents."
                      : "Nothing needs doing for your cars right now."}
                  </p>
                </div>
                {noCars && (
                  <Button asChild size="sm" className="ml-auto text-white">
                    <Link href="/dashboard/add-vehicle">Add a car</Link>
                  </Button>
                )}
              </div>
            )}

            {groups.map((group) => (
              <div key={group.status} className="space-y-3">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1e3a5f]/70">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      STATUS_STYLES[group.status].dot,
                    )}
                    aria-hidden
                  />
                  {group.title}
                </p>
                <ul className="space-y-3">
                  {group.items.map((item) => (
                    <ItemRow
                      key={`${item.kind}-${item.document_type ?? ""}-${item.vehicle_id ?? ""}-${item.due_on}`}
                      item={item}
                    />
                  ))}
                </ul>
              </div>
            ))}

            {gaps.length > 0 && (
              <div className="space-y-3">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#1e3a5f]/70">
                  <CalendarClock
                    className="size-3.5 text-primary"
                    aria-hidden
                  />
                  Get more out of your calendar
                </p>
                <ul className="space-y-3">
                  {gaps.map((gap) => (
                    <GapRow
                      key={`${gap.kind}-${gap.vehicle_id ?? ""}`}
                      gap={gap}
                    />
                  ))}
                </ul>
              </div>
            )}

            {calendar?.incomplete && (
              <p className="flex items-start gap-2 text-xs text-muted-foreground">
                <Info
                  className="mt-0.5 size-3.5 shrink-0 text-primary"
                  aria-hidden
                />
                Some dates couldn&apos;t be loaded just now, so this list may be
                missing something.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
