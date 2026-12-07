"use client";

import { useRouter } from "next/navigation";
import { CoverTypesResponse } from "@/types/data";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { useInsuranceStore } from "@/stores/insuranceStore";
import { useEffect } from "react";

type Props = {
  data: CoverTypesResponse;
};

const CoverMappings: Record<
  string,
  {
    features: string[];
    description: string;
    path: string;
  }
> = {
  THIRD_PARTY: {
    description:
      "Essential coverage that protects against third-party damages. Meets all legal requirements at an affordable premium.",
    features: [
      "Covers damage to other vehicles",
      "Covers injury to third parties",
      "Meets legal requirements",
      "Budget-friendly premiums",
    ],
    path: "/motor-type",
  },
  COMPREHENSIVE: {
    description:
      "Complete protection including third-party, accidental damage, theft, fire, and natural disasters.",
    features: [
      "Third-party coverage included",
      "Covers theft and fire damage",
      "Personal accident protection",
      "Covers natural disasters",
    ],
    path: "/motor-type",
  },
};

// Cover names come from the API in capitals ("THIRD PARTY").
const toSentenceCase = (name: string) =>
  name.charAt(0) + name.slice(1).toLowerCase();

const SelectCoverType = ({ data }: Props) => {
  const router = useRouter();
  const selectCover = useInsuranceStore((state) => state.selectCover);
  const setCoverStep = useInsuranceStore((state) => state.setCoverStep);

  useEffect(() => {
    setCoverStep(0);
  }, [setCoverStep]);

  const handleSelect = (type: string, path: string) => {
    selectCover(type);
    router.push(`${path}/${type}`);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {(data?.coverTypes ?? []).map((type) => {
        const mapping = CoverMappings[type.type];
        if (!mapping) return null;

        return (
          <Card
            key={type.id}
            className="border border-[#d7e8ee] overflow-hidden"
          >
            <CardContent className="p-6 flex flex-col h-full">
              {/* Header */}
              <div className="mb-5">
                <h3 className="font-semibold text-[#1e3a5f] text-lg leading-tight">
                  {toSentenceCase(type.name)}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {mapping.description}
                </p>
              </div>

              {/* Features */}
              <ul className="space-y-2.5 mb-6 flex-1">
                {mapping.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span className="text-sm text-[#1e3a5f]">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Button
                size="lg"
                className="w-full text-white"
                onClick={() => handleSelect(type.type, mapping.path)}
              >
                Select {toSentenceCase(type.name)}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default SelectCoverType;
