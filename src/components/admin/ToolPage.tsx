"use client";

import { CheckCircle2, ShieldAlert } from "lucide-react";
import ActionBar from "@/components/ui/ActionBar";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import { useBackNavigation } from "@/hooks/useBackNavigation";

type ToolPageProps = {
  title: string;
  subtitle: string;
  width?: "narrow" | "wide";
  warning?: string;
  result?: string; // What the last action did
  backTo?: string;
  headerButtons?: React.ReactNode;
  bottomBar?: React.ReactNode;
  children: React.ReactNode;
};

// The frame of every advanced tool
export default function ToolPage({
  title, subtitle, width = "narrow", warning, result, backTo = "/admin/advanced-tools", headerButtons, bottomBar, children,
}: ToolPageProps) {
  const { isNavigating, handleBack } = useBackNavigation(backTo);
  if (isNavigating) return <NavigationLoader message="Returning..." />;

  return (
    <div className="w-full">
      <PageHeader title={title} subtitle={subtitle} onBack={() => handleBack()}>
        {headerButtons}
      </PageHeader>
      <PageBody width={width}>
        {warning && <Notice tone="warning" icon={ShieldAlert} title="Be careful">{warning}</Notice>}
        {result && (
          <div role="status">
            <Notice tone="success" icon={CheckCircle2} title={result} />
          </div>
        )}
        {children}
      </PageBody>
      {bottomBar && <ActionBar>{bottomBar}</ActionBar>}
    </div>
  );
}
