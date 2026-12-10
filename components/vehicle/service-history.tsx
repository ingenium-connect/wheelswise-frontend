"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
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
import type {
  ServiceHistory as ServiceHistoryResponse,
  ServiceRecord,
} from "@/types/data";

// The services shown before "Show all", so a long history doesn't push the policy
// details down the page.
const PREVIEW_COUNT = 3;

/**
 * A vehicle's service history: what was replaced at each service, the most recent
 * first. Records can't be edited, so they're added through a review step, and a
 * wrong one is voided.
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
      setStatus("ready");
    } catch (err) {
      setStatus(isNotFound(err) ? "hidden" : "failed");
    }
  }, [vehicleId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === "hidden") return null;

  function handleSaved(record: ServiceRecord) {
    setRecords((current) =>
      sortServiceRecords([
        record,
        ...current.filter((r) => r.id !== record.id),
      ]),
    );
  }

  function handleVoided(id: string) {
    setRecords((current) => current.filter((r) => r.id !== id));
  }

  const visible = showAll ? records : records.slice(0, PREVIEW_COUNT);

  return (
    <section
      aria-labelledby="service-history-title"
      className="bg-white rounded-xl border border-[#d7e8ee] overflow-hidden"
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

function ServiceRecordItem({
  record,
  onVoid,
}: {
  record: ServiceRecord;
  onVoid: (openedFrom: HTMLElement | null) => void;
}) {
  const menuButton = useRef<HTMLButtonElement>(null);
  const date = formatServiceDate(record.service_date);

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
            {record.garage && <> · {record.garage}</>}
          </p>
        </div>
        {/* Not modal, so the dialog it opens gets the page back once it closes. */}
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
                The {formatServiceDate(record.service_date)} service at{" "}
                {formatKm(record.odometer_km)} will be taken out of this
                vehicle&apos;s history. This can&apos;t be undone. If the record
                has a mistake, add the service again with the right details.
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
