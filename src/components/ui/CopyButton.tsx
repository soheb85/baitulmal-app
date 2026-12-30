"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

// Shows a number; a tap copies it
export default function CopyButton({ value, children, label }: { value: string; children: React.ReactNode; label: string }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation(); // The row around it may be clickable too
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Phones allow copying only on https. The number stays readable on screen.
    }
  };

  return (
    <button
      type="button"
      title={label}
      onClick={handleCopy}
      className="-mx-2 px-2 min-h-11 inline-flex items-center gap-2 rounded-lg tabular-nums hover:bg-gray-100 dark:hover:bg-gray-800"
    >
      {children}
      <Icon className={`w-4 h-4 shrink-0 ${copied ? "text-green-600" : "text-gray-400"}`} />
      <span className="sr-only">{copied ? "Copied" : label}</span>
    </button>
  );
}
