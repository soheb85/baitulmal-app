// Turns one row of the old Excel sheets into the fields of a family. Throws when a value cannot be used.

export type ImportRow = {
  rowNumber: number; // As shown in Excel
  name?: unknown;
  gender?: unknown;
  mobileNumber?: unknown;
  aadharNumber?: unknown;
  address?: unknown;
  area?: unknown;
  referredBy?: unknown;
  aidDate?: unknown;
  remarks?: unknown;
};

const DEFAULT_PINCODE = "400024";
const GENDERS: Record<string, "MALE" | "FEMALE"> = { M: "MALE", MALE: "MALE", F: "FEMALE", FEMALE: "FEMALE" };
const DAY_MS = 24 * 60 * 60 * 1000;

export const toText = (cell: unknown) => (cell === undefined || cell === null ? "" : String(cell).trim());

// "+91 90000-00001" and "09000000001" -> "9000000001"
const toMobile = (cell: unknown) => toText(cell).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

// Excel stores a date as the number of days since 30 December 1899. Typed dates are DD/MM/YYYY.
export function toDate(cell: unknown) {
  if (toText(cell) === "") return new Date();
  if (typeof cell === "number") return new Date(Date.UTC(1899, 11, 30) + Math.floor(cell) * DAY_MS);

  const match = toText(cell).match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  const [day, month, year] = match ? match.slice(1).map(Number) : [0, 0, 0];
  const date = new Date(Date.UTC(year, month - 1, day));
  // 31/02/2024 would silently become 2 March
  if (!match || date.getUTCMonth() !== month - 1) throw new Error(`Cannot read the Aid Date "${toText(cell)}". Use DD/MM/YYYY`);
  return date;
}

export function toFamily(row: ImportRow) {
  const aadharNumber = toText(row.aadharNumber).replace(/[\s-]/g, "");
  const mobileNumber = toMobile(row.mobileNumber);
  const gender = GENDERS[toText(row.gender).toUpperCase()];
  const area = toText(row.area);
  const pincode = area.match(/\d{6}$/)?.[0] || DEFAULT_PINCODE;

  if (!toText(row.name)) throw new Error("The name is missing");
  if (!/^\d{12}$/.test(aadharNumber)) throw new Error("The Aadhaar number must have 12 digits");
  if (!/^\d{10}$/.test(mobileNumber)) throw new Error("The mobile number must have 10 digits");
  if (!gender) throw new Error("Male/Female must be Male or Female");
  if (!toText(row.address)) throw new Error("The address is missing");

  return {
    fullName: toText(row.name),
    gender,
    mobileNumber,
    aadharNumber,
    currentAddress: toText(row.address),
    area,
    referencedBy: toText(row.referredBy),
    comments: toText(row.remarks),
    registerDateManual: toDate(row.aidDate),
    currentPincode: pincode,
    aadharPincode: pincode,
  };
}
