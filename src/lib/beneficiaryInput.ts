/* eslint-disable @typescript-eslint/no-explicit-any */

// The only fields the registration / edit form may write. Everything else (status,
// verification cycle, ration history...) has its own action with its own checks.
const FORM_FIELDS = [
  "fullName", "aadharNumber", "mobileNumber", "gender", "husbandStatus",
  "isEarning", "occupation", "monthlyIncome",
  "sons", "daughters", "otherDependents", "earningMembersCount", "totalFamilyIncome",
  "housingType", "rentAmount", "currentAddress", "area", "aadharPincode", "currentPincode",
  "isException", "problems", "comments", "referencedBy", "familyMembersDetail",
];

export function pickFormFields(formData: any): any {
  return Object.fromEntries(
    FORM_FIELDS.filter((key) => formData[key] !== undefined).map((key) => [key, formData[key]])
  );
}
