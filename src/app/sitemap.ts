import type { MetadataRoute } from "next";
import { INITIAL_TEMPLATES } from "@/lib/initial-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://inviteme.id";
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${baseUrl}/login`, lastModified: new Date(), priority: 0.5 },
    { url: `${baseUrl}/register`, lastModified: new Date(), priority: 0.6 },
  ];

  const templatePreviewRoutes: MetadataRoute.Sitemap = INITIAL_TEMPLATES.filter(
    (t) => t.isActive
  ).map((t) => ({
    url: `${baseUrl}/${t.slug}`,
    lastModified: new Date(),
    priority: 0.7,
  }));

  return [...staticRoutes, ...templatePreviewRoutes];
}
