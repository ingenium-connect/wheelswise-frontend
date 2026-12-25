import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Hourglass,
  ShieldOff,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PolicyState } from "@/utilities/policy-status";

const BADGES = {
  active: {
    label: "Insured",
    icon: CheckCircle2,
    className: "text-emerald-700 bg-emerald-50 border-emerald-200",
    bar: "bg-emerald-500",
  },
  expired: {
    label: "Cover expired",
    icon: AlertTriangle,
    className: "text-red-700 bg-red-50 border-red-200",
    bar: "bg-red-500",
  },
  cancelled: {
    label: "Cover cancelled",
    icon: XCircle,
    className: "text-gray-600 bg-gray-100 border-gray-200",
    bar: "bg-gray-300",
  },
  "pending-payment": {
    label: "Payment pending",
    icon: Hourglass,
    className: "text-blue-700 bg-blue-50 border-blue-200",
    bar: "bg-blue-400",
  },
  pending: {
    label: "Cover pending",
    icon: Clock,
    className: "text-amber-700 bg-amber-50 border-amber-200",
    bar: "bg-amber-400",
  },
  none: {
    label: "Uninsured",
    icon: ShieldOff,
    className: "text-amber-700 bg-amber-50 border-amber-200",
    bar: "bg-amber-400",
  },
} as const;

type Props = {
  // null when the vehicle has no policy at all.
  state: PolicyState | null;
  size?: "sm" | "md";
};

export function CoverStatusBadge({ state, size = "sm" }: Props) {
  const badge = BADGES[state ?? "none"];
  const Icon = badge.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium border rounded-full shrink-0",
        size === "md"
          ? "gap-1.5 text-sm px-3 py-1.5"
          : "gap-1 text-xs px-2.5 py-1",
        badge.className,
      )}
    >
      <Icon className={size === "md" ? "w-4 h-4" : "w-3.5 h-3.5"} />
      {badge.label}
    </span>
  );
}

// Colour for the thin status strip along the top of a vehicle card.
export function coverStatusBarClass(state: PolicyState | null) {
  return BADGES[state ?? "none"].bar;
}
