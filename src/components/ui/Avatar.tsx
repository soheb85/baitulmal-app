import { cn } from "@/lib/utils";

const SIZES = { md: "w-11 h-11 text-base rounded-xl", lg: "w-16 h-16 text-2xl rounded-2xl" };

// "Amina Bi Shaikh" -> AS
function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter((word) => /^\p{L}/u.test(word));
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => word?.charAt(0) ?? "").join("").toUpperCase();
}

// The initials of a person. The name always stands next to it, so screen readers skip this.
export default function Avatar({ name, size = "md", blocked }: { name: string; size?: keyof typeof SIZES; blocked?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "shrink-0 inline-flex items-center justify-center font-semibold",
        SIZES[size],
        blocked
          ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
          : "bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200"
      )}
    >
      {getInitials(name || "") || "?"}
    </span>
  );
}
