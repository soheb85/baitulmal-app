import RegisterForm from "@/components/forms/RegisterForm";
import RegistrationClosed from "@/components/forms/RegistrationClosed";
import { hasRole } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

// Fills in what was typed in master search: a mobile number, an Aadhaar number or a name
function getInitialData(typed: string | string[] | undefined) {
  if (typeof typed !== "string" || !typed.trim()) return undefined;
  if (/[^\d\s-]/.test(typed)) return { fullName: typed.trim() };
  const digits = typed.replace(/\D/g, "");
  return digits.length > 10 ? { aadharNumber: digits.slice(0, 12) } : { mobileNumber: digits };
}

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ auto?: string | string[] }>;
}) {
  // First, so the page is built per request: at build time there is no database
  const { auto } = await searchParams;
  if (!(await getSettings()).allowNewRegistrations && !(await hasRole("ADMIN"))) return <RegistrationClosed />;

  return <RegisterForm initialData={getInitialData(auto)} />;
}
