/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { BookOpen, Search, SearchX } from "lucide-react";
import { executeBulkOverride, fetchTargets } from "@/app/actions/admin/bulkOverrideAction";
import FieldValueInput, { showFieldValue, toFieldValue } from "@/components/admin/FieldValueInput";
import RuleEditor, { CUSTOM_FIELD, type Rule } from "@/components/admin/RuleEditor";
import SchemaGuideModal from "@/components/admin/SchemaGuideModal";
import SelectList from "@/components/admin/SelectList";
import ToolPage from "@/components/admin/ToolPage";
import { StatusBadge } from "@/components/beneficiary/FamilyDetails";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { SelectField, SwitchField } from "@/components/ui/Field";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import IconButton from "@/components/ui/IconButton";
import { OVERRIDE_GROUPS, type OverrideField } from "@/constants/overrideFields";
import { getRationYear } from "@/lib/cycle";
import { toOptions } from "@/lib/format";

const MAX_RESULTS = 5000; // The limit in fetchTargets
const ADD_YEAR = "INJECT_HISTORY_YEAR"; // Handled separately by executeBulkOverride
const FIRST_YEAR = 2020;

const YES_NO = [{ value: "true", label: "Yes" }, { value: "false", label: "No" }];
const FILTERS = [
  { value: "area", label: "Area" },
  { value: "currentPincode", label: "Current pincode" },
  { value: "aadharPincode", label: "Aadhaar pincode" },
  { value: "referencedBy", label: "Referred by" },
  { value: "status", label: "Status", choices: toOptions(["ACTIVE", "BLACKLISTED", "ON_HOLD"]) },
  { value: "gender", label: "Gender", choices: toOptions(["MALE", "FEMALE"]) },
  { value: "husbandStatus", label: "Marital status", choices: toOptions(["ALIVE", "WIDOW", "ABANDONED", "DIVORCED", "DISABLED", "NOT_MARRIED", "OTHERS"]) },
  { value: "housingType", label: "Housing", choices: toOptions(["OWN", "RENT"]) },
  { value: "todayStatus.status", label: "Queue status", choices: toOptions(["CHECKED_IN", "COLLECTED"]) },
  { value: "distributedYears", label: "Ration taken in year" },
  { value: "isException", label: "Special exception", choices: YES_NO },
  { value: "isEarning", label: "Applicant earns", choices: YES_NO },
  { value: "verificationCycle.isFullyVerified", label: "Fully verified", choices: YES_NO },
  { value: CUSTOM_FIELD, label: "Another field..." },
];
const OPERATORS = [{ value: "equals", label: "Equal to" }, { value: "not_equals", label: "Not equal to" }];
const NEW_RULE: Rule = { field: "area", operator: "equals", value: "", customField: "" };

const rationYear = getRationYear();
const years = Array.from({ length: rationYear - FIRST_YEAR + 1 }, (_, i) => String(rationYear - i));
const FIELD_GROUPS: { title: string; fields: OverrideField[] }[] = [
  ...OVERRIDE_GROUPS,
  { title: "Ration history", fields: [{ key: ADD_YEAR, label: "Add a past ration year", type: "select", options: years }] },
];
const ALL_FIELDS = FIELD_GROUPS.flatMap((group) => group.fields);
const FIELD_OPTIONS = [
  { value: "", label: "Choose a field..." },
  ...FIELD_GROUPS.flatMap((group) => group.fields.map((field) => ({ value: field.key, label: field.label, group: group.title }))),
];

