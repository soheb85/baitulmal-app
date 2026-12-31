// Columns of the Excel backup that both the export and the restore use
export const YEARS_COLUMN = "Ration Years (This Cycle)";
export const PAST_CYCLES_COLUMN = "Past Cycles";
export const CREATED_COLUMN = "System Created At";
export const PROBLEMS_COLUMN = "Noted Problems";
export const APPROVED_BY_COLUMN = "Approved By";
export const APPROVED_AT_COLUMN = "Approved At";
export const REGISTERED_BY_COLUMN = "Registered By";
// All member fields as JSON. "Detailed Family Members" is for reading only.
// Files made before 2026-12-31 do not have this column, nor the three above it.
export const MEMBERS_COLUMN = "Member Data (for Restore)";
