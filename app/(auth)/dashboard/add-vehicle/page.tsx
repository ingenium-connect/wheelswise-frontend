"use client";

import FlowStepHeader from "@/components/layout/FlowStepHeader";
import VehicleDetails from "@/components/VehicleDetails";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  getVehicleValueLimitError,
  MAX_VEHICLE_VALUE,
} from "@/utilities/validation-schemas";
import { useInsuranceStore } from "@/stores/insuranceStore";
import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  RestoreDrafts,
  useLoadedWithPage,
  usePageDraft,
} from "@/hooks/usePageDraft";

export default function AddVehiclePage() {
  const vehicleValue = useInsuranceStore((s) => s.vehicleValue);
  const setVehicleValue = useInsuranceStore((s) => s.setVehicleValue);
  const vehicleValueError = getVehicleValueLimitError(vehicleValue);
  // Page drafts, so that a reload (such as switching "Desktop site" on a phone)
  // keeps the step and what was entered. An empty motor type is none chosen yet.
  const [motorType, setMotorType] = usePageDraft("add-vehicle:motor-type", "");
  const [showSearch, setShowSearch] = usePageDraft(
    "add-vehicle:show-search",
    false,
  );
  const loadedWithPage = useLoadedWithPage();
  // Whether the search step was opened here rather than brought back by a
  // reload: only a reload brings back the search itself too.
  const [openedSearchHere, setOpenedSearchHere] = useState(false);

  // The value is kept in the store, where a purchase may have left one. Arriving
  // here starts with the field empty, as the customer sees it; a reload keeps it.
  useEffect(() => {
    if (!loadedWithPage) setVehicleValue(0);
  }, [loadedWithPage, setVehicleValue]);

  const MOTOR_TYPES = [
    { value: "PRIVATE", label: "Private" },
    { value: "COMMERCIAL", label: "Commercial" },
    { value: "PSV", label: "PSV (Public Service Vehicle)" },
    { value: "MOTORBIKE", label: "Motorbike" },
  ] as const;

  const showNextSection = () => {
    if (!motorType || !vehicleValue || vehicleValueError || vehicleValue < 0) {
      toast.error(
        "Please select a motor type and enter a valid vehicle value.",
      );
      return;
    }

    setOpenedSearchHere(true);
    setShowSearch(true);
  };

  return (
    <>
      <FlowStepHeader
        title="Add Vehicle"
        subtitle="Search your vehicle by registration number to get started."
      />
      <div className="mt-4">
        {showSearch ? (
          <div className="max-w-2xl mx-auto">
            <RestoreDrafts value={loadedWithPage && !openedSearchHere}>
              <VehicleDetails motor_type={motorType} isAddVehicleOnly={true} />
            </RestoreDrafts>
          </div>
        ) : (
          <Card className="border border-[#d7e8ee] overflow-hidden w-full max-w-2xl mx-auto">
            <CardContent className="p-6">
              <div className=" gap-4">
                <Field>
                  <FieldLabel htmlFor="vehicleValue">
                    Vehicle Value (KES) <span className="text-red-500">*</span>
                  </FieldLabel>
                  <Input
                    id="vehicleValue"
                    type="number"
                    min={0}
                    max={MAX_VEHICLE_VALUE}
                    aria-invalid={Boolean(vehicleValueError)}
                    value={vehicleValue || ""}
                    onChange={(e) => setVehicleValue(Number(e.target.value))}
                    placeholder="e.g. 800000"
                  />
                  <FieldError>{vehicleValueError}</FieldError>
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="motorType">Motor Type</FieldLabel>
                <Select value={motorType} onValueChange={setMotorType} required>
                  <SelectTrigger id="motorType">
                    <SelectValue placeholder="Select motor type" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOTOR_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button onClick={showNextSection}>Next</Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </>
  );
}
