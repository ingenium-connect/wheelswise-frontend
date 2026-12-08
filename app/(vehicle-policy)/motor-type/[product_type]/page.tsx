import SelectMotorType, {
  MotorTypeCover,
} from "@/components/motor-type/MotorType";
import FlowStepHeader from "@/components/layout/FlowStepHeader";
import { MotorType, MotorTypesResponse } from "@/types/data";
import { axiosServer } from "@/utilities/axios-server";
import { MOTOR_TYPES_ENDPOINT } from "@/utilities/endpoints";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Select Motor Type",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

const COVERS: MotorTypeCover[] = ["COMPREHENSIVE", "THIRD_PARTY"];

// Third-party only cover is sold for these classes.
const THIRD_PARTY_MOTOR_TYPES = ["PRIVATE", "COMMERCIAL", "MOTORBIKE"];

export default async function MotorTypePage({
  params,
}: {
  params: Promise<{ product_type: string }>;
}) {
  const { product_type } = await params;
  const productType = COVERS.find((cover) => cover === product_type);

  let response: MotorTypesResponse | undefined;
  try {
    const res = await axiosServer.get(MOTOR_TYPES_ENDPOINT);
    response = res.data;
  } catch {
    // Handled below: comprehensive shows an error, third party carries on.
  }

  const motorTypes = response?.motor_types ?? [];
  const data: MotorTypesResponse = {
    total_count: response?.total_count ?? 0,
    motor_types:
      productType === "THIRD_PARTY"
        ? motorTypes.filter((mt: MotorType) =>
            THIRD_PARTY_MOTOR_TYPES.includes(mt.name.toUpperCase()),
          )
        : motorTypes,
  };

  // The third-party options are fixed (the API only supplies their pictures),
  // so that page still works when the motor types can't be loaded.
  const failedToLoad = !response?.motor_types && productType !== "THIRD_PARTY";

  return (
    <>
      <FlowStepHeader
        step={1}
        totalSteps={5}
        title="Choose Motor Type"
        subtitle="Select the category that best describes your vehicle."
      />
      <div className="bg-[#f0f6f9] flex-1 px-4 md:px-8 py-8">
        {failedToLoad ? (
          <div className="mx-auto w-full max-w-2xl rounded-lg border border-[#d7e8ee] bg-white p-5">
            <p className="font-semibold text-[#1e3a5f]">
              We couldn&apos;t load the vehicle types
            </p>
            <p className="mt-1 text-sm text-slate-600">
              This is usually a brief connection problem.{" "}
              <a
                href={`/motor-type/${encodeURIComponent(product_type)}`}
                className="font-medium text-primary underline underline-offset-4"
              >
                Try again
              </a>
            </p>
          </div>
        ) : (
          <SelectMotorType data={data} productType={productType} />
        )}
      </div>
    </>
  );
}
