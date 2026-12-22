import JsonLd from "./JsonLd";
import { breadcrumbList, type Crumb } from "@/utilities/seo";

/** The page's breadcrumb trail, for search results. */
export default function BreadcrumbJsonLd({ items }: { items: Crumb[] }) {
  return <JsonLd data={breadcrumbList(items)} />;
}
