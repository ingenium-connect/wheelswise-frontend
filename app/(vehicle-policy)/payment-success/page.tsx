import PaymentSuccess from "@/components/PaymentSuccess";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment Successful",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <section className="flex-1 bg-[#f0f6f9] py-12 px-4">
        <PaymentSuccess />
      </section>
    </>
  );
}
