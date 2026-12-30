/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QrCode, ShieldCheck } from "lucide-react";
import BeneficiaryActions from "@/components/BeneficiaryActions";
import FamilyProfile from "@/components/beneficiary/FamilyProfile";
import DigitalCardModal from "@/components/DigitalCardModal";
import ExtraYearButton from "@/components/ExtraYearButton";
import LegacySync from "@/components/LegacySync";
import Button from "@/components/ui/Button";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import { LEGACY_IMPORT_ENABLED } from "@/constants/features";
import { useBackNavigation } from "@/hooks/useBackNavigation";

type Props = { data: any; returnUrl: string; isSuperAdmin: boolean };

export default function BeneficiaryDetailsView({ data, returnUrl, isSuperAdmin }: Props) {
  const router = useRouter();
  const [showCard, setShowCard] = useState(false);
  const { isNavigating, handleBack } = useBackNavigation(returnUrl);

  if (isNavigating) return <NavigationLoader message="Loading..." />;

  const canAllowYear = isSuperAdmin && data.status !== "BLACKLISTED" && !data.verificationCycle?.extraYear;

  return (
    <div className="w-full">
      <PageHeader title="Family profile" subtitle={`Reference: ${data._id.slice(-6).toUpperCase()}`} onBack={() => handleBack()}>
        <BeneficiaryActions id={data._id} canDelete={isSuperAdmin} />
      </PageHeader>

      <PageBody className="max-w-5xl">
        <FamilyProfile
          family={data}
          cycleAction={
            (canAllowYear || LEGACY_IMPORT_ENABLED) && (
              <>
                {canAllowYear && <ExtraYearButton id={data._id} onDone={() => router.refresh()} />}
                {LEGACY_IMPORT_ENABLED && <LegacySync id={data._id} currentYears={data.distributedYears} />}
              </>
            )
          }
        >
          <div className="grid grid-cols-2 sm:flex gap-3">
            <Button
              icon={ShieldCheck}
              className="sm:w-auto px-4"
              onClick={() => handleBack(`/distribution/check-in?search=${data.aadharNumber}`)}
            >
              Check in
            </Button>
            <Button variant="secondary" icon={QrCode} className="sm:w-auto px-4" onClick={() => setShowCard(true)}>
              Ration card
            </Button>
          </div>
        </FamilyProfile>
      </PageBody>

      {showCard && (
        <DigitalCardModal
          data={{
            _id: data._id,
            fullName: data.fullName,
            aadharNumber: data.aadharNumber,
            mobileNumber: data.mobileNumber,
            familyCount: data.familyMembersDetail?.length || 0,
          }}
          onClose={() => setShowCard(false)}
        />
      )}
    </div>
  );
}
