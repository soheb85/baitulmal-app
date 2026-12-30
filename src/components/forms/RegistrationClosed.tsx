"use client";

import { DoorClosed } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import { useBackNavigation } from "@/hooks/useBackNavigation";

export default function RegistrationClosed() {
  const { handleBack } = useBackNavigation("/");
  return (
    <div className="w-full">
      <PageHeader title="Register family" onBack={() => handleBack()} />
      <PageBody width="narrow">
        <EmptyState icon={DoorClosed} title="Registrations are closed">Please ask an admin if a family has to be added.</EmptyState>
      </PageBody>
    </div>
  );
}
