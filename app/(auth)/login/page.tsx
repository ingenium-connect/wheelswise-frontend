import Login from "@/components/auth/Login";
import { pageMetadata } from "@/utilities/seo";

export const metadata = pageMetadata({
  title: "Log In",
  description:
    "Log in to Wheelswise to see your policies, download certificates and keep track of your cars' service and renewal dates.",
  path: "/login",
});

export default function Page() {
  return <Login />;
}
