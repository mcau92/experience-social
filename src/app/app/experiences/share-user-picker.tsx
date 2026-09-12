"use client";

import { useState } from "react";
import type { SharedUser } from "@/lib/domain/experience-shares";

export function ShareUserPicker({ initialSelected = [] }: { initialSelected?: SharedUser[] }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SharedUser[]>([]);
  const [selected, setSelected] = useState<SharedUser[]>(initialSelected);

  async function handleSearch(value: string) {
    setQuery(value);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }
    const response = await fetch(`/api/users/search?q=${encodeURIComponent(value)}`);
    const data = await response.json();
    setResults((data.users ?? []) as SharedUser[]);
  }

  function addUser(user: SharedUser) {
    setSelected((prev) => (prev.some((item) => item.id === user.id) ? prev : [...prev, user]));
    setQuery("");
    setResults([]);
  }

  function removeUser(id: string) {
    setSelected((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium">Condividi con</label>

      {selected.length ? (
        <ul className="flex flex-wrap gap-2">
          {selected.map((user) => (
            <li
              key={user.id}
              className="ui-border flex items-center gap-2 rounded-full border py-1 pl-1 pr-2 text-xs"
            >
              <span className="relative h-6 w-6 flex-shrink-0 overflow-hidden rounded-full bg-black/10">
                {user.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : null}
              </span>
              <span>{user.display_name ?? user.username}</span>
              <button type="button" onClick={() => removeUser(user.id)} className="ui-muted" aria-label="Rimuovi">
                ×
              </button>
              <input type="hidden" name="shared_with_user_ids" value={user.id} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-muted text-xs">Nessuno per ora: l&apos;esperienza resta visibile solo secondo la visibilità scelta.</p>
      )}

      <input
        value={query}
        onChange={(event) => handleSearch(event.target.value)}
        placeholder="Cerca per nome o username..."
        className="ui-input"
      />

      {results.length ? (
        <ul className="ui-card max-h-48 overflow-y-auto p-1">
          {results
            .filter((user) => !selected.some((item) => item.id === user.id))
            .map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => addUser(user)}
                  className="flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm hover:bg-black/5"
                >
                  <span className="relative h-7 w-7 flex-shrink-0 overflow-hidden rounded-full bg-black/10">
                    {user.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <span>
                    {user.display_name ?? user.username}
                    {user.username ? <span className="ui-muted"> · @{user.username}</span> : null}
                  </span>
                </button>
              </li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}
