import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/(auth)/actions";
import { createClient } from "@/lib/supabase/server";
import { CompletionReminderModal } from "@/components/completion-reminder-modal";
import { getPendingCompletionExperiences } from "@/lib/domain/pending-completions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const pendingExperiences = await getPendingCompletionExperiences(supabase, user.id);

  return (
    <div className="ui-page">
      <CompletionReminderModal experiences={pendingExperiences} />
      <header className="ui-surface border-b ui-border backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-sm font-semibold">Experience Social</p>
            <p className="ui-muted text-xs">{user.email}</p>
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/app/home" className="hover:underline">
              Home
            </Link>
            <Link href="/app/explore" className="hover:underline">
              Esplora
            </Link>
            <Link href="/app/search" className="hover:underline">
              Cerca
            </Link>
            <Link href="/app/experiences" className="hover:underline">
              Profilo
            </Link>
            <Link href="/app/about" className="hover:underline">
              Info progetto
            </Link>
            <form action={signOut}>
              <button type="submit" className="ui-btn-secondary px-3 py-1.5">
                Logout
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
