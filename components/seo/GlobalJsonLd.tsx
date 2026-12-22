import JsonLd from "./JsonLd";
import { siteGraph } from "@/utilities/seo";

/**
 * Who runs the site and what it is called, on every page. Google reads the
 * site name shown in results from the WebSite node on the home page.
 */
export default function GlobalJsonLd() {
  return <JsonLd data={siteGraph()} />;
}
