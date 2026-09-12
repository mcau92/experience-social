import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { updateProfile } from "@/app/app/experiences/profile-actions";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function ProfileSettingsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, bio")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Impostazioni profilo</h1>
        <Link href="/app/experiences" className="ui-link text-sm">
          Torna al profilo
        </Link>
      </div>

      {params.error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {params.error}
        </p>
      ) : null}

      <form action={updateProfile} className="ui-card space-y-4 p-5">
        <h2 className="text-sm font-semibold">Modifica profilo</h2>
        <div className="grid gap-2">
          <label htmlFor="display_name" className="text-sm font-medium">
            Nome visualizzato
          </label>
          <input
            id="display_name"
            name="display_name"
            required
            defaultValue={profile?.display_name ?? ""}
            className="ui-input"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Foto profilo</label>
          <div className="flex items-center gap-4">
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-black/10">
              {profile?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={profile.display_name ?? "Foto profilo"}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
            <input id="avatar_file" name="avatar_file" type="file" accept="image/*" className="ui-input" />
          </div>
          <label htmlFor="avatar_url" className="text-sm font-medium">
            oppure URL foto profilo
          </label>
          <input
            id="avatar_url"
            name="avatar_url"
            placeholder="https://..."
            defaultValue={profile?.avatar_url ?? ""}
            className="ui-input"
          />
          <p className="ui-muted text-xs">
            Se carichi un file, ha la precedenza sull&apos;URL indicato qui sotto.
          </p>
        </div>
        <div className="grid gap-2">
          <label htmlFor="bio" className="text-sm font-medium">
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            maxLength={280}
            defaultValue={profile?.bio ?? ""}
            className="ui-input"
          />
        </div>
        <button type="submit" className="ui-btn-primary text-sm">
          Salva profilo
        </button>
      </form>

      <div className="ui-card space-y-2 p-5">
        <h2 className="text-sm font-semibold">Premium</h2>
        <p className="ui-muted text-sm">
          Pianificatore AI di viaggi e attivita, disponibile prossimamente come funzionalita a
          pagamento.
        </p>
        <button type="button" disabled className="ui-btn-secondary cursor-not-allowed text-sm opacity-60">
          Attiva Premium (in arrivo)
        </button>
      </div>
    </section>
  );
}
