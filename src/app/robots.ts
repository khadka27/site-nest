import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/domain";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/products/",
          "/ingredients/",
          "/articles/",
          "/authors/",
          "/about",
          "/contact",
          "/privacy",
          "/terms",
          "/faq",
        ],
        disallow: ["/admin/", "/dashboard/", "/api/", "/s/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
