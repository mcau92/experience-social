import type { SharedUser } from "@/lib/domain/experience-shares";

type ShareAvatarStackProps = {
  users: SharedUser[];
  // Lets callers opt out of the default corner overlay when it would collide with other UI (e.g. an action button).
  className?: string;
};

// Small avatar stack for the users an experience is shared with; native title attr gives a hover tooltip without JS.
export function ShareAvatarStack({ users, className = "absolute right-3 top-3 flex -space-x-2" }: ShareAvatarStackProps) {
  if (!users.length) return null;

  const visible = users.slice(0, 4);
  const extraCount = users.length - visible.length;

  return (
    <div className={className}>
      {visible.map((user) => (
        <div
          key={user.id}
          title={user.display_name ?? user.username ?? "Utente"}
          className="relative h-7 w-7 overflow-hidden rounded-full bg-black/10 ring-2 ring-[var(--surface)]"
        >
          {user.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar_url}
              alt={user.display_name ?? user.username ?? "Utente"}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>
      ))}
      {extraCount > 0 ? (
        <div
          title={`+${extraCount} altri`}
          className="relative flex h-7 w-7 items-center justify-center rounded-full bg-black/10 text-[10px] font-semibold ring-2 ring-[var(--surface)]"
        >
          +{extraCount}
        </div>
      ) : null}
    </div>
  );
}
