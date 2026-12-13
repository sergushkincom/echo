import type { MetadataRoute } from "next";
import { CASES } from "@/lib/mock";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/new` },
    ...CASES.map((item) => ({ url: `${SITE_URL}/cases/${item.id}` })),
  ];
}
