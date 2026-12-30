/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, Home, Pencil, Plus, Save, ShieldCheck, Trash2, UserPlus, Users, X } from "lucide-react";
import { checkAadharDuplicate } from "@/app/actions/checkAadhar";
import { registerBeneficiary } from "@/app/actions/registerBeneficiary";
import { updateBeneficiary } from "@/app/actions/updateBeneficiary";
import MemberForm, { type FamilyMember } from "@/components/forms/MemberForm";
import ActionBar from "@/components/ui/ActionBar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import DetailRow from "@/components/ui/DetailRow";
import EmptyState from "@/components/ui/EmptyState";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import { SelectField, SwitchField, TextAreaField } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import Modal from "@/components/ui/Modal";
import NavigationLoader from "@/components/ui/NavigationLoader";
import Notice from "@/components/ui/Notice";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Segmented from "@/components/ui/Segmented";
import TextField from "@/components/ui/TextField";
import { ALLOWED_PINCODES } from "@/constants/eligibility";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { formatLabel, formatRupees, toOptions } from "@/lib/format";

const PROBLEM_TAGS = ["Widow", "No Income", "Medical Issue", "Disabled Husband", "Orphans", "Debts", "Large Family", "Rented House"];
const HUSBAND_STATUSES = toOptions(["ALIVE", "WIDOW", "DISABLED", "ABANDONED", "DIVORCED", "NOT_MARRIED", "OTHERS"]);
const AREAS = ["Kurla-400024", "Saki Naka-400072", "Bandra-400050"];
const STEPS = ["Identity", "Home", "Family", "Needs"];

