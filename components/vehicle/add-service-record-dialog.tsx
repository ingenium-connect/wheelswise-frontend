"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addMonths, addDays, format, parseISO } from "date-fns";
import {
  AlertTriangle,
  CalendarIcon,
  Camera,
  Info,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { axiosAuthClient } from "@/utilities/axios-client";
import {
  FILE_UPLOAD_ENDPOINT,
  vehicleServiceRecordsEndpoint,
} from "@/utilities/endpoints";
import {
  COMMON_PARTS,
  SERVICE_RECORD_LIMITS as LIMITS,
  formatKm,
  nairobiToday,
  serviceRecordError,
  serviceRecordWarnings,
} from "@/utilities/service-records";
import type { CreateServiceRecordPayload, ServiceRecord } from "@/types/data";

const schema = z
  .object({
    service_date: z.date({ message: "Pick the day the vehicle was serviced." }),
    odometer_km: z
      .string()
      .min(1, "Enter the odometer reading.")
      .refine(
        (value) => Number(value) >= 1 && Number(value) <= LIMITS.odometerKm,
        "Enter the reading in kilometres, as shown on the dashboard.",
      ),
    parts_replaced: z
      .array(z.string())
      .min(1, "Add at least one part that was replaced.")
      .max(LIMITS.parts, `A service can list at most ${LIMITS.parts} parts.`),
    garage: z
      .string()
      .trim()
      .max(
        LIMITS.garageLength,
        `Keep the garage name to ${LIMITS.garageLength} characters.`,
      ),
    notes: z
      .string()
      .trim()
      .max(
        LIMITS.notesLength,
        `Keep the notes to ${LIMITS.notesLength} characters.`,
      ),
    // The photo of the service tag the garage left, which stands behind the record.
    service_tag_url: z
      .string()
      .min(1, "Add a photo of the service tag the garage left."),
    // When the garage says the next service is due, from its sticker. Both optional.
    next_service_date: z.string(),
    next_service_km: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.next_service_date && values.service_date) {
      const service = format(values.service_date, "yyyy-MM-dd");
      const latest = format(
        addMonths(values.service_date, LIMITS.nextServiceMonths),
        "yyyy-MM-dd",
      );
      if (values.next_service_date <= service) {
        ctx.addIssue({
          code: "custom",
          path: ["next_service_date"],
          message: "The next service has to be after this one.",
        });
      } else if (values.next_service_date > latest) {
        ctx.addIssue({
          code: "custom",
          path: ["next_service_date"],
          message: `Pick a day within ${LIMITS.nextServiceMonths} months of this service.`,
        });
      }
    }

    const nextKm = Number(values.next_service_km);
    const odometer = Number(values.odometer_km);
    if (values.next_service_km && odometer > 0) {
      if (nextKm <= odometer) {
        ctx.addIssue({
          code: "custom",
          path: ["next_service_km"],
          message: "The next service reading has to be more than this one's.",
        });
      } else if (nextKm > odometer + LIMITS.nextServiceKm) {
        ctx.addIssue({
          code: "custom",
          path: ["next_service_km"],
          message: `That's over ${formatKm(LIMITS.nextServiceKm)} on from this service. Check the reading.`,
        });
      }
    }
  });

type FormValues = z.infer<typeof schema>;

const emptyForm: Partial<FormValues> = {
  service_date: undefined,
  odometer_km: "",
  parts_replaced: [],
  garage: "",
  notes: "",
  service_tag_url: "",
  next_service_date: "",
  next_service_km: "",
};

