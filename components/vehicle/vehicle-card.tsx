"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Vehicle } from "@/types/data";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { Car, Eye } from "lucide-react";
import Link from "next/link";
import { useInsuranceStore } from "@/stores/insuranceStore";
import { useVehicleStore } from "@/stores/vehicleStore";
import { canBuyNewCover, getPolicyStatus } from "@/utilities/policy-status";
import { CoverStatusBadge, coverStatusBarClass } from "./cover-status-badge";

type Props = {
  vehicle: Vehicle;
};

export function VehicleCard({ vehicle }: Props) {
  const router = useRouter();
  const setInsuranceVehicleValue = useInsuranceStore((s) => s.setVehicleValue);
  const { setVehicleValue, setSeatingCapacity, setTonnage, setVehicleDetails } =
    useVehicleStore();

  const {
    make,
    model,
    registration_number,
    body_type,
    seating_capacity,
    tonnage,
    vehicle_value,
    year_of_manufacture,
    purpose,
    active_policy,
    chassis_number,
    engine_capacity,
    engine_number,
  } = vehicle;

  // active_policy is the vehicle's latest policy, which may have lapsed.
  const coverState = active_policy
    ? getPolicyStatus(active_policy).state
    : null;

  const handleCarSelection = () => {
    localStorage.setItem("vehicleRegistrationNumber", registration_number);
    localStorage.setItem("insure_existing_vehicle", "true");

    // Pre-populate stores so vehicle-value and vehicle-details pages can be skipped
    setInsuranceVehicleValue(vehicle_value);
    setVehicleValue(String(vehicle_value));
    setSeatingCapacity(seating_capacity ? String(seating_capacity) : "");
    setTonnage(tonnage ?? 0);
    setVehicleDetails({
      vehicleNumber: registration_number,
      vehicleValue: vehicle_value,
      chassisNumber: chassis_number ?? "",
      make: make ?? "",
      model: model ?? "",
      year: String(year_of_manufacture),
      bodyType: body_type ?? "",
      vehiclePurpose: purpose ?? "",
      // The vehicle's own purpose category, which prices commercial cover, so one
      // left from an earlier purchase cannot price this one.
      vehiclePurposeCategory: vehicle.purpose_type
        ? String(vehicle.purpose_type)
        : "",
      engineCapacity: engine_capacity ? String(engine_capacity) : "",
      engineNumber: engine_number ?? "",
    });

    router.push("/cover-type");
  };

  return (
    <Card className="border border-[#d7e8ee] duration-200 rounded-xl overflow-hidden">
      {/* Status bar */}
      <div className={`h-1.5 w-full ${coverStatusBarClass(coverState)}`} />

      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Car className="w-6 h-6 text-primary shrink-0" />
            <div>
              <h3 className="font-semibold text-[#1e3a5f] leading-tight">
                {year_of_manufacture} {make} {model}
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                {registration_number}
              </p>
            </div>
          </div>

          <CoverStatusBadge state={coverState} />
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm border-t border-[#d7e8ee] pt-4 mb-5">
          <Detail label="Body Type" value={body_type} />
          <Detail
            label="Seating"
            value={seating_capacity ? `${seating_capacity} seats` : undefined}
          />
          {tonnage && <Detail label="Tonnage" value={`${tonnage} T`} />}
          {purpose && <Detail label="Purpose" value={purpose} />}
          <Detail
            label="Value"
            value={`KES ${vehicle_value.toLocaleString()}`}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            href={`/dashboard/vehicle/${encodeURIComponent(registration_number)}`}
            className="flex-1"
          >
            <Button variant="outline" className="w-full gap-1.5">
              <Eye className="w-4 h-4" />
              View
            </Button>
          </Link>
          {canBuyNewCover(coverState) && (
            <Button onClick={handleCarSelection} className="flex-1 text-white">
              Insure this Vehicle
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <p className="font-medium text-[#1e3a5f]">{value || "—"}</p>
    </div>
  );
}
