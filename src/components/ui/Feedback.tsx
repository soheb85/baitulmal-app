"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

// In-app replacement for the browser's alert() and confirm(). <Feedback /> sits once in
// the root layout; any client code can call showMessage() and askConfirm().

type Message = { text: string; type: "error" | "success" };
type Question = { text: string; confirmLabel: string; danger: boolean; answer: (yes: boolean) => void };
type State = { message: Message | null; question: Question | null };

const EMPTY: State = { message: null, question: null };
let state = EMPTY;
const listeners = new Set<() => void>();

function update(change: Partial<State>) {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function showMessage(text = "Something went wrong.", type: Message["type"] = "error") {
  update({ message: { text, type } });
}

export function askConfirm(text: string, { confirmLabel = "Yes, continue", danger = false } = {}) {
  return new Promise<boolean>((resolve) => {
    state.question?.answer(false);
    update({
      message: null,
      question: {
        text,
        confirmLabel,
        danger,
        answer: (yes) => {
          update({ question: null });
          resolve(yes);
        },
      },
    });
  });
}

export default function Feedback() {
  const { message, question } = useSyncExternalStore(subscribe, () => state, () => EMPTY);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => update({ message: null }), message.type === "error" ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [message]);

  const isError = message?.type === "error";

  return (
    <>
      {message && (
        <div
          role={isError ? "alert" : "status"}
          className={`fixed top-3 inset-x-3 z-[110] max-w-[26rem] mx-auto flex items-start gap-3 pl-4 pr-1 py-1 rounded-2xl shadow-pop text-white animate-in fade-in slide-in-from-top-4 ${
            isError ? "bg-red-700" : "bg-green-700"
          }`}
        >
          {isError ? (
            <AlertCircle className="w-5 h-5 mt-3 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 mt-3 shrink-0" />
          )}
          <p className="flex-1 min-w-0 py-2.5 text-base font-medium break-words">{message.text}</p>
          <button
            type="button"
            aria-label="Close message"
            onClick={() => update({ message: null })}
            className="w-11 h-11 shrink-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <Modal open={Boolean(question)} onClose={() => question?.answer(false)} label="Please confirm">
        <p className="text-base font-medium leading-relaxed whitespace-pre-line break-words">{question?.text}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button type="button" variant="secondary" onClick={() => question?.answer(false)}>
            Cancel
          </Button>
          <Button type="button" variant={question?.danger ? "danger" : "primary"} className="px-3" onClick={() => question?.answer(true)}>
            {question?.confirmLabel}
          </Button>
        </div>
      </Modal>
    </>
  );
}
