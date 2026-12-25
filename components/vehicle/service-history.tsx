"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  CalendarClock,
  Camera,
  History,
  Info,
  Loader2,
  MoreHorizontal,
  Plus,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { AddServiceRecordDialog } from "@/components/vehicle/add-service-record-dialog";
import { axiosAuthClient } from "@/utilities/axios-client";
import {
  vehicleServiceRecordsEndpoint,
  voidServiceRecordEndpoint,
} from "@/utilities/endpoints";
import {
  formatKm,
  formatServiceDate,
  isNotFound,
  serviceRecordError,
  sortServiceRecords,
} from "@/utilities/service-records";
import { cn } from "@/lib/utils";
import type {
  NextService,
  ServiceHistory as ServiceHistoryResponse,
  ServiceRecord,
} from "@/types/data";

// A service day is a day in Nairobi, so it is compared there wherever the browser is.
const NAIROBI = "Africa/Nairobi";

// The services shown before "Show all", so a long history doesn't push the policy
// details down the page.
const PREVIEW_COUNT = 3;

/**
 * A vehicle's service history: what was replaced at each service, the most recent
 * first. Records can't be edited, so they're added through a review step, and a
 * wrong one is voided. A service a garage recorded, which the owner verified with a
 * code, can't be voided, so it has no menu.
 *
 * The backend answers 404 for a vehicle that isn't the customer's, and nothing is
 * drawn for it.
 */