const generateUniqueId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `member-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const onlyDigits = (value: string, max = 9) => value.replace(/\D/g, "").slice(0, max);

const newMember = (): FamilyMember => ({
  id: generateUniqueId(),
  name: "",
  relation: "SON",
  age: "",
  maritalStatus: "SINGLE",
  livesWithFamily: true,
  isEarning: false,
  occupation: "",
  monthlyIncome: "",
  isStudying: false,
  schoolName: "",
  classStandard: "",
  memberNotes: "",
});

const getInitialForm = (data: any, isEditMode: boolean) => ({
  fullName: data?.fullName || "",
  aadharNumber: data?.aadharNumber || "",
  mobileNumber: data?.mobileNumber || "",
  gender: data?.gender || "FEMALE",
  husbandStatus: data?.husbandStatus || "ALIVE",
  isEarning: data?.isEarning || false,
  occupation: data?.occupation || "",
  monthlyIncome: data?.monthlyIncome || "",
  sons: data?.sons || 0,
  daughters: data?.daughters || 0,
  otherDependents: data?.otherDependents || 0,
  earningMembersCount: data?.earningMembersCount || 0,
  totalFamilyIncome: data?.totalFamilyIncome || 0,
  housingType: data?.housingType || "OWN",
  rentAmount: data?.rentAmount || 0,
  currentAddress: data?.currentAddress || "",
  area: data?.area || "",
  aadharPincode: data?.aadharPincode || "",
  currentPincode: data?.currentPincode || "400024",
  isException: isEditMode ? data?.isException || false : false,
  problems: (data?.problems || []) as string[],
  comments: data?.comments || "",
  referencedBy: data?.referencedBy || "",
});

type FormData = ReturnType<typeof getInitialForm>;
type Errors = Partial<Record<keyof FormData, string>>;

// One list of errors per step. The server checks the same rules again.
function getErrors(form: FormData): Errors[] {
  const identity: Errors = {};
  if (!form.fullName.trim()) identity.fullName = "Enter the full name";
  if (form.aadharNumber.length !== 12) identity.aadharNumber = `Needs 12 digits, has ${form.aadharNumber.length}`;
  if (form.mobileNumber.length !== 10) identity.mobileNumber = `Needs 10 digits, has ${form.mobileNumber.length}`;

  const home: Errors = {};
  if (!form.currentAddress.trim()) home.currentAddress = "Enter the address";
  if (!form.area.trim()) home.area = "Enter the area";
  if (form.aadharPincode.length !== 6) home.aadharPincode = "Needs 6 digits";
  if (form.currentPincode.length !== 6) home.currentPincode = "Needs 6 digits";
  else if (!form.isException && !ALLOWED_PINCODES.includes(form.currentPincode)) {
    home.currentPincode = `Not an eligible area (${ALLOWED_PINCODES.join(", ")})`;
  }
  return [identity, home, {}, {}];
}

const hasErrors = (errors: Errors) => Object.keys(errors).length > 0;

type RegisterFormProps = {
  initialData?: any;
  isEditMode?: boolean;
  doneUrl?: string; // Where to go after saving or cancelling
};

export default function RegisterForm({ initialData, isEditMode = false, doneUrl = "/" }: RegisterFormProps) {
  const { isNavigating, handleBack } = useBackNavigation("/");

  const [formData, setFormData] = useState<FormData>(() => getInitialForm(initialData, isEditMode));
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(
    () =>
      initialData?.familyMembersDetail?.map((m: any) => ({ ...newMember(), ...m, id: m.id || m._id || generateUniqueId() })) || []
  );
  const [isDirty, setIsDirty] = useState(false);
  const [step, setStep] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]); // Steps that show their errors
  const [editingMember, setEditingMember] = useState<{ member: FamilyMember; isNew: boolean } | null>(null);
  const [customProblem, setCustomProblem] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [duplicate, setDuplicate] = useState<{ message: string; name?: string; mobileNumber?: string; rationCount?: number } | null>(null);
  const justMoved = useRef(false);

  const set = (change: Partial<FormData>) => {
    setIsDirty(true);
    setFormData((prev) => ({ ...prev, ...change }));
  };

  useEffect(() => {
    let outdated = false;
    const checkAadhar = async () => {
      setDuplicate(null);
      if (formData.aadharNumber.length !== 12) return;
      if (isEditMode && formData.aadharNumber === initialData?.aadharNumber) return;
      const res = await checkAadharDuplicate(formData.aadharNumber);
      if (!outdated && res.exists) setDuplicate({ ...res, message: res.message || "Aadhaar number already registered" });
    };
    checkAadhar();
    return () => {
      outdated = true;
    };
  }, [formData.aadharNumber, isEditMode, initialData]);

  const goToStep = (next: number) => {
    justMoved.current = true;
    setTimeout(() => (justMoved.current = false), 600);
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const changeMembers = (list: FamilyMember[]) => {
    setFamilyMembers(list);
    set({
      sons: list.filter((m) => m.relation === "SON").length,
      daughters: list.filter((m) => m.relation === "DAUGHTER").length,
      otherDependents: list.filter((m) => ["FATHER", "MOTHER", "HUSBAND", "WIFE"].includes(m.relation)).length,
    });
  };

  const saveMember = (member: FamilyMember) => {
    changeMembers(
      editingMember?.isNew ? [...familyMembers, member] : familyMembers.map((m) => (m.id === member.id ? member : m))
    );
    setEditingMember(null);
  };

  const removeMember = async (member: FamilyMember) => {
    if (!(await askConfirm(`Remove ${member.name} from this family?`, { confirmLabel: "Remove", danger: true }))) return;
    changeMembers(familyMembers.filter((m) => m.id !== member.id));
  };

  const toggleProblem = (tag: string) =>
    set({ problems: formData.problems.includes(tag) ? formData.problems.filter((t) => t !== tag) : [...formData.problems, tag] });

  const addCustomProblem = () => {
    const trimmed = customProblem.trim();
    if (!trimmed) return;
    if (!formData.problems.includes(trimmed)) set({ problems: [...formData.problems, trimmed] });
    setCustomProblem("");
  };

  const errors = getErrors(formData);
  const isBlocked = (index: number) => hasErrors(errors[index]) || (index === 0 && Boolean(duplicate));
  const shown: Errors = checkedSteps.includes(step) ? errors[step] : {};

  const familyIncome = familyMembers.reduce((sum, m) => sum + Number(m.monthlyIncome || 0), 0);
  const totalIncome = familyIncome + Number(formData.monthlyIncome || 0);
  const totalEarners = familyMembers.filter((m) => m.isEarning).length + (formData.isEarning ? 1 : 0);

  const handleNext = () => {
    setCheckedSteps((prev) => [...prev, step]);
    if (!isBlocked(step)) goToStep(step + 1);
  };

  const handleSave = async () => {
    const firstBlocked = STEPS.findIndex((_, index) => isBlocked(index));
    if (firstBlocked !== -1) {
      setCheckedSteps(STEPS.map((_, index) => index));
      goToStep(firstBlocked);
      return showMessage(duplicate && firstBlocked === 0 ? duplicate.message : "Please correct the marked fields.");
    }

    setLoading(true);
    const finalData = {
      ...formData,
      familyMembersDetail: familyMembers,
      earningMembersCount: totalEarners,
      totalFamilyIncome: totalIncome,
    };
    const result =
      isEditMode && initialData?._id ? await updateBeneficiary(initialData._id, finalData) : await registerBeneficiary(finalData);
    setLoading(false);

    if (!result.success) return showMessage(result.message);
    setIsDirty(false);
    if (isEditMode) {
      showMessage(result.message, "success");
      handleBack(doneUrl);
    } else {
      setIsRegistered(true);
      window.scrollTo({ top: 0 });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // A double tap on "Next" must not also press "Register", which appears in the same place
    if (justMoved.current) return;
    if (step < STEPS.length - 1) handleNext();
    else handleSave();
  };

  const handleCancel = async () => {
    if (isDirty && !(await askConfirm("Leave without saving? What you typed will be lost.", { confirmLabel: "Leave", danger: true }))) return;
    handleBack(doneUrl);
  };

  const startAnother = () => {
    setFormData(getInitialForm(undefined, false));
    setFamilyMembers([]);
    setCheckedSteps([]);
    setIsDirty(false);
    setIsRegistered(false);
    goToStep(0);
  };

  if (isNavigating) return <NavigationLoader message="Just a moment..." />;

  if (isRegistered) {
    return (
      <PageBody width="narrow" className="max-w-lg py-16 text-center animate-in fade-in zoom-in-95">
        <CheckCircle2 className="w-16 h-16 mx-auto text-green-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Family registered</h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-300 break-words">{formData.fullName} is registered and verified for 3 years.</p>
        </div>
        <div className="space-y-3">
          <Button icon={ShieldCheck} onClick={() => handleBack(`/distribution/check-in?search=${formData.aadharNumber}`)}>
            Check in now
          </Button>
          <Button variant="secondary" icon={UserPlus} onClick={startAnother}>Register another family</Button>
          <Button variant="secondary" icon={Home} onClick={() => handleBack("/")}>Go home</Button>
        </div>
      </PageBody>
    );
  }

  const isLastStep = step === STEPS.length - 1;
  const customProblems = formData.problems.filter((p) => !PROBLEM_TAGS.includes(p));

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="w-full">
        <PageHeader
          title={isEditMode ? "Edit family" : "Register family"}
          subtitle={isEditMode ? initialData?.fullName : "New registration"}
          onBack={handleCancel}
        />

        <PageBody width="narrow">
          <ol className="grid grid-cols-4 gap-2">
            {STEPS.map((name, index) => {
              const isCurrent = index === step;
              const isWrong = checkedSteps.includes(index) && isBlocked(index);
              const isDone = !isWrong && (isEditMode || checkedSteps.includes(index));
              return (
                <li key={name}>
                  <button
                    type="button"
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => goToStep(index)}
                    className={`w-full min-h-11 pt-2 border-t-4 flex items-center gap-1.5 text-sm sm:text-base font-medium ${
                      isCurrent
                        ? "border-green-700 text-gray-900 dark:text-white"
                        : isWrong
                          ? "border-red-500 dark:border-red-500 text-red-700 dark:text-red-400"
                          : isDone
                            ? "border-green-300 dark:border-green-800 text-gray-600 dark:text-gray-300"
                            : "border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {isWrong ? <AlertTriangle className="w-4 h-4 shrink-0" /> : isDone && !isCurrent && <Check className="w-4 h-4 shrink-0" />}
                    {name}
                  </button>
                </li>
              );
            })}
          </ol>

          {step === 0 && (
            <div className="space-y-4 animate-in fade-in">
              <TextField label="Full name" autoComplete="off" value={formData.fullName} error={shown.fullName} onChange={(e) => set({ fullName: e.target.value })} />
              <div className="grid sm:grid-cols-2 gap-4">
                <TextField
                  label="Aadhaar number (12 digits)"
                  inputMode="numeric"
                  autoComplete="off"
                  value={formData.aadharNumber}
                  error={shown.aadharNumber}
                  valid={formData.aadharNumber.length === 12 && !duplicate}
                  trailing={<span className="text-sm text-gray-400 tabular-nums">{formData.aadharNumber.length}</span>}
                  onChange={(e) => set({ aadharNumber: onlyDigits(e.target.value, 12) })}
                />
                <TextField
                  label="Mobile number (10 digits)"
                  inputMode="numeric"
                  autoComplete="off"
                  value={formData.mobileNumber}
                  error={shown.mobileNumber}
                  valid={formData.mobileNumber.length === 10}
                  trailing={<span className="text-sm text-gray-400 tabular-nums">{formData.mobileNumber.length}</span>}
                  onChange={(e) => set({ mobileNumber: onlyDigits(e.target.value, 10) })}
                />
              </div>
              {duplicate && (
                <Notice tone="danger" icon={AlertTriangle} title="Aadhaar already registered">
                  <p>{duplicate.message}</p>
                  <p>Name: {duplicate.name || "Unknown"}</p>
                  <p>Mobile: {duplicate.mobileNumber || "N/A"}</p>
                  <p>Rations collected: {duplicate.rationCount ?? 0}</p>
                </Notice>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <SelectField label="Gender" options={toOptions(["FEMALE", "MALE"])} value={formData.gender} onChange={(gender) => set({ gender })} />
                <SelectField label="Husband status" options={HUSBAND_STATUSES} value={formData.husbandStatus} onChange={(husbandStatus) => set({ husbandStatus })} />
              </div>
              <SwitchField
                label="The applicant earns an income"
                checked={formData.isEarning}
                onChange={(isEarning) => set(isEarning ? { isEarning } : { isEarning, occupation: "", monthlyIncome: "" })}
              />
              {formData.isEarning && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <TextField label="Work" placeholder="For example: tailor" value={formData.occupation} onChange={(e) => set({ occupation: e.target.value })} />
                  <TextField label="Monthly income (₹)" inputMode="numeric" value={formData.monthlyIncome} onChange={(e) => set({ monthlyIncome: onlyDigits(e.target.value) })} />
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <TextAreaField
                label="Current address"
                rows={2}
                placeholder="Building, room number, locality"
                value={formData.currentAddress}
                error={shown.currentAddress}
                onChange={(currentAddress) => set({ currentAddress })}
              />
              <TextField label="Area" list="area-options" placeholder="For example: Kurla-400024" value={formData.area} error={shown.area} onChange={(e) => set({ area: e.target.value })} />
              <datalist id="area-options">{AREAS.map((area) => <option key={area} value={area} />)}</datalist>
              <div className="grid grid-cols-2 gap-4">
                <TextField label="Current pincode" inputMode="numeric" value={formData.currentPincode} error={shown.currentPincode} onChange={(e) => set({ currentPincode: onlyDigits(e.target.value, 6) })} />
                <TextField label="Pincode on Aadhaar" inputMode="numeric" value={formData.aadharPincode} error={shown.aadharPincode} onChange={(e) => set({ aadharPincode: onlyDigits(e.target.value, 6) })} />
              </div>
              <SwitchField
                label="Special Case Exception"
                description="Allow this family although it lives outside the eligible pincodes"
                checked={formData.isException}
                onChange={(isException) => set({ isException })}
              />
              <div>
                <p className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">House</p>
                <Segmented
                  label="House"
                  value={formData.housingType}
                  onChange={(housingType) => set(housingType === "OWN" ? { housingType, rentAmount: 0 } : { housingType })}
                  options={[{ value: "OWN", label: "Own house" }, { value: "RENT", label: "Rented" }]}
                />
              </div>
              {formData.housingType === "RENT" && (
                <TextField label="Monthly rent (₹)" inputMode="numeric" value={formData.rentAmount || ""} onChange={(e) => set({ rentAmount: Number(onlyDigits(e.target.value)) })} />
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3 animate-in fade-in">
              {familyMembers.length === 0 && (
                <EmptyState icon={Users} title="No members added yet">Add everyone who depends on this family.</EmptyState>
              )}
              <ul className="space-y-3">
                {familyMembers.map((member) => (
                  <li key={member.id} className="flex items-center gap-2 p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-semibold text-gray-900 dark:text-white break-words">{member.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 break-words">
                        {formatLabel(member.relation)}, {member.age} yrs
                        {member.isEarning ? `, earns ${formatRupees(member.monthlyIncome)}` : member.isStudying ? `, studying ${member.classStandard}` : ""}
                      </p>
                    </div>
                    <IconButton icon={Pencil} label={`Edit ${member.name}`} onClick={() => setEditingMember({ member, isNew: false })} />
                    <IconButton icon={Trash2} label={`Remove ${member.name}`} className="text-red-600 dark:text-red-400" onClick={() => removeMember(member)} />
                  </li>
                ))}
              </ul>
              <Button type="button" variant="secondary" icon={UserPlus} onClick={() => setEditingMember({ member: newMember(), isNew: true })}>
                Add member
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 animate-in fade-in">
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Problems the family faces</p>
                <div className="flex flex-wrap gap-2">
                  {[...PROBLEM_TAGS, ...customProblems].map((tag) => {
                    const isOn = formData.problems.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={isOn}
                        onClick={() => toggleProblem(tag)}
                        className={`max-w-full min-h-11 px-4 inline-flex items-center gap-2 rounded-full border text-base transition ${
                          isOn
                            ? "bg-green-700 border-green-700 dark:border-green-700 text-white font-medium"
                            : "border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {isOn && <Check className="w-4 h-4 shrink-0" />}
                        <span className="min-w-0 break-words">{tag}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex items-end gap-2">
                  <div className="flex-1 min-w-0">
                    <TextField
                      label="Another problem"
                      value={customProblem}
                      onChange={(e) => setCustomProblem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key !== "Enter") return;
                        e.preventDefault(); // Enter would send the whole form
                        addCustomProblem();
                      }}
                    />
                  </div>
                  <Button type="button" variant="secondary" icon={Plus} className="w-auto" onClick={addCustomProblem}>Add</Button>
                </div>
              </div>
              <TextField label="Referenced by" placeholder="Name" value={formData.referencedBy} onChange={(e) => set({ referencedBy: e.target.value })} />
              <TextAreaField label="Admin notes" value={formData.comments} onChange={(comments) => set({ comments })} />
              <Card title="Check before saving">
                <dl className="divide-y divide-gray-100 dark:divide-gray-800">
                  <DetailRow label="Name">{formData.fullName || "Missing"}</DetailRow>
                  <DetailRow label="Mobile">{formData.mobileNumber || "Missing"}</DetailRow>
                  <DetailRow label="Pincode">{formData.currentPincode}{formData.isException && " (exception)"}</DetailRow>
                  <DetailRow label="Members">{familyMembers.length}</DetailRow>
                  <DetailRow label="Earning">{totalEarners}</DetailRow>
                  <DetailRow label="Family income">{formatRupees(totalIncome)} / month</DetailRow>
                </dl>
              </Card>
            </div>
          )}
        </PageBody>

        <ActionBar>
          <div className="flex gap-3">
            {step === 0 ? (
              <IconButton icon={X} label="Cancel" className="w-13 h-13 rounded-2xl" onClick={handleCancel} />
            ) : (
              <IconButton icon={ArrowLeft} label="Previous step" className="w-13 h-13 rounded-2xl" onClick={() => goToStep(step - 1)} />
            )}
            {!isLastStep && (
              <Button key="next" type="submit" variant={isEditMode ? "secondary" : "primary"} icon={ArrowRight} disabled={loading}>
                Next
              </Button>
            )}
            {(isEditMode || isLastStep) && (
              <Button key="save" type={isLastStep ? "submit" : "button"} icon={Save} loading={loading} onClick={isLastStep ? undefined : handleSave}>
                {isEditMode ? "Save" : "Register family"}
              </Button>
            )}
          </div>
        </ActionBar>
      </form>

      <Modal open={editingMember !== null} onClose={() => setEditingMember(null)} label="Family member" layout="wide">
        {editingMember && (
          <MemberForm {...editingMember} onSave={saveMember} onCancel={() => setEditingMember(null)} />
        )}
      </Modal>
    </>
  );
}