export default function BulkOverridePage() {
  const [rules, setRules] = useState<Rule[]>([NEW_RULE]);
  // The rules behind the list on screen. The ones in the form may have been edited since.
  const [searchedRules, setSearchedRules] = useState<Rule[]>([]);
  const [families, setFamilies] = useState<any[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [field, setField] = useState<OverrideField | null>(null);
  const [value, setValue] = useState("");
  const [isClearing, setIsClearing] = useState(false);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState("");
  const [showGuide, setShowGuide] = useState(false);

  const handleSearch = async () => {
    setSearching(true);
    setResult("");
    const found = await fetchTargets(rules);
    setSearching(false);
    if (!found.success) return showMessage(found.message);
    setSearchedRules(rules);
    setFamilies(found.data);
    setSelected([]);
  };

  // Only when the list was cut off does "all" have to go by the rules instead of the list
  const isCutOff = families?.length === MAX_RESULTS;
  const applyToAll = isCutOff && selected.length === MAX_RESULTS;
  const target = applyToAll ? "ALL matching families, also those beyond the list" : `${selected.length} families`;

  const handleSave = async () => {
    if (!field) return;
    const isYear = field.key === ADD_YEAR;
    const question = isYear
      ? `Add ration year ${value} to ${target}?\n\nIt counts towards their 3 rations.`
      : isClearing
        ? `Empty the field "${field.label}" for ${target}?`
        : `Set "${field.label}" to "${showFieldValue(field, value)}" for ${target}?`;
    if (!(await askConfirm(`${question}\n\nThis cannot be undone.`, { confirmLabel: "Yes, change", danger: true }))) return;

    setSaving(true);
    const newValue = isYear ? Number(value) : isClearing ? null : toFieldValue(field, value);
    const saved = await executeBulkOverride(selected, applyToAll, searchedRules, field.key, newValue);
    setSaving(false);
    if (!saved.success) return showMessage(saved.message);
    setResult(`${saved.count} families changed.`);
    setFamilies(null);
    setSelected([]);
    setField(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <ToolPage
      title="Change many at once"
      subtitle="One field for many families"
      width="wide"
      warning="Changes are saved without the normal checks and cannot be undone. Make a full backup first."
      result={result}
      headerButtons={<IconButton icon={BookOpen} label="Field guide" onClick={() => setShowGuide(true)} />}
    >
      <div className="grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] gap-5 items-start">
        <Card title="Find the families" className="space-y-4">
          <RuleEditor
            rules={rules}
            onChange={setRules}
            newRule={NEW_RULE}
            fields={FILTERS}
            operators={OPERATORS}
            getChoices={(key) => FILTERS.find((filter) => filter.value === key)?.choices}
          />
          <Button icon={Search} loading={searching} onClick={handleSearch}>Find families</Button>
        </Card>

        <div className="space-y-5 min-w-0">
          {!families && <EmptyState icon={Search} title="No search yet">Set at least one condition to see the families.</EmptyState>}
          {families?.length === 0 && <EmptyState icon={SearchX} title="No family matches" />}
          {families && families.length > 0 && (
            <>
              {selected.length > 0 && (
                <Card title="Change a field" className="space-y-4">
                  <SelectField
                    label="Field"
                    value={field?.key || ""}
                    options={FIELD_OPTIONS}
                    onChange={(key) => {
                      setField(ALL_FIELDS.find((item) => item.key === key) || null);
                      setValue("");
                      setIsClearing(false);
                    }}
                  />
                  {field && !isClearing && <FieldValueInput field={field} value={value} onChange={setValue} emptyLabel="Choose..." />}
                  {field && field.key !== ADD_YEAR && (
                    <SwitchField label="Empty this field" checked={isClearing} onChange={setIsClearing} />
                  )}
                  <Button variant="danger" loading={saving} disabled={!field || (value === "" && !isClearing)} onClick={handleSave}>
                    Change {applyToAll ? "all matching families" : `${selected.length} families`}
                  </Button>
                </Card>
              )}
              <section>
                <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Choose the families</h2>
                {isCutOff && (
                  <p className="mb-3 text-base text-amber-700 dark:text-amber-400">
                    More than {MAX_RESULTS} may match. If you select all, the ones beyond the list are changed too.
                  </p>
                )}
                <SelectList
                  selected={selected}
                  onChange={setSelected}
                  rows={families.map((family) => ({
                    id: family._id,
                    title: family.fullName,
                    text: `${family.mobileNumber} · ${family.area || family.currentPincode}`,
                    badge: <StatusBadge status={family.status} />,
                  }))}
                />
              </section>
            </>
          )}
        </div>
      </div>
      <SchemaGuideModal isOpen={showGuide} onClose={() => setShowGuide(false)} />
    </ToolPage>
  );
}
