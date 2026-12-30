"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Eye, Minus, Plus, RotateCcw, Save } from "lucide-react";
import { getSession } from "@/app/actions/authActions";
import { getStock, updateStock } from "@/app/actions/inventoryActions";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { showMessage } from "@/components/ui/Feedback";
import ListSkeleton from "@/components/ui/ListSkeleton";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import { LOW_STOCK } from "@/constants/stock";
import { useBackNavigation } from "@/hooks/useBackNavigation";

const STEPS = [10, 50, 100];

export default function InventoryPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const [saved, setSaved] = useState<number | null>(null); // The count in the database
  const [typed, setTyped] = useState("");
  const [user, setUser] = useState<Awaited<ReturnType<typeof getSession>>>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getStock(), getSession()]).then(([stock, session]) => {
      setSaved(stock);
      setTyped(String(stock));
      setUser(session);
    });
  }, []);

  const count = Number(typed);
  const hasChanges = typed !== "" && count !== saved;
  const canEdit = user?.role === "SUPER_ADMIN";
  const add = (amount: number) => setTyped(String(Math.max(0, count + amount)));

  const handleSave = async () => {
    setSaving(true);
    const result = await updateStock(count, user?.username || "Admin");
    setSaving(false);
    if (!result.success) return showMessage(result.message);
    setSaved(count);
    showMessage("Stock updated successfully!", "success");
  };

  if (isNavigating) return <NavigationLoader message="Returning..." />;

  const stepButton = "w-14 h-14 shrink-0 flex items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white disabled:opacity-40";

  return (
    <div className="w-full">
      <PageHeader title="Stock" subtitle="Ration kits available" onBack={() => handleBack()} />
      <PageBody width="narrow" className="max-w-xl">
        {saved === null ? (
          <ListSkeleton rows={2} />
        ) : (
          <>
            {saved < LOW_STOCK && (
              <Notice tone="danger" icon={AlertTriangle} title="Low stock">Fewer than {LOW_STOCK} kits are left.</Notice>
            )}
            <Card className="p-6">
              <div className="flex items-center justify-center gap-3">
                {canEdit && (
                  <button type="button" aria-label="One less" disabled={count <= 0} onClick={() => add(-1)} className={stepButton}>
                    <Minus className="w-6 h-6" />
                  </button>
                )}
                <input
                  aria-label="Ration kits in stock"
                  inputMode="numeric"
                  readOnly={!canEdit}
                  value={typed}
                  onChange={(e) => setTyped(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 6))}
                  className="flex-1 min-w-0 bg-transparent text-center text-6xl font-bold tabular-nums text-gray-900 dark:text-white outline-none rounded-2xl focus:ring-4 focus:ring-green-600/15"
                />
                {canEdit && (
                  <button type="button" aria-label="One more" onClick={() => add(1)} className={stepButton}>
                    <Plus className="w-6 h-6" />
                  </button>
                )}
              </div>
              {canEdit && (
                <>
                  <div className="mt-6 grid grid-cols-3 gap-2">
                    {STEPS.map((step) => (
                      <Button key={step} variant="secondary" className="min-h-11 px-2 rounded-xl" onClick={() => add(step)}>+{step}</Button>
                    ))}
                  </div>
                  {hasChanges && (
                    <p role="status" className="mt-4 text-center text-base text-gray-600 dark:text-gray-300">
                      Changes from {saved} to {count}
                    </p>
                  )}
                  <div className="mt-4 flex gap-3">
                    {hasChanges && (
                      <Button variant="secondary" icon={RotateCcw} disabled={saving} onClick={() => setTyped(String(saved))}>Undo</Button>
                    )}
                    <Button icon={Save} loading={saving} disabled={!hasChanges} onClick={handleSave}>Save stock</Button>
                  </div>
                </>
              )}
            </Card>
            {!canEdit && (
              <p className="flex items-center justify-center gap-2 text-base text-gray-500 dark:text-gray-400">
                <Eye className="w-5 h-5" /> Only the super admin can change the stock.
              </p>
            )}
            <p className="text-center text-base text-gray-500 dark:text-gray-400">
              Each ration given at the queue takes one kit off automatically.
            </p>
          </>
        )}
      </PageBody>
    </div>
  );
}
