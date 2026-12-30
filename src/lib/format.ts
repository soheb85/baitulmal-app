// How values are shown on screen

// 123456789012 -> 1234 5678 9012
export const formatAadhaar = (value?: string | number) =>
  value ? String(value).replace(/(\d{4})(?=\d)/g, "$1 ") : "N/A";

export const formatDate = (value?: string | Date | null) =>
  value ? new Date(value).toLocaleDateString("en-IN") : "N/A";

// 125000 -> ₹1,25,000
export const formatRupees = (value?: string | number | null) => `₹${(Number(value) || 0).toLocaleString("en-IN")}`;

// A choice for selects: { value: "NOT_MARRIED", label: "Not married" }
export const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: formatLabel(value) }));

// NOT_MARRIED -> Not married
export const formatLabel = (value?: string | null) => {
  if (!value) return "N/A";
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};
