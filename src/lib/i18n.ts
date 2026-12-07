import "server-only";
import { cookies } from "next/headers";
import type { Lang } from "./format";

export const LANG_COOKIE = "kd_lang";
export type { Lang };

export async function getLang(): Promise<Lang> {
  return (await cookies()).get(LANG_COOKIE)?.value === "en" ? "en" : "bn";
}

type Entry = { bn: string; en: string };
const entries = {
  brandTag: { bn: "প্রকল্প ও ব্যবসা", en: "Projects & ventures" },
  publicHome: { bn: "পাবলিক সাইট", en: "Public site" },
  projects: { bn: "প্রকল্প", en: "Projects" },
  updates: { bn: "আপডেট", en: "Updates" },
  adminLogin: { bn: "অ্যাডমিন লগইন", en: "Admin sign in" },
  heroTitle: { bn: "মাটি থেকে বাজারের প্রতিটি অর্জনের নির্ভরযোগ্য হিসাব", en: "A dependable record of every venture, from soil to market" },
  heroBody: { bn: "ধান, গবাদি পশু, মুরগি, মাছ ও মধু—Khalid’s Dreams-এর প্রকল্প, ভিজিট ও ব্যবসায়িক অগ্রগতির অনুমোদিত তথ্য এখানে।", en: "The approved public story of Khalid’s Dreams: rice, cattle, poultry, fish and honey projects, field visits, and business progress." },
  exploreProjects: { bn: "প্রকল্প দেখুন", en: "Explore projects" },
  privateByDefault: { bn: "প্রাইভেট বাই ডিফল্ট", en: "Private by default" },
  approvedInfo: { bn: "শুধু অনুমোদিত তথ্য প্রকাশিত", en: "Only approved information is published" },
  ourProjects: { bn: "আমাদের প্রকল্প", en: "Our projects" },
  allProjects: { bn: "সব প্রকল্প", en: "All projects" },
  latestUpdates: { bn: "সাম্প্রতিক আপডেট", en: "Latest updates" },
  noUpdates: { bn: "এখনো কোনো অনুমোদিত আপডেট প্রকাশিত হয়নি।", en: "No approved updates have been published yet." },
  noProjects: { bn: "এখনো কোনো প্রকল্প প্রকাশ করা হয়নি।", en: "No projects have been published yet." },
  about: { bn: "পরিচিতি", en: "About" },
  contact: { bn: "যোগাযোগ", en: "Contact" },
  contactTitle: { bn: "আলোচনা করতে চান?", en: "Want to discuss a project?" },
  contactBody: { bn: "পার্টনারশিপ ও পাইকারি ব্যবসার প্রস্তাবে আমাদের সাথে যোগাযোগ করুন।", en: "Reach out about partnership or wholesale opportunities." },
  adminOnly: { bn: "শুধুমাত্র অনুমোদিত অ্যাডমিন", en: "Authorised administrators only" },
  managePortal: { bn: "পোর্টাল পরিচালনা", en: "Manage portal" },
  backToSite: { bn: "পাবলিক সাইটে ফিরুন", en: "Back to public site" },
  signOut: { bn: "লগআউট", en: "Sign out" },
  dashboard: { bn: "ড্যাশবোর্ড", en: "Dashboard" },
  visits: { bn: "ভিজিট", en: "Visits" },
  contacts: { bn: "কনটাক্ট", en: "Contacts" },
  partners: { bn: "পার্টনার ও বিনিয়োগ", en: "Partners & capital" },
  finance: { bn: "আয়-ব্যয়", en: "Finance" },
  operations: { bn: "সোশ্যাল ও রিসেলার", en: "Social & resellers" },
  tasks: { bn: "টাস্ক ও রিমাইন্ডার", en: "Tasks & reminders" },
  search: { bn: "গ্লোবাল সার্চ", en: "Global search" },
  content: { bn: "পাবলিক কন্ট্রোল", en: "Public controls" },
  settings: { bn: "নিরাপত্তা ও সেটিংস", en: "Security & settings" },
  planning: { bn: "পরিকল্পনা নথি", en: "Planning brief" },
  demoData: { bn: "ডেমো ডেটা", en: "Demo data" },
  demoNotice: { bn: "এই ওয়ার্কস্পেসে নমুনা ডেটা আছে। প্রোডাকশনের আগে ডেমো ডেটা মুছে প্রকৃত তথ্য দিন।", en: "This workspace contains sample data. Remove demo data and add real records before production." },
  viewSite: { bn: "সাইট দেখুন", en: "View site" },
  saved: { bn: "সফলভাবে সংরক্ষণ করা হয়েছে।", en: "Saved successfully." },
  removed: { bn: "পরিবর্তন সংরক্ষিত হয়েছে।", en: "Change saved." },
  error: { bn: "কিছু ভুল হয়েছে। তথ্য যাচাই করে আবার চেষ্টা করুন।", en: "Something went wrong. Check the details and try again." },
  forbidden: { bn: "এই কাজটি করার অনুমতি নেই।", en: "You do not have permission to do that." },
  public: { bn: "পাবলিক", en: "Public" },
  private: { bn: "প্রাইভেট", en: "Private" },
  publish: { bn: "প্রকাশ করুন", en: "Publish" },
  unpublish: { bn: "প্রকাশ বন্ধ করুন", en: "Unpublish" },
} satisfies Record<string, Entry>;

export type MessageKey = keyof typeof entries;

export function translator(lang: Lang) {
  return (key: MessageKey) => entries[key][lang];
}

export function label(lang: Lang, bn: string, en: string) {
  return lang === "bn" ? bn : en;
}
