"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { SelectField, SwitchField, TextAreaField } from "@/components/ui/Field";
import TextField from "@/components/ui/TextField";
import { toOptions } from "@/lib/format";

export type FamilyMember = {
  id: string;
  name: string;
  relation: "SON" | "DAUGHTER" | "HUSBAND" | "WIFE" | "FATHER" | "MOTHER";
  age: string;
  maritalStatus: "SINGLE" | "MARRIED" | "DIVORCED";
  livesWithFamily: boolean;
  isEarning: boolean;
  occupation: string;
  monthlyIncome: string;
  isStudying: boolean;
  schoolName: string;
  classStandard: string;
  memberNotes: string;
};

const RELATIONS = toOptions(["SON", "DAUGHTER", "HUSBAND", "WIFE", "MOTHER", "FATHER"]);
const MARITAL = toOptions(["SINGLE", "MARRIED", "DIVORCED"]);

type MemberFormProps = { member: FamilyMember; isNew: boolean; onSave: (member: FamilyMember) => void; onCancel: () => void };

export default function MemberForm({ member, isNew, onSave, onCancel }: MemberFormProps) {
  const [draft, setDraft] = useState(member);
  const [error, setError] = useState("");
  const set = (change: Partial<FamilyMember>) => setDraft((prev) => ({ ...prev, ...change }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim() || !draft.age.trim()) return setError("Please enter Name and Age");
    onSave({
      ...draft,
      name: draft.name.trim(),
      // Without a job there is no income to add to the family's total
      occupation: (draft.isEarning && draft.occupation) || "None",
      monthlyIncome: (draft.isEarning && draft.monthlyIncome) || "0",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-bold">{isNew ? "Add family member" : "Edit family member"}</h2>
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <TextField label="Name" value={draft.name} onChange={(e) => set({ name: e.target.value })} />
        <TextField label="Age" inputMode="numeric" value={draft.age} onChange={(e) => set({ age: e.target.value.replace(/\D/g, "").slice(0, 3) })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Relation" options={RELATIONS} value={draft.relation} onChange={(value) => set({ relation: value as FamilyMember["relation"] })} />
        <SelectField label="Marital status" options={MARITAL} value={draft.maritalStatus} onChange={(value) => set({ maritalStatus: value as FamilyMember["maritalStatus"] })} />
      </div>
      <SwitchField label="Lives with the family" checked={draft.livesWithFamily} onChange={(livesWithFamily) => set({ livesWithFamily })} />
      <SwitchField
        label="Earns an income"
        checked={draft.isEarning}
        onChange={(isEarning) => set({ isEarning, isStudying: isEarning ? false : draft.isStudying })}
      />
      {draft.isEarning && (
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Work" value={draft.occupation === "None" ? "" : draft.occupation} onChange={(e) => set({ occupation: e.target.value })} />
          <TextField label="Monthly income (₹)" inputMode="numeric" value={draft.monthlyIncome} onChange={(e) => set({ monthlyIncome: e.target.value.replace(/\D/g, "") })} />
        </div>
      )}
      {!draft.isEarning && (
        <SwitchField label="Is studying" checked={draft.isStudying} onChange={(isStudying) => set({ isStudying })} />
      )}
      {!draft.isEarning && draft.isStudying && (
        <div className="grid grid-cols-2 gap-3">
          <TextField label="School or college" value={draft.schoolName} onChange={(e) => set({ schoolName: e.target.value })} />
          <TextField label="Class" placeholder="For example: 5th" value={draft.classStandard} onChange={(e) => set({ classStandard: e.target.value })} />
        </div>
      )}
      <TextAreaField
        label="Notes (living status, habits, illness)"
        rows={2}
        value={draft.memberNotes}
        onChange={(memberNotes) => set({ memberNotes })}
      />
      {error && <p role="alert" className="text-base font-medium text-red-600 dark:text-red-400">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save member</Button>
      </div>
    </form>
  );
}
