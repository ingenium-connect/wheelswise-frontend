import Signup from "@/components/auth/SignUp";
import StandaloneSignup from "@/components/auth/standalone-signup/SignupForm";
import FlowStepHeader from "@/components/layout/FlowStepHeader";
import { pageMetadata } from "@/utilities/seo";

type SearchParams = {
  product_type?: string;
  motor_type?: string;
};

interface PageProps {
  searchParams: Promise<SearchParams>;
}

export const metadata = pageMetadata({
  title: "Create Your Account",
  description:
    "Create a free Wheelswise account to buy motor insurance in Kenya, pay with M-Pesa and see when your cover, service or licence is due.",
  path: "/signup",
});

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const motor_type = params?.motor_type;
  const product_type = params.product_type;
  return (
    <>
      <FlowStepHeader
        title="Create Account"
        subtitle="Set a password to secure your account."
      />
      <div className="bg-[#f0f6f9] flex-1 px-4 md:px-8 py-8">
        <div className="max-w-2xl mx-auto">
          {/* TODO: deduplicate this section */}
          {!motor_type && !product_type ? (
            <StandaloneSignup />
          ) : (
            <Signup product_type={product_type} motor_type={motor_type} />
          )}
        </div>
      </div>
    </>
  );
}
