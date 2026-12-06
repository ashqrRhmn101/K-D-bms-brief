import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";

export type PublicSettings = {
  publicProjects: boolean;
  publicUpdates: boolean;
  publicSocial: boolean;
  publicResellerStats: boolean;
  publicContact: boolean;
  publicContactEmail: string;
  publicContactPhone: string;
  demoMode: boolean;
};

export const settingDefaults: PublicSettings = {
  publicProjects: true,
  publicUpdates: true,
  publicSocial: true,
  publicResellerStats: true,
  publicContact: true,
  publicContactEmail: "",
  publicContactPhone: "",
  demoMode: process.env.DEMO_MODE === "true",
};

export const SETTINGS_KEY = "public_portal";

export async function getSettings(): Promise<PublicSettings> {
  try {
    const [row] = await db.select().from(siteSettings).where(eq(siteSettings.key, SETTINGS_KEY)).limit(1);
    const stored = row?.value as Partial<PublicSettings> | undefined;
    return { ...settingDefaults, ...stored, demoMode: process.env.DEMO_MODE === "true" };
  } catch {
    return settingDefaults;
  }
}

export async function getDemoMode() {
  return (await getSettings()).demoMode;
}

export async function publicPaths() {
  const settings = await getSettings();
  return [
    settings.publicProjects ? "/projects" : null,
    settings.publicUpdates ? "/updates" : null,
  ].filter((path): path is string => Boolean(path));
}
