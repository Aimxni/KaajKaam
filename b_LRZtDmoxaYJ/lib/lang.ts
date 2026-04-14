import { cookies } from "next/headers"
export type { Lang, TranslationKey } from "./translations"
export { translations } from "./translations"

export async function getLang(): Promise<import("./translations").Lang> {
  const cookieStore = await cookies()
  return cookieStore.get("lang")?.value === "bn" ? "bn" : "en"
}
