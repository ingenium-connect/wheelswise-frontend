"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Props = {
  icon: ReactNode;
  title: string;
  description: string;
};

/**
 * Stands in for data the backend failed to send. Try again asks the server for
 * the page again, without a full reload. The customer stays signed in.
 */
export default function LoadFailed({ icon, title, description }: Props) {
  const router = useRouter();
  const [retrying, startRetry] = useTransition();
  const [retried, setRetried] = useState(false);

  // When a retry works, the data replaces this. The header shows the customer
  // as signed in only while it sees the access cookie, which the retry may have
  // renewed, so have it look again.
  useEffect(
    () => () => {
      window.dispatchEvent(new Event("auth:changed"));
    },
    [],
  );

  const retry = () => {
    setRetried(true);
    startRetry(() => router.refresh());
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      {icon}
      <p className="font-medium text-[#1e3a5f] mb-1">{title}</p>
      <p
        aria-live="polite"
        className="text-sm text-muted-foreground mb-4 max-w-sm"
      >
        {retried && !retrying
          ? "It still isn't loading. Please wait a minute, then try again."
          : description}
      </p>
      <Button className="text-white" onClick={retry} disabled={retrying}>
        {retrying ? "Trying again…" : "Try again"}
      </Button>
    </div>
  );
}
