import { notFound } from "next/navigation";
import { LEGACY_IMPORT_ENABLED } from "@/constants/features";

export default function ExcelImportLayout({ children }: { children: React.ReactNode }) {
  if (!LEGACY_IMPORT_ENABLED) notFound();
  return children;
}
