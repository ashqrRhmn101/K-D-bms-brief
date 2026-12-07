import "server-only";
import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, projects, publicUpdates, resellers, socialPages } from "@/db/schema";
import { getSettings } from "./settings";

// Public data is a narrow allowlisted projection. Never add financial, partner,
// contact, internal-location, coordinate, mapsUrl, note, or admin fields here.
const publicProjectColumns = {
  id: projects.id,
  code: projects.code,
  name: projects.name,
  nameBn: projects.nameBn,
  description: projects.description,
  descriptionBn: projects.descriptionBn,
  publicLocation: projects.publicLocation,
  status: projects.status,
  startDate: projects.startDate,
  categoryEn: categories.nameEn,
  categoryBn: categories.nameBn,
  categoryCode: categories.code,
};

const published = () => and(
  eq(projects.isPublic, true),
  isNotNull(projects.publicPublishedAt),
  eq(projects.status, "active"),
  eq(categories.isActive, true),
  eq(categories.isPublic, true),
);

export async function getPublicProjects(limit?: number) {
  const { publicProjects } = await getSettings();
  if (!publicProjects) return [];
  const query = db.select(publicProjectColumns).from(projects)
    .innerJoin(categories, eq(projects.categoryId, categories.id))
    .where(published())
    .orderBy(desc(projects.publicPublishedAt));
  return limit ? query.limit(limit) : query;
}

export async function getPublicProject(code: string) {
  const { publicProjects } = await getSettings();
  if (!publicProjects) return null;
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/i.test(code)) return null;
  const [project] = await db.select(publicProjectColumns).from(projects)
    .innerJoin(categories, eq(projects.categoryId, categories.id))
    .where(and(published(), eq(projects.code, code.toLowerCase()))).limit(1);
  return project ?? null;
}

export async function getPublicUpdates(limit = 6) {
  const { publicUpdates: enabled } = await getSettings();
  if (!enabled) return [];
  return db.select({
    id: publicUpdates.id, titleEn: publicUpdates.titleEn, titleBn: publicUpdates.titleBn,
    contentEn: publicUpdates.contentEn, contentBn: publicUpdates.contentBn,
    publishedAt: publicUpdates.publishedAt, projectCode: projects.code,
    projectName: projects.name, projectNameBn: projects.nameBn,
  }).from(publicUpdates)
    .leftJoin(projects, and(eq(publicUpdates.projectId, projects.id), eq(projects.isPublic, true), eq(projects.status, "active")))
    .where(and(eq(publicUpdates.isPublic, true), isNotNull(publicUpdates.publishedAt)))
    .orderBy(desc(publicUpdates.publishedAt)).limit(limit);
}

export async function getPublicProjectUpdates(projectId: string) {
  const { publicUpdates: enabled } = await getSettings();
  if (!enabled) return [];
  return db.select({
    id: publicUpdates.id, titleEn: publicUpdates.titleEn, titleBn: publicUpdates.titleBn,
    contentEn: publicUpdates.contentEn, contentBn: publicUpdates.contentBn, publishedAt: publicUpdates.publishedAt,
  }).from(publicUpdates)
    .where(and(eq(publicUpdates.projectId, projectId), eq(publicUpdates.isPublic, true), isNotNull(publicUpdates.publishedAt)))
    .orderBy(desc(publicUpdates.publishedAt)).limit(10);
}

export async function getPublicSocialPages() {
  const { publicSocial } = await getSettings();
  if (!publicSocial) return [];
  return db.select({
    id: socialPages.id, platform: socialPages.platform, pageName: socialPages.pageName,
    url: socialPages.url, category: socialPages.category, followers: socialPages.followers, metricsAsOf: socialPages.metricsAsOf,
  }).from(socialPages)
    .where(and(eq(socialPages.isPublic, true), eq(socialPages.status, "active")))
    .orderBy(desc(socialPages.followers));
}

export async function getPublicSummary() {
  const settings = await getSettings();
  const [projectCount, updateCount, socialCount, resellerCount] = await Promise.all([
    settings.publicProjects
      ? db.select({ n: sql<number>`count(*)::int` }).from(projects).innerJoin(categories, eq(projects.categoryId, categories.id)).where(published())
      : Promise.resolve([{ n: 0 }]),
    settings.publicUpdates
      ? db.select({ n: sql<number>`count(*)::int` }).from(publicUpdates).where(and(eq(publicUpdates.isPublic, true), isNotNull(publicUpdates.publishedAt)))
      : Promise.resolve([{ n: 0 }]),
    settings.publicSocial
      ? db.select({ n: sql<number>`count(*)::int` }).from(socialPages).where(and(eq(socialPages.isPublic, true), eq(socialPages.status, "active")))
      : Promise.resolve([{ n: 0 }]),
    settings.publicResellerStats
      ? db.select({ n: sql<number>`count(*)::int` }).from(resellers).where(eq(resellers.status, "active"))
      : Promise.resolve([{ n: 0 }]),
  ]);
  return {
    projects: projectCount[0]?.n ?? 0,
    updates: updateCount[0]?.n ?? 0,
    socialPages: socialCount[0]?.n ?? 0,
    resellers: resellerCount[0]?.n ?? 0,
    settings,
  };
}
