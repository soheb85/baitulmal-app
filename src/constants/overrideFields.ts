// The fields that "Change one field" and "Change many at once" can write

export type OverrideField = {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "boolean" | "select";
  options?: string[];
};

export const OVERRIDE_GROUPS: { title: string; fields: OverrideField[] }[] = [
  {
    title: "Person",
    fields: [
      { label: "Full name", key: "fullName", type: "text" },
      { label: "Mobile number", key: "mobileNumber", type: "text" },
      { label: "Aadhaar number", key: "aadharNumber", type: "text" },
      { label: "Gender", key: "gender", type: "select", options: ["FEMALE", "MALE"] },
      { label: "Marital status", key: "husbandStatus", type: "select", options: ["ALIVE", "WIDOW", "ABANDONED", "DIVORCED", "DISABLED", "NOT_MARRIED", "OTHERS"] },
    ],
  },
  {
    title: "Income and home",
    fields: [
      { label: "Applicant earns", key: "isEarning", type: "boolean" },
      { label: "Occupation", key: "occupation", type: "text" },
      { label: "Monthly income", key: "monthlyIncome", type: "number" },
      { label: "Total family income", key: "totalFamilyIncome", type: "number" },
      { label: "Housing", key: "housingType", type: "select", options: ["OWN", "RENT"] },
      { label: "Rent", key: "rentAmount", type: "number" },
      { label: "Current address", key: "currentAddress", type: "text" },
      { label: "Area", key: "area", type: "text" },
      { label: "Current pincode", key: "currentPincode", type: "text" },
      { label: "Aadhaar pincode", key: "aadharPincode", type: "text" },
    ],
  },
  {
    title: "Family counts",
    fields: [
      { label: "Sons", key: "sons", type: "number" },
      { label: "Daughters", key: "daughters", type: "number" },
      { label: "Other dependents", key: "otherDependents", type: "number" },
      { label: "Earning members", key: "earningMembersCount", type: "number" },
    ],
  },
  {
    title: "Office",
    fields: [
      { label: "Status", key: "status", type: "select", options: ["ACTIVE", "BLACKLISTED", "ON_HOLD"] },
      { label: "Special exception", key: "isException", type: "boolean" },
      { label: "Referred by", key: "referencedBy", type: "text" },
      { label: "Rejection reason", key: "rejectionReason", type: "text" },
      { label: "Rejected by", key: "rejectionBy", type: "text" },
      { label: "Comments", key: "comments", type: "text" },
      { label: "Register date", key: "registerDateManual", type: "date" },
    ],
  },
  {
    title: "Verification cycle",
    fields: [
      { label: "Cycle start", key: "verificationCycle.startDate", type: "date" },
      { label: "Cycle end", key: "verificationCycle.endDate", type: "date" },
      { label: "Fully verified", key: "verificationCycle.isFullyVerified", type: "boolean" },
    ],
  },
  {
    title: "Today's queue",
    fields: [
      { label: "Queue status", key: "todayStatus.status", type: "select", options: ["CHECKED_IN", "COLLECTED"] },
      { label: "Token number", key: "todayStatus.tokenNumber", type: "number" },
      { label: "Queue date (YYYY-MM-DD)", key: "todayStatus.queueDate", type: "text" },
      { label: "Check-in time", key: "todayStatus.date", type: "date" },
      { label: "Queue year", key: "todayStatus.year", type: "number" },
      { label: "Check-in note", key: "todayStatus.tempNote", type: "text" },
    ],
  },
];

export const MEMBER_FIELDS: OverrideField[] = [
  { label: "Name", key: "name", type: "text" },
  { label: "Relation", key: "relation", type: "select", options: ["SON", "DAUGHTER", "HUSBAND", "WIFE", "FATHER", "MOTHER"] },
  { label: "Age", key: "age", type: "text" },
  { label: "Marital status", key: "maritalStatus", type: "select", options: ["SINGLE", "MARRIED", "DIVORCED"] },
  { label: "Lives with the family", key: "livesWithFamily", type: "boolean" },
  { label: "Earns", key: "isEarning", type: "boolean" },
  { label: "Occupation", key: "occupation", type: "text" },
  { label: "Monthly income", key: "monthlyIncome", type: "text" },
  { label: "Studies", key: "isStudying", type: "boolean" },
  { label: "School", key: "schoolName", type: "text" },
  { label: "Class", key: "classStandard", type: "text" },
  { label: "Notes", key: "memberNotes", type: "text" },
];

export const HISTORY_FIELDS: OverrideField[] = [
  { label: "Year", key: "year", type: "number" },
  { label: "Status", key: "status", type: "text" },
  { label: "Token number", key: "tokenNumber", type: "number" },
  { label: "Date", key: "date", type: "date" },
];
