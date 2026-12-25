"use client";

import { useEffect } from "react";
import { useInsuranceStore } from "@/stores/insuranceStore";

/** Longer than any referral code issued, and so a guard against junk in a link. */
const MAX_CODE_LENGTH = 40;

/** What a referral code is made of: letters, digits, hyphens and underscores. */
const CODE_PATTERN = /^[A-Za-z0-9_-]+$/;

/**
 * Carries an agent's referral code from their share link (`/?ref=CODE`) into the
 * purchase funnel.
 *
 * The code goes into the persisted insurance store, which checkout reads, so it
 * survives every step before payment, and the customer can still change or clear
 * it on the payment summary. A later link replaces it: the agent whose link the
 * customer followed last is the one credited. The backend checks the code when the
 * customer pays, so nothing here needs to.
 */
export default function ReferralCodeCapture() {
  const setReferralCode = useInsuranceStore((s) => s.setReferralCode);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref")?.trim();

    if (!code || code.length > MAX_CODE_LENGTH || !CODE_PATTERN.test(code)) {
      return;
    }

    setReferralCode(code);
  }, [setReferralCode]);

  return null;
}
