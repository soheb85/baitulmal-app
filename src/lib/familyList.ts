import { getPageCount, readPaging } from "@/lib/pagination";
import Beneficiary from "@/models/Beneficiary";

// Server only. One page of families, shared by the family list, Smart Explorer and master search.

// What a list row shows. Full records are loaded one at a time, by the profile.
const ROW_FIELDS =
  "fullName aadharNumber mobileNumber area currentPincode status isException isEarning totalFamilyIncome distributedYears verificationCycle todayStatus createdAt";

export type FamilyRow = {
  _id: string;
  fullName: string;
  aadharNumber: string;
  mobileNumber: string;
  area?: string;
  currentPincode: string;
  status: string;
  isException?: boolean;
  isEarning?: boolean;
  totalFamilyIncome?: number;
  distributedYears?: number[];
  verificationCycle?: { endDate?: string; extraYear?: boolean };
  todayStatus?: { status?: string | null; queueDate?: string; tokenNumber?: number };
  createdAt?: string;
};

// _id last, so families with the same name or time keep their place between pages
const SORTS = {
  NEWEST: { createdAt: -1, _id: -1 },
  OLDEST: { createdAt: 1, _id: 1 },
  NAME: { fullName: 1, _id: 1 },
} as const;
export type FamilySort = keyof typeof SORTS;

export async function getFamilyPage(
  filter: Record<string, unknown>,
  paging: { page: number; pageSize: number; sort?: FamilySort }
) {
  const { page: wanted, pageSize } = readPaging(paging.page, paging.pageSize);
  const total = await Beneficiary.countDocuments(filter);
  const page = Math.min(wanted, getPageCount(total, pageSize)); // The last page can disappear after a deletion

  const rows = await Beneficiary.find(filter)
    .select(ROW_FIELDS)
    .collation({ locale: "en" }) // Sorts "ali" next to "Ali"
    .sort(SORTS[paging.sort ?? "NEWEST"] ?? SORTS.NEWEST)
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .lean();

  return { rows: JSON.parse(JSON.stringify(rows)) as FamilyRow[], total, page, pageSize };
}
