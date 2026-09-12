import type { SharedUser } from "@/lib/domain/experience-shares";
import { experienceVisibilities } from "@/lib/validators/experience";

const visibilityLabels: Record<(typeof experienceVisibilities)[number], string> = {
  private: "Privata",
  friends: "Solo amici",
  public: "Pubblica",
};

type GeneralInfoReadOnlyProps = {
  experience: {
    category: string;
    location_text: string;
    start_date: string;
    end_date: string;
    visibility?: string;
    notes: string | null;
  };
  sharedUsers?: SharedUser[];
  showVisibility?: boolean;
  showSharedWith?: boolean;
  footerNote?: string;
};

export function GeneralInfoReadOnly({
  experience,
  sharedUsers = [],
  showVisibility = false,
  showSharedWith = false,
  footerNote,
}: GeneralInfoReadOnlyProps) {
  return (
    <div className="space-y-3 text-sm">
      <p>
        <span className="ui-muted">Categoria:</span> {experience.category}
      </p>
      <p>
        <span className="ui-muted">Luogo:</span> {experience.location_text}
      </p>
      <p>
        <span className="ui-muted">Date:</span> {experience.start_date} → {experience.end_date}
      </p>
      {showVisibility && experience.visibility ? (
        <p>
          <span className="ui-muted">Visibilità:</span>{" "}
          {visibilityLabels[experience.visibility as (typeof experienceVisibilities)[number]] ?? experience.visibility}
        </p>
      ) : null}
      {experience.notes ? (
        <p>
          <span className="ui-muted">Note:</span> {experience.notes}
        </p>
      ) : null}
      {showSharedWith && sharedUsers.length ? (
        <div>
          <p className="ui-muted mb-1">Condivisa con:</p>
          <ul className="flex flex-wrap gap-2">
            {sharedUsers.map((sharedUser) => (
              <li key={sharedUser.id} className="ui-border rounded-full border px-2 py-1 text-xs">
                {sharedUser.display_name ?? sharedUser.username}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {footerNote ? <p className="ui-muted text-xs">{footerNote}</p> : null}
    </div>
  );
}
