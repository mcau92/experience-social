import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSharesByExperienceId } from "@/lib/domain/experience-shares";
import { ShareAvatarStack } from "@/components/share-avatar-stack";

type PageProps = {
  params: Promise<{ username: string }>;
};

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, bio")
    .eq("username", username)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  const isOwnProfile = user?.id === profile.id;

  const { data: experiences } = await supabase
    .from("experiences")
    .select("id, title, category, start_date, end_date, location_text, status")
    .eq("user_id", profile.id)
    .eq("visibility", "public")
    .eq("status", "publishable")
    .order("start_date", { ascending: false });

  const sharesByExperienceId = await getSharesByExperienceId(
    supabase,
    (experiences ?? []).map((item) => item.id),
  );

  return (
    <section className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="ui-card flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
        <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-full bg-black/10">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt={profile.display_name ?? "Foto profilo"}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>
        <div>
          <p className="font-semibold">{profile.display_name ?? profile.username}</p>
          <p className="ui-muted text-sm">@{profile.username}</p>
          {profile.bio ? <p className="mt-2 text-sm">{profile.bio}</p> : null}
          {isOwnProfile ? (
            <Link href="/app/experiences" className="ui-link mt-2 inline-block text-sm">
              Modifica il tuo profilo
            </Link>
          ) : null}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold">Esperienze pubbliche</h2>

        {!experiences?.length ? (
          <div className="ui-card ui-muted mt-3 p-4 text-sm">
            Nessuna esperienza pubblica da mostrare.
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {experiences.map((item) => (
              <li key={item.id} className="ui-card relative p-4">
                <ShareAvatarStack users={sharesByExperienceId.get(item.id) ?? []} />
                <p className="font-medium">{item.title}</p>
                <p className="ui-muted mt-1 text-sm">
                  {item.category} · {item.location_text}
                </p>
                <p className="ui-muted mt-1 text-xs">
                  {item.start_date} → {item.end_date} · stato: {item.status}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