type Props = {
  vehicleId: string;
  yearOfManufacture?: number;
  /** The history as it stands, which the new service is checked against. */
  records: ServiceRecord[];
  onSaved: (record: ServiceRecord) => void;
  /** Where focus returns when the dialog closes, however it was opened. */
  trigger: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Adds a service to a vehicle's history in two steps: the details, then a review of
 * exactly what will be saved. A record cannot be edited once saved, so the review is
 * where the customer confirms it.
 */
export function AddServiceRecordDialog({
  vehicleId,
  yearOfManufacture,
  records,
  onSaved,
  trigger,
  open,
  onOpenChange,
}: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [review, setReview] = useState<FormValues | null>(null);
  const [part, setPart] = useState("");
  const [saving, setSaving] = useState(false);
  // A ref rather than state, so a second click before the next render cannot send the
  // record twice.
  const savingRef = useRef(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyForm,
  });

  const parts = form.watch("parts_replaced");
  const serviceDate = form.watch("service_date");
  const odometer = Number(form.watch("odometer_km")) || 0;
  const suggestions = COMMON_PARTS.filter(
    (name) => !parts.some((p) => p.toLowerCase() === name.toLowerCase()),
  );

  // Selectable days run from the start of the year the vehicle was made to today.
  const today = nairobiToday();
  const earliest = new Date(
    Math.min(
      Math.max(yearOfManufacture ?? 0, LIMITS.earliestYear),
      today.getFullYear(),
    ),
    0,
    1,
  );

  // A picked or removed part takes its button away, and focus with it, so focus goes
  // back to the parts input.
  function setParts(next: string[]) {
    form.setValue("parts_replaced", next, {
      shouldValidate: form.formState.isSubmitted,
    });
    form.setFocus("parts_replaced");
  }

  function addPart(name: string) {
    const tidy = name.replace(/\s+/g, " ").trim();
    if (!tidy) return;

    const current = form.getValues("parts_replaced");
    if (!current.some((p) => p.toLowerCase() === tidy.toLowerCase())) {
      if (current.length >= LIMITS.parts) {
        form.setError("parts_replaced", {
          message: `A service can list at most ${LIMITS.parts} parts.`,
        });
        return;
      }
      setParts([...current, tidy]);
    }
    setPart("");
  }

  function reset() {
    form.reset(emptyForm);
    setReview(null);
    setPart("");
  }

  function handleOpenChange(next: boolean) {
    if (savingRef.current) return;
    if (!next) reset();
    onOpenChange(next);
  }

  const toReview = form.handleSubmit((values) => setReview(values));

  function handleReview() {
    // A part typed but never added would otherwise be dropped without a word.
    if (part.trim()) addPart(part);
    void toReview();
  }

  async function save() {
    if (!review || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);

    const payload: CreateServiceRecordPayload = {
      service_date: format(review.service_date, "yyyy-MM-dd"),
      odometer_km: Number(review.odometer_km),
      parts_replaced: review.parts_replaced,
      garage: review.garage || undefined,
      notes: review.notes || undefined,
      service_tag_url: review.service_tag_url,
      next_service_date: review.next_service_date || undefined,
      next_service_km: review.next_service_km
        ? Number(review.next_service_km)
        : undefined,
    };

    try {
      const res = await axiosAuthClient.post<ServiceRecord>(
        vehicleServiceRecordsEndpoint(vehicleId),
        payload,
      );
      onSaved(res.data);
      // 200 rather than 201 means the history already held this service, so the
      // record already there came back and nothing new was saved. It may be one a
      // garage recorded, which then says so.
      toast.success(
        res.status === 201
          ? "Service record saved."
          : res.data.recorded_by_garage
            ? `${res.data.garage || "The garage"} already recorded this service. It's in this vehicle's history.`
            : "That service was already in this vehicle's history.",
      );
      onOpenChange(false);
      reset();
    } catch (err) {
      toast.error(
        serviceRecordError(
          err,
          "Could not save the service record. Please try again.",
        ),
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  const warnings = review
    ? serviceRecordWarnings(
        records,
        format(review.service_date, "yyyy-MM-dd"),
        Number(review.odometer_km),
      )
    : [];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
        // A stray click outside would throw away everything typed so far.
        onInteractOutside={(e) => e.preventDefault()}
      >
        {!review ? (
          <>
            <DialogHeader>
              <DialogTitle>Add service record</DialogTitle>
              <DialogDescription>
                Record what was done at this service. You&apos;ll see it all
                once more before it&apos;s saved.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              {/* The schema checks every field and words its own messages, so the
                  browser's date limits only bound the picker, not the submit. */}
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  handleReview();
                }}
                className="space-y-5"
              >
                <FormField
                  control={form.control}
                  name="service_date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Service date</FormLabel>
                      <Popover
                        open={calendarOpen}
                        onOpenChange={setCalendarOpen}
                      >
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              ref={field.ref}
                              type="button"
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !field.value && "text-muted-foreground",
                              )}
                              // The field's label would otherwise name the button
                              // on its own, and the day picked would go unread.
                              aria-label={`Service date: ${
                                field.value
                                  ? format(field.value, "EEEE, d MMMM yyyy")
                                  : "not picked yet"
                              }`}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value
                                ? format(field.value, "EEE, d MMM yyyy")
                                : "Pick the day it was serviced"}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            required
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              setCalendarOpen(false);
                            }}
                            defaultMonth={field.value ?? today}
                            startMonth={earliest}
                            endMonth={today}
                            disabled={[{ before: earliest }, { after: today }]}
                            captionLayout="dropdown"
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="odometer_km"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Odometer reading (km)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="e.g. 84500"
                          // Digits only, so "84,500" pasted in reads as 84500.
                          onChange={(e) =>
                            field.onChange(
                              e.target.value.replace(/\D/g, "").slice(0, 8),
                            )
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        What the dashboard showed at the service.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="parts_replaced"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parts replaced</FormLabel>
                      <div className="flex gap-2">
                        <FormControl>
                          <Input
                            ref={field.ref}
                            value={part}
                            onChange={(e) => setPart(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addPart(part);
                              }
                            }}
                            placeholder="e.g. Oil filter"
                            maxLength={LIMITS.partLength}
                            autoComplete="off"
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          className="gap-1.5 shrink-0"
                          onClick={() => addPart(part)}
                          disabled={!part.trim()}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add
                        </Button>
                      </div>

                      {parts.length > 0 && (
                        <ul
                          className="flex flex-wrap gap-1.5 pt-1"
                          aria-label="Parts added"
                        >
                          {parts.map((name) => (
                            <li
                              key={name}
                              className="inline-flex items-center gap-1 rounded-full border border-[#d7e8ee] bg-[#f0f6f9] py-0.5 pl-2.5 pr-1 text-xs font-medium text-[#1e3a5f]"
                            >
                              {name}
                              <button
                                type="button"
                                onClick={() =>
                                  setParts(parts.filter((p) => p !== name))
                                }
                                aria-label={`Remove ${name}`}
                                className="rounded-full p-0.5 text-[#1e3a5f]/60 hover:bg-[#d7e8ee] hover:text-[#1e3a5f] transition-colors"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}

                      {suggestions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="mr-0.5 text-xs text-muted-foreground">
                            Common:
                          </span>
                          {suggestions.map((name) => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => addPart(name)}
                              className="rounded-full border border-dashed border-[#c5dbe4] px-2.5 py-0.5 text-xs text-[#1e3a5f]/80 hover:border-primary hover:text-primary transition-colors"
                            >
                              + {name}
                            </button>
                          ))}
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="garage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Garage{" "}
                        <span className="font-normal text-muted-foreground">
                          (optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Where it was serviced"
                          maxLength={LIMITS.garageLength}
                          autoComplete="off"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="service_tag_url"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel>Photo of the service tag</FormLabel>
                      <ServiceTagUpload
                        vehicleId={vehicleId}
                        value={field.value}
                        onChange={field.onChange}
                        invalid={!!fieldState.error}
                      />
                      <FormDescription>
                        The sticker or card the garage left, showing this
                        service. It backs up the record.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-2">
                  <p className="text-sm font-medium text-[#1e3a5f]">
                    Next service{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-3">
                    <FormField
                      control={form.control}
                      name="next_service_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-normal text-muted-foreground">
                            Due by
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="date"
                              min={
                                serviceDate
                                  ? format(
                                      addDays(serviceDate, 1),
                                      "yyyy-MM-dd",
                                    )
                                  : undefined
                              }
                              max={
                                serviceDate
                                  ? format(
                                      addMonths(
                                        serviceDate,
                                        LIMITS.nextServiceMonths,
                                      ),
                                      "yyyy-MM-dd",
                                    )
                                  : undefined
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="next_service_km"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-normal text-muted-foreground">
                            Or at (km)
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              inputMode="numeric"
                              autoComplete="off"
                              placeholder={
                                odometer > 0
                                  ? `e.g. ${odometer + 5000}`
                                  : "e.g. 89500"
                              }
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value.replace(/\D/g, "").slice(0, 8),
                                )
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    From the sticker the garage left. Leave it blank and
                    we&apos;ll assume 6 months or 5,000 km.
                  </p>
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Notes{" "}
                        <span className="font-normal text-muted-foreground">
                          (optional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={3}
                          placeholder="e.g. Next service due at 89,500 km"
                          maxLength={LIMITS.notesLength}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <p className="flex items-start gap-2 rounded-lg bg-[#f0f6f9] px-3 py-2.5 text-xs text-[#1e3a5f]/80">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  Service records can&apos;t be edited once saved, so
                  you&apos;ll check everything before it&apos;s saved.
                </p>

                <DialogFooter className="gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleOpenChange(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="text-white">
                    Review
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Check before you save</DialogTitle>
              <DialogDescription>
                This is what will be saved to the vehicle&apos;s service
                history.
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                <span className="font-semibold">
                  A service record can&apos;t be edited once it&apos;s saved.
                </span>{" "}
                Make sure everything below is right. If something turns out to
                be wrong, you&apos;ll have to void the record and add it again.
              </p>
            </div>

            {warnings.length > 0 && (
              <ul className="space-y-1.5">
                {warnings.map((warning) => (
                  <li
                    key={warning}
                    className="flex items-start gap-2 text-sm text-[#1e3a5f]/80"
                  >
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    {warning}
                  </li>
                ))}
              </ul>
            )}

            <dl className="divide-y divide-[#e8f0f5] rounded-lg border border-[#d7e8ee] text-sm">
              <ReviewRow label="Service date">
                {format(review.service_date, "EEEE, d MMMM yyyy")}
              </ReviewRow>
              <ReviewRow label="Odometer">
                {formatKm(Number(review.odometer_km))}
              </ReviewRow>
              <ReviewRow label="Parts replaced">
                <ul className="flex flex-wrap gap-1.5">
                  {review.parts_replaced.map((name) => (
                    <li
                      key={name}
                      className="rounded-full border border-[#d7e8ee] bg-[#f0f6f9] px-2.5 py-0.5 text-xs font-medium"
                    >
                      {name}
                    </li>
                  ))}
                </ul>
              </ReviewRow>
              {review.garage && (
                <ReviewRow label="Garage">{review.garage}</ReviewRow>
              )}
              <ReviewRow label="Service tag">
                <a
                  href={review.service_tag_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={review.service_tag_url}
                    alt="The service tag photo"
                    className="h-16 w-24 rounded-md border border-[#d7e8ee] object-cover"
                  />
                </a>
              </ReviewRow>
              <ReviewRow label="Next service">
                {nextServiceSummary(review)}
              </ReviewRow>
              {review.notes && (
                <ReviewRow label="Notes">
                  <span className="whitespace-pre-line">{review.notes}</span>
                </ReviewRow>
              )}
            </dl>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setReview(null)}
                disabled={saving}
              >
                Go back and edit
              </Button>
              <Button
                onClick={() => void save()}
                disabled={saving}
                className="gap-1.5 text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {saving ? "Saving…" : "Save record"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ReviewRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 px-3 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words font-medium text-[#1e3a5f]">
        {children}
      </dd>
    </div>
  );
}

/** The next service as the review shows it, or what is assumed without one. */
function nextServiceSummary(values: FormValues) {
  const day = values.next_service_date
    ? format(parseISO(values.next_service_date), "EEEE, d MMMM yyyy")
    : "";
  const km = values.next_service_km
    ? formatKm(Number(values.next_service_km))
    : "";

  if (day && km) return `By ${day}, or at ${km}`;
  if (day) return `By ${day}`;
  if (km) return `At ${km}`;
  return "6 months or 5,000 km after this service (estimated)";
}

// A phone photo is a few megabytes; anything past this is not a photo of a tag.
const MAX_TAG_PHOTO_BYTES = 10 * 1024 * 1024;

/**
 * Takes or picks a photo of the service tag and uploads it at once, so the record
 * carries its link. Shows the photo once uploaded, with a way to replace it.
 */
function ServiceTagUpload({
  vehicleId,
  value,
  onChange,
  invalid,
}: {
  vehicleId: string;
  value: string;
  onChange: (url: string) => void;
  invalid: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Pick a photo of the service tag.");
      return;
    }
    if (file.size > MAX_TAG_PHOTO_BYTES) {
      toast.error("That photo is too large. Pick one under 10 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file_name", `${vehicleId}-service-tag`);
      formData.append("file", file);
      const res = await axiosAuthClient.post(FILE_UPLOAD_ENDPOINT, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url: string | undefined = res.data?.[0]?.mediaURL;
      if (!url) throw new Error("no link came back");
      onChange(url);
    } catch {
      toast.error("Could not upload the photo. Please try again.");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-3">
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => void upload(e.target.files?.[0])}
      />
      {value && (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="The service tag photo"
            className="h-14 w-20 rounded-md border border-[#d7e8ee] object-cover"
          />
        </a>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn("gap-1.5", invalid && !value && "border-destructive")}
        onClick={() => input.current?.click()}
        disabled={uploading}
        aria-invalid={invalid && !value}
      >
        {uploading ? (
          <>
            <Loader2 className="size-3.5 animate-spin" aria-hidden />
            Uploading…
          </>
        ) : (
          <>
            <Camera className="size-3.5" aria-hidden />
            {value ? "Replace photo" : "Take or choose a photo"}
          </>
        )}
      </Button>
    </div>
  );
}
