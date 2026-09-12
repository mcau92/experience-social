"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type PendingExperience = { id: string; title: string; end_date: string };

const DISMISS_KEY = "completion-reminder-dismissed-at";

export function CompletionReminderModal({ experiences }: { experiences: PendingExperience[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!experiences.length) return;
    const dismissedAt = sessionStorage.getItem(DISMISS_KEY);
    if (dismissedAt) return;
    setOpen(true);
  }, [experiences.length]);

  function dismiss() {
    sessionStorage.setItem(DISMISS_KEY, String(Date.now()));
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="ui-card w-full max-w-sm space-y-4 p-5">
        <h2 className="text-lg font-semibold">Completa le tue esperienze</h2>
        <p className="ui-muted text-sm">
          {experiences.length === 1
            ? "Hai un'esperienza conclusa: aggiungi foto e un voto per farla comparire nella home."
            : `Hai ${experiences.length} esperienze concluse: aggiungi foto e un voto per farle comparire nella home.`}
        </p>
        <ul className="space-y-2">
          {experiences.slice(0, 3).map((experience) => (
            <li key={experience.id}>
              <Link
                href={`/app/experiences/${experience.id}`}
                onClick={dismiss}
                className="ui-btn-secondary block text-center text-sm"
              >
                Completa &quot;{experience.title}&quot;
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" onClick={dismiss} className="ui-link text-sm">
          Più tardi
        </button>
      </div>
    </div>
  );
}
