import { redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { SearchX } from "lucide-react";
import BeneficiaryDetailsView from "@/components/BeneficiaryDetailsView";
import RegisterForm from "@/components/forms/RegisterForm";
import EmptyState from "@/components/ui/EmptyState";
import PageBody from "@/components/ui/PageBody";
import { hasRole } from "@/lib/auth";
import { connectDB } from "@/lib/mongoose";
import Beneficiary from "@/models/Beneficiary";

async function getFamily(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const family = await Beneficiary.findById(id).lean();
  return family && JSON.parse(JSON.stringify(family));
}

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function BeneficiaryDetailPage({ params, searchParams }: Props) {
  if (!(await hasRole("USER"))) redirect("/login");

  const { id } = await params;
  const { returnTo, edit } = await searchParams;
  const family = await getFamily(id);

  if (!family) {
    return (
      <PageBody>
        <EmptyState icon={SearchX} title="Family not found">
          The record may have been deleted.
        </EmptyState>
      </PageBody>
    );
  }

  const returnUrl = typeof returnTo === "string" ? returnTo : "/beneficiaries";
  if (edit === "true") {
    return (
      <RegisterForm initialData={family} isEditMode doneUrl={`/beneficiaries/${id}?returnTo=${encodeURIComponent(returnUrl)}`} />
    );
  }

  return <BeneficiaryDetailsView data={family} returnUrl={returnUrl} isSuperAdmin={await hasRole("SUPER_ADMIN")} />;
}
