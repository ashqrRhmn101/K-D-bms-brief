"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isHttpsRequest } from "./auth";
import { LANG_COOKIE } from "./i18n";

export async function setLanguage(formData: FormData) {
  const lang = String(formData.get("lang") ?? "bn") === "en" ? "en" : "bn";
  const returnTo = String(formData.get("returnTo") ?? "/");
  const [store, secure] = await Promise.all([cookies(), isHttpsRequest()]);
  store.set(LANG_COOKIE, lang, {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 31536000,
  });
  const safe = returnTo.startsWith("/") && !returnTo.startsWith("//") && !returnTo.includes("\\") ? returnTo : "/";
  redirect(safe);
}
