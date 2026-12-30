import { redirect } from "next/navigation";
import { hasRole } from "@/lib/auth";

export default async function AdvancedToolsLayout({ children }: { children: React.ReactNode }) {
  if (!(await hasRole("SUPER_ADMIN"))) redirect("/");
  return children;
}