export function ServiceHistory({
  vehicleId,
  yearOfManufacture,
}: {
  vehicleId: string;
  yearOfManufacture?: number;
}) {
  const [records, setRecords] = useState<ServiceRecord[]>([]);
  // When the next service is due, as the backend works it out from the latest record.
  const [nextService, setNextService] = useState<NextService | null>(null);
  const [status, setStatus] = useState<
    "loading" | "failed" | "ready" | "hidden"
  >("loading");
  const [showAll, setShowAll] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  // Kept apart from the dialog's open state, so the dialog still reads its record
  // while it animates closed.
  const [voidTarget, setVoidTarget] = useState<ServiceRecord | null>(null);
  const [voidOpen, setVoidOpen] = useState(false);
  // Where focus goes when the void dialog closes: back to the menu it was opened from,
  // or to Add record once that record has gone.
  const voidOpenedFrom = useRef<HTMLElement | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await axiosAuthClient.get<ServiceHistoryResponse>(
        vehicleServiceRecordsEndpoint(vehicleId),
      );
      setRecords(res.data.service_records ?? []);
      setNextService(res.data.next_service ?? null);
      setStatus("ready");
    } catch (err) {
      setStatus(isNotFound(err) ? "hidden" : "failed");
    }
  }, [vehicleId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Saving or voiding a record can move the next service, which the backend works
  // out, so it is read again without redrawing the history.
  const refreshNextService = useCallback(async () => {
    try {
      const res = await axiosAuthClient.get<ServiceHistoryResponse>(
        vehicleServiceRecordsEndpoint(vehicleId),
      );
      setNextService(res.data.next_service ?? null);
    } catch {
      // Keep the one shown; the next load corrects it.
    }
  }, [vehicleId]);

  // The car calendar links here with ?log_service=1 to log a service, so the form
  // opens once the history is in. The parameter is then dropped, so a reload or a
  // back button doesn't open it again.
  const askedToLog = useRef(false);
  useEffect(() => {
    if (status !== "ready" || askedToLog.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("log_service") !== "1") return;
    askedToLog.current = true;
    params.delete("log_service");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
    document
      .getElementById("service-history")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    setAddOpen(true);
  }, [status]);

  if (status === "hidden") return null;

  function handleSaved(record: ServiceRecord) {
    setRecords((current) =>
      sortServiceRecords([
        record,
        ...current.filter((r) => r.id !== record.id),
      ]),
    );
    void refreshNextService();
  }

  function handleVoided(id: string) {
    setRecords((current) => current.filter((r) => r.id !== id));
    void refreshNextService();
  }

  const visible = showAll ? records : records.slice(0, PREVIEW_COUNT);

  return (
    <section
      id="service-history"
      aria-labelledby="service-history-title"
      className="bg-white rounded-xl border border-[#d7e8ee] overflow-hidden scroll-mt-24"
    >
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-[#d7e8ee]">
        <History className="w-4 h-4 text-primary shrink-0" />
        <h2
          id="service-history-title"
          className="font-semibold text-[#1e3a5f] text-sm"
        >
          Service History
        </h2>
        {/* One dialog for the header button and the empty state's, so saving the
            first record doesn't unmount the dialog it was saved from. */}
        {status === "ready" && (
          <div className="ml-auto">
            <AddServiceRecordDialog
              vehicleId={vehicleId}
              yearOfManufacture={yearOfManufacture}
              records={records}
              onSaved={handleSaved}
              open={addOpen}
              onOpenChange={setAddOpen}
              trigger={
                <Button
                  ref={addButton}
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add record
                </Button>
              }
            />
          </div>
        )}
      </div>

      {status === "ready" && nextService && records.length > 0 && (
        <NextServiceLine
          next={nextService}
          garage={
            records[0].recorded_by_garage
              ? records[0].garage || "The garage"
              : undefined
          }
        />
      )}

      <div className="px-5 py-5">
        {status === "loading" && <HistorySkeleton />}

        {status === "failed" && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#1e3a5f]/70">
            <Info className="w-3.5 h-3.5 shrink-0" />
            We couldn&apos;t load the service history just now.
            <button
              type="button"
              onClick={() => void load()}
              className="font-semibold text-primary underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ready" && records.length === 0 && (
          <Empty className="gap-4 p-2 md:p-4">
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="bg-[#f0f6f9] text-primary border border-[#d7e8ee]"
              >
                <Wrench />
              </EmptyMedia>
              <EmptyTitle className="text-sm font-semibold text-[#1e3a5f]">
                No services recorded yet
              </EmptyTitle>
              <EmptyDescription className="text-xs">
                Record the parts replaced at each service to keep this
                vehicle&apos;s history in one place.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                size="sm"
                className="gap-1.5 text-white"
                onClick={() => setAddOpen(true)}
              >
                <Plus className="w-3.5 h-3.5" />
                Add your last service
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {status === "ready" && records.length > 0 && (
          <>
            <ol className="relative ml-1 border-l border-[#d7e8ee]">
              {visible.map((record) => (
                <ServiceRecordItem
                  key={record.id}
                  record={record}
                  onVoid={(openedFrom) => {
                    voidOpenedFrom.current = openedFrom;
                    setVoidTarget(record);
                    setVoidOpen(true);
                  }}
                />
              ))}
            </ol>

            {records.length > PREVIEW_COUNT && (
              <button
                type="button"
                onClick={() => setShowAll((all) => !all)}
                className="mt-4 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
              >
                {showAll ? "Show fewer" : `Show all ${records.length} services`}
              </button>
            )}
          </>
        )}
      </div>

      <VoidServiceRecordDialog
        vehicleId={vehicleId}
        record={voidTarget}
        open={voidOpen}
        onOpenChange={setVoidOpen}
        onVoided={handleVoided}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const openedFrom = voidOpenedFrom.current;
          (openedFrom?.isConnected ? openedFrom : addButton.current)?.focus();
        }}
      />
    </section>
  );
}

/**
 * When the next service is due, under the history's heading: by a day or at a
 * reading, whichever comes first. Once the day has passed it says so, in amber.
 * It's worked out from the latest service, which `garage` names when a garage
 * recorded it: then the garage, not the owner, left out what was estimated.
 */
function NextServiceLine({
  next,
  garage,
}: {
  next: NextService;
  garage?: string;
}) {
  const dueDay = new Date(next.due_on).toLocaleDateString("en-CA", {
    timeZone: NAIROBI,
  });
  const today = new Date().toLocaleDateString("en-CA", { timeZone: NAIROBI });
  const overdue = dueDay < today;

  let estimate = "";
  if (next.date_estimated && next.km_estimated) {
    estimate = "Estimated as 6 months or 5,000 km after the last service.";
  } else if (next.date_estimated) {
    estimate = "The date is estimated as 6 months after the last service.";
  } else if (next.km_estimated) {
    estimate = "The reading is estimated as 5,000 km after the last service.";
  }

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 px-5 py-3 border-b text-sm",
        overdue
          ? "bg-amber-50 border-amber-200 text-amber-900"
          : "bg-[#f8fbfc] border-[#d7e8ee] text-[#1e3a5f]",
      )}
    >
      <CalendarClock className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="space-y-0.5">
        <p>
          <span className="font-semibold">
            {overdue ? "Service overdue: " : "Next service: "}
          </span>
          {overdue ? "it was due by " : "by "}
          {formatServiceDate(next.due_on)} or at {formatKm(next.due_at_km)},
          whichever comes first.
        </p>
        {estimate && (
          <p className="text-xs text-muted-foreground">
            {garage
              ? `${estimate} ${garage} didn't give ${next.date_estimated && next.km_estimated ? "them" : "it"} when they recorded the service.`
              : `${estimate} Add the garage's figures when you log the next one.`}
          </p>
        )}
      </div>
    </div>
  );
}

