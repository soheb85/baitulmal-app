import { redirect } from "next/navigation";
import { hasRole } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await hasRole("USER"))) redirect("/login");
  return children;
}
