"use client";

import { useTransition, useState, useEffect, useCallback } from "react";

interface ActionButtonProps {
  action: () => Promise<void>;
  label: string;
  pendingLabel: string;
  successMessage: string;
  className?: string;
}

export function ActionButton({ action, label, pendingLabel, successMessage, className }: ActionButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleClick = useCallback(() => {
    startTransition(async () => {
      await action();
      setToast(successMessage);
    });
  }, [action, successMessage]);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className={`${className ?? "button-primary"} ${isPending ? "opacity-60" : ""}`}
      >
        {isPending ? pendingLabel : label}
      </button>
      {toast && (
        <div className="surface-panel-strong absolute left-0 top-full z-10 mt-2 w-max max-w-xs animate-[fadeIn_0.2s_ease-out] rounded-xl px-4 py-3 text-sm font-medium text-[color:var(--ink)]">
          {toast}
        </div>
      )}
    </div>
  );
}