function ServiceRecordItem({
  record,
  onVoid,
}: {
  record: ServiceRecord;
  onVoid: (openedFrom: HTMLElement | null) => void;
}) {
  const menuButton = useRef<HTMLButtonElement>(null);
  const date = formatServiceDate(record.service_date);
  const byGarage = record.recorded_by_garage === true;

  return (
    <li className="relative pb-6 pl-5 last:pb-0">
      <span
        aria-hidden
        className="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-primary ring-4 ring-white"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1e3a5f]">{date}</p>
          <p className="mt-0.5 text-xs text-muted-foreground break-words">
            {formatKm(record.odometer_km)}
            {record.garage && !byGarage && <> · {record.garage}</>}
          </p>
          {byGarage && (
            <p className="mt-1.5 inline-flex max-w-full items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <BadgeCheck className="size-3.5 shrink-0" aria-hidden />
              <span className="min-w-0 break-words">
                {record.garage
                  ? `Recorded by ${record.garage}`
                  : "Recorded by the garage"}
              </span>
            </p>
          )}
        </div>
        {/* A service the garage recorded can't be voided, so it has no menu. */}
        {!byGarage && (
          /* Not modal, so the dialog it opens gets the page back once it closes. */
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                ref={menuButton}
                variant="ghost"
                size="icon"
                className="size-7 -mt-1 -mr-1 shrink-0 text-muted-foreground"
                aria-label={`Options for the ${date} service`}
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => onVoid(menuButton.current)}
              >
                Void record
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Parts replaced">
        {record.parts_replaced.map((part) => (
          <li
            key={part}
            className="rounded-full border border-[#d7e8ee] bg-[#f0f6f9] px-2.5 py-0.5 text-xs font-medium text-[#1e3a5f]"
          >
            {part}
          </li>
        ))}
      </ul>

      {record.notes && (
        <p className="mt-2 text-sm leading-relaxed text-[#1e3a5f]/70 whitespace-pre-line break-words">
          {record.notes}
        </p>
      )}
      {record.service_tag_url && (
        <a
          href={record.service_tag_url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Camera className="size-3.5" aria-hidden />
          View service tag
        </a>
      )}
    </li>
  );
}

function VoidServiceRecordDialog({
  vehicleId,
  record,
  open,
  onOpenChange,
  onVoided,
  onCloseAutoFocus,
}: {
  vehicleId: string;
  record: ServiceRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVoided: (id: string) => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const [voiding, setVoiding] = useState(false);

  async function confirm() {
    if (!record || voiding) return;
    setVoiding(true);
    try {
      await axiosAuthClient.post(
        voidServiceRecordEndpoint(vehicleId, record.id),
      );
      toast.success("Service record voided.");
      onVoided(record.id);
      onOpenChange(false);
    } catch (err) {
      // Not found means it's already out of the history, which is what was asked.
      if (isNotFound(err)) {
        onVoided(record.id);
        onOpenChange(false);
        return;
      }
      toast.error(
        serviceRecordError(
          err,
          "Could not void the service record. Please try again.",
        ),
      );
    } finally {
      setVoiding(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!voiding) onOpenChange(next);
      }}
    >
      <DialogContent
        className="sm:max-w-md"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader>
          <DialogTitle>Void this service record?</DialogTitle>
          <DialogDescription>
            {record && (
              <>
                {`The ${formatServiceDate(record.service_date)} service at ` +
                  `${formatKm(record.odometer_km)} will be taken out of this ` +
                  "vehicle's history. This can't be undone. If the record has " +
                  "a mistake, add the service again with the right details."}
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={voiding}
          >
            Keep record
          </Button>
          <Button
            onClick={() => void confirm()}
            disabled={voiding}
            className="gap-1.5 bg-red-600 hover:bg-red-700 text-white"
          >
            {voiding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {voiding ? "Voiding…" : "Void record"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function HistorySkeleton() {
  return (
    <div
      className="space-y-5"
      aria-busy="true"
      aria-label="Loading service history"
    >
      {[0, 1].map((i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-40" />
          <div className="flex gap-1.5">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
