"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { LANG_COOKIE } from "./i18n";

export async function setLanguage(formData: FormData) {
  const lang = String(formData.get("lang") ?? "bn") === "en" ? "en" : "bn";
  const returnTo = String(formData.get("returnTo") ?? "/");
  const store = await cookies();
  store.set(LANG_COOKIE, lang, { httpOnly: false, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 31536000 });
  const host = (await headers()).get("host") ?? "";
  const safe = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  redirect(`https://${host}${safe}`.replace("https://", `${(await headers()).get("x-forwarded-proto") ?? "http"}://`));
}
