import { getSession } from "@/lib/auth";

export async function CsrfField() {
  const session = await getSession();
  return <input type="hidden" name="_csrf" value={session?.csrfToken ?? ""} />;
}
