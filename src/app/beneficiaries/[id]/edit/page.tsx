import { redirect } from "next/navigation";

// The form lives on the profile page. This keeps older links working.
export default async function EditBeneficiaryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/beneficiaries/${id}?edit=true`);
}
