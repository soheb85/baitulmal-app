// Builds search filters for the database. Typed text is escaped, so characters like
// "(" or "+" are searched for as they are and cannot break the query.

export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const contains = (text: string) => ({ $regex: escapeRegex(text), $options: "i" });

// Every word must appear, in any order: "Khan Ali" finds "Ali Khan"
export const hasEveryWord = (field: string, text: string) => ({
  $and: text.trim().split(/\s+/).map((word) => ({ [field]: contains(word) })),
});

// Name in any word order, or part of the Aadhaar or mobile number, typed with or without spaces
export function matchesFamily(text: string) {
  const search = text.trim().slice(0, 100);
  const digits = search.replace(/[\s-]/g, "");
  const filters: Record<string, unknown>[] = [hasEveryWord("fullName", search)];
  if (/^\d+$/.test(digits)) filters.push({ aadharNumber: contains(digits) }, { mobileNumber: contains(digits) });
  return filters;
}
