import LandingMain from "@/components/LandingMain";
import { pageMetadata } from "@/utilities/seo";
import { HOME_TITLE } from "@/utilities/site";

export const metadata = pageMetadata({
  title: HOME_TITLE,
  absoluteTitle: true,
  description:
    "Compare motor insurance from licensed Kenyan insurers and pay with M-Pesa, then keep your car's service, inspection and renewal dates in one place.",
  path: "/",
});

export default function Home() {
  return <LandingMain />;
}
