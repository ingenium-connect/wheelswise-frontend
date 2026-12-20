import { policyResponse, UserProfile, Vehicle } from "@/types/data";
import {
  PROFILE_ENDPOINT,
  USER_POLICIES_ENDPOINT,
  USER_VEHICLES_ENDPOINT,
} from "@/utilities/endpoints";
import { loadCustomerData } from "@/utilities/customer-data";
import { hasExpired } from "@/utilities/auth-cookies";
import { cookies } from "next/headers";
import { ACCESS_TOKEN } from "@/utilities/constants";
import StoreUserClient from "@/components/auth/StoreUserClient";
import DashboardTabs from "@/components/dashboard/DashboardTabs";
import LoadFailed from "@/components/dashboard/LoadFailed";
import { Suspense } from "react";
import StorePersonalDetailsClient from "@/components/auth/StorePersonalDetailsClient";
import { redirect } from "next/navigation";
import { CloudOff } from "lucide-react";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Dashboard",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_TOKEN)?.value;

  // The middleware refreshes an expired session before this page renders, and
  // lets it through without a working access token only when the backend
  // couldn't refresh the session just now. Don't refresh it again from here: a
  // render can't save the new tokens. Try again goes back through the
  // middleware, which can.
  if (!token || hasExpired(token)) return <DashboardUnavailable />;

  const [profile, policies, vehicles] = await Promise.all([
    loadCustomerData<UserProfile>(PROFILE_ENDPOINT),
    loadCustomerData<policyResponse>(
      `${USER_POLICIES_ENDPOINT}?page=1&page_size=10`,
    ),
    loadCustomerData<Vehicle[]>(
      `${USER_VEHICLES_ENDPOINT}?page=1&page_size=10`,
    ),
  ]);

  // Only the backend turning the session down logs the customer out. If it
  // fails in any other way, they stay signed in and can try again.
  if (profile.status === "session-ended") redirect("/api/logout");
  const user = profile.status === "loaded" ? profile.data : null;
  if (!user?.id) return <DashboardUnavailable />;

  const policyPayload =
    policies.status === "loaded" ? (policies.data ?? undefined) : undefined;
  const vehicleList =
    vehicles.status === "loaded" && Array.isArray(vehicles.data)
      ? vehicles.data
      : undefined;

  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <>
      <StoreUserClient user={user} />
      <StorePersonalDetailsClient user={user} />

      <DashboardHeader title={user.name ?? "—"} />

      <div className="bg-[#f0f6f9] flex-1 px-4 md:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <Suspense>
            <DashboardTabs
              firstName={firstName}
              vehicles={vehicleList}
              policyPayload={policyPayload}
              profile={user}
              vehiclesFailed={vehicles.status !== "loaded"}
              policiesFailed={policies.status !== "loaded"}
            />
          </Suspense>
        </div>
      </div>
    </>
  );
}

function DashboardHeader({ title }: { title: string }) {
  return (
    <div className="px-4 md:px-8 pt-6 pb-2 bg-[#f0f6f9]">
      <div className="max-w-7xl mx-auto bg-[#1e3a5f] rounded-xl px-6 md:px-10 py-8">
        <p className="text-white/70 text-sm mb-1">Welcome back</p>
        <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
        <p className="text-white/60 text-sm mt-1">
          Manage your vehicles and insurance policies
        </p>
      </div>
    </div>
  );
}

/** The dashboard when the backend couldn't give us the customer's profile. */
function DashboardUnavailable() {
  return (
    <>
      <DashboardHeader title="My Dashboard" />

      <div className="bg-[#f0f6f9] flex-1 px-4 md:px-8 py-6">
        <div className="max-w-7xl mx-auto bg-white border border-[#d7e8ee] rounded-xl">
          <LoadFailed
            icon={<CloudOff className="w-10 h-10 text-primary mb-4 shrink-0" />}
            title="We couldn't load your dashboard"
            description="Our system isn't responding right now. Please try again in a moment."
          />
        </div>
      </div>
    </>
  );
}
