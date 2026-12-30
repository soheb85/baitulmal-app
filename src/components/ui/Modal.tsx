"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  onClose: () => void; // Also called for the Esc key and the phone's back gesture
  label: string;
  // "box" is a small box in the middle, or a sheet at the bottom of a phone. "wide" is larger,
  // "panel" fills the right side, "search" sits near the top.
  layout?: "box" | "wide" | "panel" | "search";
  className?: string;
  children: React.ReactNode;
};

const LAYOUTS = {
  box: "m-auto w-[calc(100%-2.5rem)] max-w-sm p-5 rounded-3xl zoom-in-95 max-sm:w-full max-sm:max-w-none max-sm:mb-0 max-sm:rounded-b-none max-sm:pb-[max(1.25rem,env(safe-area-inset-bottom))] max-sm:[--enter-scale:1] max-sm:slide-in-from-bottom",
  wide: "m-auto w-[calc(100%-1.5rem)] max-w-xl p-5 rounded-3xl zoom-in-95",
  panel: "ml-auto mr-0 my-0 w-[88%] max-w-md h-dvh max-h-none open:flex flex-col slide-in-from-right-10",
  search: "mx-auto mt-3 sm:mt-[12vh] w-[calc(100%-1.5rem)] max-w-xl max-h-[min(36rem,85dvh)] p-0 rounded-3xl open:flex flex-col overflow-hidden slide-in-from-top-4",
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
      // A tap on the dark area closes a panel or the search. Boxes hold questions, so they need an answer.
      onClick={(e) => (layout === "panel" || layout === "search") && e.target === ref.current && onClose()}
      className={cn(
        "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-pop backdrop:bg-green-950/60 backdrop:backdrop-blur-[2px] open:animate-in fade-in",
        LAYOUTS[layout],
        className
      )}
    >
      {open && children}
    </dialog>
  );
}
