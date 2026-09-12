import type { SharedUser } from "@/lib/domain/experience-shares";
import { experienceVisibilities } from "@/lib/validators/experience";
import { ShareUserPicker } from "@/app/app/experiences/share-user-picker";

const visibilityLabels: Record<(typeof experienceVisibilities)[number], string> = {
  private: "Privata",
  friends: "Solo amici",
  public: "Pubblica",
};

type ExperienceFormProps = {
  action: (formData: FormData) => void;
  submitLabel: string;
  experienceId?: string;
  defaultValues?: {
    title?: string;
    category?: string;
    start_date?: string;
    end_date?: string;
    location_text?: string;
    notes?: string;
    visibility?: string;
  };
  sharedUsers?: SharedUser[];
};

export function ExperienceForm({ action, submitLabel, experienceId, defaultValues, sharedUsers = [] }: ExperienceFormProps) {
  return (
    <form action={action} className="ui-card space-y-4 p-5">
      {experienceId ? <input type="hidden" name="experience_id" value={experienceId} /> : null}

      <div className="grid gap-2">
        <label htmlFor="title" className="text-sm font-medium">
          Titolo
        </label>
        <input id="title" name="title" required defaultValue={defaultValues?.title} className="ui-input" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="start_date" className="text-sm font-medium">
            Data inizio
          </label>
          <input
            id="start_date"
            name="start_date"
            type="date"
            required
            defaultValue={defaultValues?.start_date}
            className="ui-input"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="end_date" className="text-sm font-medium">
            Data fine
          </label>
          <input
            id="end_date"
            name="end_date"
            type="date"
            required
            defaultValue={defaultValues?.end_date}
            className="ui-input"
          />
        </div>
      </div>

      {defaultValues?.start_date ? (
        <p className="ui-muted text-xs">
          Attenzione: se riduci l&apos;intervallo di date, il dettaglio dei giorni esclusi dal nuovo intervallo verrà eliminato.
        </p>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="category" className="text-sm font-medium">
            Categoria
          </label>
          <input
            id="category"
            name="category"
            placeholder="viaggio, escursione, ..."
            required
            defaultValue={defaultValues?.category}
            className="ui-input"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="location_text" className="text-sm font-medium">
            Luogo
          </label>
          <input
            id="location_text"
            name="location_text"
            placeholder="es. Dolomiti"
            required
            defaultValue={defaultValues?.location_text}
            className="ui-input"
          />
        </div>
      </div>

      <div className="grid gap-2">
        <label htmlFor="visibility" className="text-sm font-medium">
          Visibilità
        </label>
        <select
          id="visibility"
          name="visibility"
          defaultValue={defaultValues?.visibility ?? "private"}
          className="ui-input"
        >
          {experienceVisibilities.map((visibility) => (
            <option key={visibility} value={visibility}>
              {visibilityLabels[visibility]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-2">
        <label htmlFor="notes" className="text-sm font-medium">
          Note
        </label>
        <textarea id="notes" name="notes" rows={4} defaultValue={defaultValues?.notes} className="ui-input" />
      </div>

      <ShareUserPicker initialSelected={sharedUsers} />

      <button type="submit" className="ui-btn-primary rounded-xl px-4 py-2 text-sm">
        {submitLabel}
      </button>
    </form>
  );
}
