"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BOOK_AHEAD_DAYS,
  canBookNow,
  CoverEndReminder,
  CoverInTheWay,
  formatDay,
  remindBeforeCoverEnds,
  shiftDay,
} from "@/utilities/insured-elsewhere";

type ReminderState =
  | { status: "idle" }
  | { status: "saving" }
  | { status: "saved"; reminder: CoverEndReminder }
  | { status: "not-insured"; message: string }
  | { status: "failed"; message: string };

type Props = {
  registration: string;
  cover: CoverInTheWay;
  /** Moves the start date to the first day the new cover can start. */
  onStartThen: (day: string) => void;
};

/**
 * What the payment summary shows when the start date picked overlaps a cover the
 * car already has. Rather than a dead end, it says who covers the car until when,
 * and offers the two ways on: start the day after that cover ends, or be texted
 * before it does.
 */
export function InsuredElsewhere({ registration, cover, onStartThen }: Props) {
  const [reminder, setReminder] = useState<ReminderState>({ status: "idle" });

  const bookable = canBookNow(cover.availableFrom);
  const bookingOpens = shiftDay(cover.availableFrom, -BOOK_AHEAD_DAYS);

  const remind = async () => {
    setReminder({ status: "saving" });
    try {
      const outcome = await remindBeforeCoverEnds(registration);
      setReminder(
        outcome.kind === "saved"
          ? { status: "saved", reminder: outcome.reminder }
          : { status: "not-insured", message: outcome.message },
      );
    } catch {
      // The backend's reason for a failure here is about its own workings, not
      // anything the customer can change, so they are asked to try again.
      setReminder({
        status: "failed",
        message: "We couldn't set your reminder. Please try again.",
      });
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-5 space-y-4"
    >
      <div className="flex gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100">
          <ShieldAlert className="size-5 text-amber-700" aria-hidden />
        </span>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-amber-900">
            {registration ? `${registration} is` : "This car is"} already
            insured
          </p>
          <p className="text-sm text-amber-800 leading-relaxed">
            Its cover with <strong>{cover.insurer}</strong> runs until{" "}
            <strong>{formatDay(cover.coverEndsOn)}</strong>. A car can only have
            one cover at a time, so yours can start from{" "}
            <strong>{formatDay(cover.availableFrom)}</strong>.
          </p>
        </div>
      </div>

      {reminder.status === "saved" ? (
        <div className="flex gap-3 rounded-lg border border-emerald-200 bg-white p-3.5">
          <CheckCircle2
            className="size-5 shrink-0 text-emerald-600"
            aria-hidden
          />
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#1e3a5f]">Reminder set</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We&apos;ll text you on{" "}
              <strong className="text-[#1e3a5f]">
                {formatDay(reminder.reminder.remind_on)}
              </strong>
              , so you can book this cover to start on{" "}
              {formatDay(reminder.reminder.available_from, false)}, the day
              after your {cover.insurer} cover ends.
            </p>
            <Link
              href="/dashboard"
              className="inline-block text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 rounded-sm"
            >
              Go to my dashboard
            </Link>
          </div>
        </div>
      ) : reminder.status === "not-insured" ? (
        <div className="flex gap-3 rounded-lg border border-blue-200 bg-white p-3.5">
          <CalendarCheck
            className="size-5 shrink-0 text-blue-600"
            aria-hidden
          />
          <p className="text-sm text-[#1e3a5f] leading-relaxed">
            {reminder.message}
          </p>
        </div>
      ) : (
        <>
          {!bookable && (
            <p className="text-xs text-amber-800 leading-relaxed">
              That&apos;s more than {BOOK_AHEAD_DAYS} days away, so rather than
              pay now, we can text you on {formatDay(bookingOpens, false)} to
              book it.
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            {bookable && (
              <Button
                type="button"
                className="sm:flex-1 text-white"
                onClick={() => onStartThen(cover.availableFrom)}
              >
                <CalendarCheck aria-hidden />
                Start my cover on {formatDay(cover.availableFrom, false)}
              </Button>
            )}
            <Button
              type="button"
              variant={bookable ? "outline" : "default"}
              className={bookable ? "sm:flex-1" : "sm:flex-1 text-white"}
              onClick={remind}
              disabled={reminder.status === "saving"}
            >
              {reminder.status === "saving" ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden />
                  Setting your reminder…
                </>
              ) : (
                <>
                  <BellRing aria-hidden />
                  Remind me before it ends
                </>
              )}
            </Button>
          </div>

          {reminder.status === "failed" && (
            <p className="flex items-center gap-1.5 text-xs text-red-700">
              <AlertCircle className="size-3.5 shrink-0" aria-hidden />
              {reminder.message}
            </p>
          )}
        </>
      )}
    </div>
  );
}
