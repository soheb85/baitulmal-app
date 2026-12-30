"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  onClose: () => void; // Also called for the Esc key and the phone's back gesture
  label: string;
  // "box" is a small box in the middle, "wide" a larger one, "panel" a full-height panel on the right
  layout?: "box" | "wide" | "panel";
  className?: string;
  children: React.ReactNode;
};

const LAYOUTS = {
  box: "m-auto w-[calc(100%-2.5rem)] max-w-sm p-5 rounded-2xl zoom-in-95",
  wide: "m-auto w-[calc(100%-1.5rem)] max-w-xl p-5 rounded-2xl zoom-in-95",
  panel: "ml-auto mr-0 my-0 w-[88%] max-w-md h-dvh max-h-none open:flex flex-col slide-in-from-right-10",
};

// The browser's own <dialog>: it keeps focus inside and stays above everything else
export default function Modal({ open, onClose, label, layout = "box", className, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      // Esc must go through onClose, so the page's own state stays in step
      onCancel={(e) => {
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      // A tap on the dark area closes a panel. Boxes hold questions, so they need an answer.
      onClick={(e) => layout === "panel" && e.target === ref.current && onClose()}
      className={cn(
        "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-xl backdrop:bg-black/60 open:animate-in fade-in",
        LAYOUTS[layout],
        className
      )}
    >
      {open && children}
    </dialog>
  );
}
